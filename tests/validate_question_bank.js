"use strict";

const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

const {
  questions,
  curatedQuestions,
  chapters,
  topics,
  papers,
} = require("../data/question-bank");
const {
  publicQuestion,
  normalizeChoice,
  normalizeOutput,
  outputMatches,
} = require("../data/grading");

const ROOT = path.resolve(__dirname, "..");
const COMPILER = process.env.CPP_COMPILER || "g++";
const SKIP_PROGRAMS = process.argv.includes("--skip-programs");
const VALID_SECTIONS = new Set([
  "single_choice",
  "multiple_choice",
  "fill",
  "output",
  "program",
]);
const VALID_SOURCE_STATUSES = new Set([
  "official",
  "ocr_partial",
  "ai_supplement",
  "corrected",
]);
const PRIVATE_FIELDS = new Set([
  "acceptedAnswers",
  "answerText",
  "explanation",
  "referenceCode",
  "tests",
]);
const EXPECTED_PAPER_COUNTS = {
  2007: { curated: 4, full: 24 },
  2008: { curated: 4, full: 26 },
  2009: { curated: 10, full: 24 },
  "2010-1": { curated: 4, full: 24 },
  "2010-2": { curated: 4, full: 19 },
  2011: { curated: 8, full: 29 },
  2012: { curated: 4, full: 14 },
  "2014-1": { curated: 4, full: 26 },
  "2014-2": { curated: 4, full: 23 },
  2016: { curated: 21, full: 31 },
  2017: { curated: 25, full: 37 },
  2018: { curated: 23, full: 33 },
  2019: { curated: 25, full: 32 },
  2020: { curated: 7, full: 29 },
  2021: { curated: 17, full: 29 },
  "2022-A": { curated: 23, full: 29 },
  "2022-B": { curated: 22, full: 29 },
};
const EXPECTED_CURATED_TOTAL = 209;
const EXPECTED_FULL_TOTAL = 458;

const errors = [];
const warnings = [];
const seenIds = new Set();
const chapterNumbers = new Set(chapters.map((chapter) => chapter.chapter));
const topicIds = new Set(topics.map((topic) => topic.id));
const paperById = new Map(papers.map((paper) => [paper.id, paper]));

function fail(question, message) {
  errors.push(`${question?.id || "<unknown>"}: ${message}`);
}

