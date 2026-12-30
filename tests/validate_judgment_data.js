"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const dataPath = path.join(__dirname, "..", "public", "judgment-data.js");
const source = fs.readFileSync(dataPath, "utf8");
const sandbox = { window: {} };
vm.runInNewContext(source, sandbox, { filename: dataPath });

const data = sandbox.window.JUDGMENT_DATA;
const errors = [];

function assert(condition, message) {
  if (!condition) errors.push(message);
}

assert(data && typeof data === "object", "未导出 window.JUDGMENT_DATA");
assert(Array.isArray(data?.chapters), "chapters 必须是数组");
assert(Array.isArray(data?.questions), "questions 必须是数组");
assert(data?.questions?.length === 120, `判断题应为 120 道，实际 ${data?.questions?.length || 0} 道`);
assert(data?.chapters?.length === 14, `章节应为 14 个，实际 ${data?.chapters?.length || 0} 个`);

const chapterNumbers = new Set();
for (const chapter of data?.chapters || []) {
  assert(Number.isInteger(chapter.chapter), `章节编号无效: ${JSON.stringify(chapter)}`);
  assert(
    typeof chapter.name === "string" && chapter.name.trim().length > 0,
    `第 ${chapter.chapter} 章缺少名称`,
  );
  assert(!chapterNumbers.has(chapter.chapter), `章节编号重复: ${chapter.chapter}`);
  chapterNumbers.add(chapter.chapter);
}

const ids = new Set();
const prompts = new Set();
const difficulties = new Set(["基础", "易混", "进阶"]);
const validFields = ["id", "chapter", "topic", "difficulty", "recent", "prompt", "answer", "explanation", "takeaway"];
const answerCounts = { true: 0, false: 0 };
const chapterCoverage = new Map();
let recentCount = 0;

for (const [index, question] of (data?.questions || []).entries()) {
  const label = question?.id || `第 ${index + 1} 题`;
  const expectedId = `J${String(index + 1).padStart(3, "0")}`;

  assert(question.id === expectedId, `${label} 编号不连续，应为 ${expectedId}`);
  assert(!ids.has(question.id), `题目编号重复: ${label}`);
  ids.add(question.id);
  assert(Number.isInteger(question.chapter), `${label} 的 chapter 必须是整数`);
  assert(chapterNumbers.has(question.chapter), `${label} 引用了不存在的章节 ${question.chapter}`);
  assert(difficulties.has(question.difficulty), `${label} 的难度无效: ${question.difficulty}`);
  assert(typeof question.recent === "boolean", `${label} 的 recent 必须是布尔值`);
  assert(typeof question.answer === "boolean", `${label} 的 answer 必须是布尔值`);

  for (const field of validFields) {
    assert(Object.hasOwn(question, field), `${label} 缺少字段 ${field}`);
  }
  assert(
    typeof question.topic === "string" && question.topic.trim().length >= 2,
    `${label} 的 topic 内容过短或不是字符串`,
  );
  for (const field of ["prompt", "explanation", "takeaway"]) {
    assert(
      typeof question[field] === "string" && question[field].trim().length >= 4,
      `${label} 的 ${field} 内容过短或不是字符串`,
    );
  }

  if (typeof question.prompt === "string") {
    assert(!prompts.has(question.prompt), `${label} 与其他题目的题干重复`);
    prompts.add(question.prompt);
  }
  if (typeof question.answer === "boolean") {
    answerCounts[String(question.answer)] += 1;
  }
  if (question.recent === true) recentCount += 1;
  chapterCoverage.set(
    question.chapter,
    (chapterCoverage.get(question.chapter) || 0) + 1,
  );
}

for (const chapter of chapterNumbers) {
  assert((chapterCoverage.get(chapter) || 0) > 0, `第 ${chapter} 章没有判断题`);
}

const total = data?.questions?.length || 0;
const trueRate = total ? answerCounts.true / total : 0;
assert(answerCounts.true >= 30, `答案为“正确”的题仅 ${answerCounts.true} 道，真假比例失衡`);
assert(answerCounts.false >= 30, `答案为“错误”的题仅 ${answerCounts.false} 道，真假比例失衡`);
assert(trueRate >= 0.3 && trueRate <= 0.7, `答案为“正确”的占比 ${(trueRate * 100).toFixed(1)}%，真假比例失衡`);
assert(recentCount >= 40, `近年相关题仅 ${recentCount} 道，重点覆盖不足`);

if (errors.length) {
  console.error("判断题数据校验失败：");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(
  `判断题数据校验通过：${total} 道，${chapterNumbers.size} 章，` +
    `正确 ${answerCounts.true} / 错误 ${answerCounts.false}，` +
    `近年相关 ${recentCount} 道。`,
);