function warn(question, message) {
  warnings.push(`${question?.id || "<unknown>"}: ${message}`);
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function visitObjects(value, visitor, trail = []) {
  if (!value || typeof value !== "object") return;
  visitor(value, trail);
  if (Array.isArray(value)) {
    value.forEach((entry, index) => visitObjects(entry, visitor, [...trail, index]));
    return;
  }
  for (const [key, entry] of Object.entries(value)) {
    visitObjects(entry, visitor, [...trail, key]);
  }
}

function findPrivateField(value) {
  let found = "";
  visitObjects(value, (object, trail) => {
    if (found || Array.isArray(object)) return;
    for (const key of Object.keys(object)) {
      if (PRIVATE_FIELDS.has(key)) {
        found = [...trail, key].join(".");
        return;
      }
    }
  });
  return found;
}

function validateBaseQuestion(question) {
  if (!isNonEmptyString(question.id)) fail(question, "缺少 id");
  if (seenIds.has(question.id)) fail(question, "id 重复");
  seenIds.add(question.id);

  if (!paperById.has(question.paper)) {
    fail(question, `paper 不存在: ${question.paper}`);
  } else {
    const paper = paperById.get(question.paper);
    if (String(question.year) !== String(paper.cycle)) {
      fail(question, `year=${question.year} 与试卷年份 ${paper.cycle} 不一致`);
    }
    if (Boolean(question.recent) !== Boolean(paper.recent)) {
      fail(question, "recent 标记与所属试卷不一致");
    }
  }

  if (!VALID_SOURCE_STATUSES.has(question.sourceStatus)) {
    fail(question, `sourceStatus 非法: ${question.sourceStatus}`);
  }
  if (!isNonEmptyString(question.sourceNote)) {
    warn(question, "缺少来源说明 sourceNote");
  }
  if (!chapterNumbers.has(question.chapter)) {
    fail(question, `章节不存在: ${question.chapter}`);
  }
  if (!Array.isArray(question.topicIds) || question.topicIds.length === 0) {
    fail(question, "topicIds 不能为空");
  } else {
    for (const topicId of question.topicIds) {
      if (!topicIds.has(topicId)) fail(question, `考点不存在: ${topicId}`);
    }
  }
  if (!VALID_SECTIONS.has(question.section)) {
    fail(question, `题型非法: ${question.section}`);
  }
  if (!isNonEmptyString(question.prompt)) {
    fail(question, "题干不能为空");
  }
  if (!Array.isArray(question.collections) || !question.collections.includes("full")) {
    fail(question, "所有题目都必须归入完整题库 full");
  }
  const collections = new Set(question.collections || []);
  if (collections.size !== (question.collections || []).length) {
    fail(question, "collections 含重复项");
  }
  for (const collection of collections) {
    if (collection !== "curated" && collection !== "full") {
      fail(question, `collections 含未知集合: ${collection}`);
    }
  }
}

function validateChoice(question) {
  if (!Array.isArray(question.options) || question.options.length < 2) {
    fail(question, "选择题至少需要两个选项");
    return;
  }

  const optionKeys = new Set();
  for (const option of question.options) {
    if (!isNonEmptyString(option.key) || !isNonEmptyString(option.text)) {
      fail(question, "选项必须包含非空 key 与 text");
      continue;
    }
    optionKeys.add(option.key.toUpperCase());
  }
  if (optionKeys.size !== question.options.length) {
    fail(question, "选项 key 重复");
  }

  if (!Array.isArray(question.acceptedAnswers) || question.acceptedAnswers.length === 0) {
    fail(question, "选择题答案不能为空");
    return;
  }
  for (const answer of question.acceptedAnswers) {
    const normalized = normalizeChoice(answer);
    if (!normalized) fail(question, "选择题答案为空");
    for (const key of normalized) {
      if (!optionKeys.has(key)) fail(question, `答案 ${answer} 引用了不存在的选项 ${key}`);
    }
    if (question.section === "single_choice" && normalized.length !== 1) {
      fail(question, "单选题答案必须恰好包含一个选项");
    }
    if (question.section === "multiple_choice" && normalized.length < 2) {
      fail(question, "多选题答案应包含至少两个选项");
    }
  }
}

function validateFill(question) {
  if (!Array.isArray(question.acceptedAnswers) || question.acceptedAnswers.length === 0) {
    fail(question, "填空题至少需要一个空");
    return;
  }
  question.acceptedAnswers.forEach((accepted, index) => {
    if (!Array.isArray(accepted) || accepted.length === 0) {
      fail(question, `第 ${index + 1} 空缺少可接受答案数组`);
      return;
    }
    if (accepted.some((answer) => typeof answer !== "string" || !answer.trim())) {
      fail(question, `第 ${index + 1} 空含空答案`);
    }
  });
}

function validateOutput(question) {
  if (!Array.isArray(question.acceptedAnswers) || question.acceptedAnswers.length === 0) {
    fail(question, "程序输出题答案不能为空");
    return;
  }
  if (
    question.acceptedAnswers.some(
      (answer) => typeof answer !== "string" || !answer.trim(),
    )
  ) {
    fail(question, "程序输出题含空答案");
  }
}

function validateProgramShape(question) {
  if (!isNonEmptyString(question.starterCode)) {
    fail(question, "编程题缺少 starterCode");
  }
  if (!isNonEmptyString(question.referenceCode)) {
    fail(question, "编程题缺少 referenceCode");
  }
  if (!isNonEmptyString(question.explanation)) {
    warn(question, "编程题缺少解析");
  }
  if (!Array.isArray(question.tests) || question.tests.length < 2) {
    fail(question, "编程题至少需要一道公开测试和一道隐藏测试");
    return;
  }

  const names = new Set();
  let publicCount = 0;
  let hiddenCount = 0;
  for (const test of question.tests) {
    if (!isNonEmptyString(test.name)) fail(question, "测试点缺少名称");
    if (names.has(test.name)) fail(question, `测试点名称重复: ${test.name}`);
    names.add(test.name);
    if (typeof test.input !== "string") fail(question, `测试 ${test.name} 的 input 不是字符串`);
    if (typeof test.expected !== "string") {
      fail(question, `测试 ${test.name} 的 expected 不是字符串`);
    }
    if (test.public) publicCount += 1;
    else hiddenCount += 1;
  }
  if (publicCount === 0) fail(question, "缺少公开测试");
  if (hiddenCount === 0) fail(question, "缺少隐藏测试");

  const publicView = publicQuestion(question);
  const leakedField = findPrivateField(publicView);
  if (leakedField) fail(question, `公开题目泄露私有字段: ${leakedField}`);
  if (!Array.isArray(publicView.publicTests) || publicView.publicTests.length !== publicCount) {
    fail(question, "公开测试投影不完整");
  }
  if (publicView.hiddenTestCount !== hiddenCount) {
    fail(question, "隐藏测试数量投影不正确");
  }
}

function compileSource(question, label, source, tempDir, executableName) {
  const sourcePath = path.join(tempDir, `${executableName}.cpp`);
  const executablePath = path.join(tempDir, `${executableName}.exe`);
  fs.writeFileSync(sourcePath, source, "utf8");
  const compile = spawnSync(
    COMPILER,
    [
      "-std=c++17",
      "-O2",
      "-pipe",
      "-Wall",
      "-Wextra",
      sourcePath,
      "-o",
      executablePath,
    ],
    {
      cwd: tempDir,
      encoding: "utf8",
      timeout: 12000,
      windowsHide: true,
    },
  );
  if (compile.error) {
    errors.push(`${question.id}: ${label}编译器无法启动: ${compile.error.message}`);
    return "";
  }
  if (compile.status !== 0) {
    errors.push(
      `${question.id}: ${label}编译失败\n${(compile.stderr || compile.stdout || "").trim()}`,
    );
    return "";
  }
  return executablePath;
}

function validateReferenceCode(question) {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "cpp-bank-check-"));
  try {
    const starter = compileSource(
      question,
      "starterCode ",
      question.starterCode,
      tempDir,
      "starter",
    );
    if (!starter) {
      warn(question, "初始代码无法独立编译，请确认编辑器初始代码是否故意保留语法错误");
    }

    const reference = compileSource(
      question,
      "referenceCode ",
      question.referenceCode,
      tempDir,
      "reference",
    );
    if (!reference) return;

    for (const test of question.tests) {
      const caseDirectory = path.join(
        tempDir,
        `case-${question.id.replace(/[^a-zA-Z0-9_-]/g, "_")}-${test.name.replace(/[^a-zA-Z0-9_-]/g, "_")}`,
      );
      fs.mkdirSync(caseDirectory, { recursive: true });
      const run = spawnSync(reference, [], {
        cwd: caseDirectory,
        input: test.input,
        encoding: "utf8",
        timeout: 3000,
        windowsHide: true,
      });
      if (run.error) {
        fail(question, `参考代码运行 ${test.name} 时无法启动: ${run.error.message}`);
        continue;
      }
      if (run.status !== 0) {
        fail(
          question,
          `参考代码未通过 ${test.name}: exit=${run.status}\n${(run.stderr || "").trim()}`,
        );
        continue;
      }
      const actual = normalizeOutput(run.stdout || "");
      if (!outputMatches(test, actual)) {
        fail(
          question,
          `参考代码输出不匹配 ${test.name}\n期望: ${JSON.stringify(test.expected)}\n实际: ${JSON.stringify(actual)}`,
        );
      }
    }
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

function countBy(items, selector) {
  return items.reduce((counts, item) => {
    const key = selector(item);
    counts[key] = (counts[key] || 0) + 1;
    return counts;
  }, {});
}

console.log(`检查题库: ${path.relative(ROOT, __dirname)}\\${path.basename(__filename)}`);
console.log(`题目 ${questions.length} 道，试卷 ${papers.length} 份，考点 ${topics.length} 个`);

for (const question of questions) {
  validateBaseQuestion(question);
  if (question.section === "single_choice" || question.section === "multiple_choice") {
    validateChoice(question);
  } else if (question.section === "fill") {
    validateFill(question);
  } else if (question.section === "output") {
    validateOutput(question);
  } else if (question.section === "program") {
    validateProgramShape(question);
  }

  const publicView = publicQuestion(question);
  const leakedField = findPrivateField(publicView);
  if (leakedField) fail(question, `公开题目泄露私有字段: ${leakedField}`);
  if (question.section !== "program") {
    if (
      question.section === "fill" &&
      publicView.blankCount !== question.acceptedAnswers.length
    ) {
      fail(question, "填空题 blankCount 不正确");
    }
  }
}

if (curatedQuestions.length !== EXPECTED_CURATED_TOTAL) {
  errors.push(
    `精选题目总数应为 ${EXPECTED_CURATED_TOTAL}，实际 ${curatedQuestions.length}`,
  );
}
if (questions.length !== EXPECTED_FULL_TOTAL) {
  errors.push(`完整题库总数应为 ${EXPECTED_FULL_TOTAL}，实际 ${questions.length}`);
}

for (const paper of papers) {
  const fullQuestions = questions.filter((question) => question.paper === paper.id);
  const curatedPaperQuestions = curatedQuestions.filter(
    (question) => question.paper === paper.id,
  );
  const expected = EXPECTED_PAPER_COUNTS[paper.id];
  if (!expected) {
    errors.push(`${paper.id}: 缺少预期题目数量配置`);
  } else {
    if (expected.curated !== curatedPaperQuestions.length) {
      errors.push(
        `${paper.id}: 精选题应为 ${expected.curated}，实际 ${curatedPaperQuestions.length}`,
      );
    }
    if (expected.full !== fullQuestions.length) {
      errors.push(
        `${paper.id}: 完整题应为 ${expected.full}，实际 ${fullQuestions.length}`,
      );
    }
  }
  if (paper.questionCount !== fullQuestions.length) {
    errors.push(
      `${paper.id}: 试卷 questionCount=${paper.questionCount} 与实际 ${fullQuestions.length} 不一致`,
    );
  }
  if (paper.curatedCount !== curatedPaperQuestions.length) {
    errors.push(
      `${paper.id}: 试卷 curatedCount=${paper.curatedCount} 与实际 ${curatedPaperQuestions.length} 不一致`,
    );
  }
  if (paper.fullCount !== fullQuestions.length) {
    errors.push(
      `${paper.id}: 试卷 fullCount=${paper.fullCount} 与实际 ${fullQuestions.length} 不一致`,
    );
  }
  const programCount = fullQuestions.filter(
    (question) => question.section === "program",
  ).length;
  if (paper.programCount !== programCount) {
    errors.push(
      `${paper.id}: 编程题计数 ${paper.programCount} 与实际 ${programCount} 不一致`,
    );
  }
  if (fullQuestions.length === 0) warn(paper, "试卷没有可练习题");
}

if (errors.length === 0 && !SKIP_PROGRAMS) {
  const compilerCheck = spawnSync(COMPILER, ["--version"], {
    encoding: "utf8",
    timeout: 5000,
    windowsHide: true,
  });
  if (compilerCheck.error || compilerCheck.status !== 0) {
    errors.push(
      `无法调用 C++ 编译器 ${COMPILER}: ${compilerCheck.error?.message || compilerCheck.stderr || "未知错误"}`,
    );
  } else {
    const firstLine = (compilerCheck.stdout || "").split(/\r?\n/)[0];
    console.log(`编译器: ${firstLine}`);
    const programs = questions.filter((question) => question.section === "program");
    for (const question of programs) {
      validateReferenceCode(question);
    }
    console.log(`已编译并运行 ${programs.length} 道编程题的初始代码与参考代码`);
  }
}

if (warnings.length > 0) {
  console.log(`\n警告 ${warnings.length} 项`);
  warnings.forEach((message) => console.log(`  - ${message}`));
}

if (errors.length > 0) {
  console.error(`\n校验失败，共 ${errors.length} 项`);
  errors.forEach((message) => console.error(`  - ${message}`));
  process.exitCode = 1;
} else {
  console.log(
    `\n校验通过：${JSON.stringify(
      countBy(questions, (question) => question.section),
    )}；来源 ${JSON.stringify(
      countBy(questions, (question) => question.sourceStatus),
    )}`,
  );
}
