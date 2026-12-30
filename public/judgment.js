"use strict";

const JUDGMENT_STORAGE_KEY = "cpp-judgment-practice-v1";
const SCOPE_LABELS = {
  all: "全部判断",
  hot: "近年高频判断",
  unanswered: "未作答判断",
  wrong: "错题重练",
  mastered: "已掌握判断",
};

const state = {
  questions: [],
  chapters: [],
  chapterNames: new Map(),
  records: {},
  filtered: [],
  currentId: null,
  pinnedCurrent: false,
  drafts: {},
  retryId: null,
  order: "sequence",
  randomRanks: new Map(),
  filters: {
    search: "",
    chapter: 0,
    difficulty: "all",
    scope: "all",
  },
  toastTimer: null,
};

const elements = {};

document.addEventListener("DOMContentLoaded", init);

function init() {
  collectElements();
  restoreRecords();
  bindEvents();

  const data = window.JUDGMENT_DATA;
  if (!data || !Array.isArray(data.questions)) {
    showLoadFailure("判断题数据未载入，请确认本地服务正在运行");
    return;
  }

  state.chapters = Array.isArray(data.chapters) ? data.chapters : [];
  state.chapterNames = new Map(
    state.chapters.map((chapter) => [chapter.chapter, chapter.name]),
  );
  state.questions = data.questions
    .filter(
      (question) =>
        question &&
        typeof question.id === "string" &&
        typeof question.prompt === "string" &&
        typeof question.answer === "boolean",
    )
    .filter(
      (question, index, questions) =>
        questions.findIndex((candidate) => candidate.id === question.id) === index,
    )
    .sort(compareQuestions);

  createRandomRanks();
  state.filtered = getFilteredQuestions();
  state.currentId = state.filtered[0]?.id || null;

  elements.dataStatusDot.classList.add("is-online");
  elements.dataStatusText.textContent = `${state.questions.length} 道判断已就绪`;
  elements.totalMetric.textContent = state.questions.length;
  elements.footerSummary.textContent =
    `${state.questions.length} 道易混易错判断 · 独立练习记录`;
  document.title = `${state.questions.length} 道判断 · C++ 易错辨析`;

  renderAll();
}

function collectElements() {
  const ids = [
    "dataStatusDot",
    "dataStatusText",
    "totalMetric",
    "accuracyMetric",
    "attemptMetric",
    "wrongMetric",
    "judgmentSearch",
    "orderSelect",
    "quickHotButton",
    "openFilterButton",
    "mobileFilterButton",
    "filterRail",
    "filterScrim",
    "closeFilterButton",
    "progressRing",
    "progressPercent",
    "answeredSummary",
    "masteredSummary",
    "scopeList",
    "scopeCount",
    "difficultyList",
    "chapterList",
    "clearChapterButton",
    "resetJudgmentButton",
    "contentEyebrow",
    "resultTitle",
    "questionPosition",
    "previousQuestionButton",
    "nextQuestionButton",
    "questionMount",
    "emptyState",
    "clearFiltersButton",
    "answerMapSection",
    "answerMap",
    "footerSummary",
    "toast",
  ];
  for (const id of ids) elements[id] = document.getElementById(id);
}

function bindEvents() {
  elements.judgmentSearch.addEventListener("input", () => {
    state.filters.search = elements.judgmentSearch.value;
    applyFilterChange();
  });

  elements.orderSelect.addEventListener("change", () => {
    state.order = elements.orderSelect.value;
    if (state.order === "random") createRandomRanks();
    state.pinnedCurrent = false;
    state.retryId = null;
    state.currentId = null;
    renderAll();
  });

  elements.quickHotButton.addEventListener("click", () => {
    state.filters.scope = state.filters.scope === "hot" ? "all" : "hot";
    applyFilterChange();
  });

  elements.scopeList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-scope]");
    if (!button) return;
    state.filters.scope = button.dataset.scope;
    applyFilterChange();
  });

  elements.difficultyList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-difficulty]");
    if (!button) return;
    state.filters.difficulty = button.dataset.difficulty;
    applyFilterChange();
  });

  elements.chapterList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-chapter]");
    if (!button) return;
    const chapter = Number(button.dataset.chapter);
    state.filters.chapter =
      state.filters.chapter === chapter ? 0 : chapter;
    applyFilterChange();
  });

  elements.clearChapterButton.addEventListener("click", () => {
    state.filters.chapter = 0;
    applyFilterChange();
  });

  elements.clearFiltersButton.addEventListener("click", clearFilters);
  elements.resetJudgmentButton.addEventListener("click", resetRecords);
  elements.previousQuestionButton.addEventListener("click", () => navigate(-1));
  elements.nextQuestionButton.addEventListener("click", () => navigate(1));

  elements.answerMap.addEventListener("click", (event) => {
    const button = event.target.closest("[data-question-id]");
    if (!button) return;
    state.currentId = button.dataset.questionId;
    state.pinnedCurrent = false;
    state.retryId = null;
    renderAll();
    scrollQuestionIntoView();
  });

  elements.questionMount.addEventListener("click", handleQuestionAction);

  elements.openFilterButton.addEventListener("click", openFilters);
  elements.mobileFilterButton.addEventListener("click", openFilters);
  elements.closeFilterButton.addEventListener("click", closeFilters);
  elements.filterScrim.addEventListener("click", closeFilters);

  document.addEventListener("keydown", handleKeyboard);
}

function applyFilterChange() {
  state.pinnedCurrent = false;
  state.retryId = null;
  state.currentId = null;
  renderAll();
}

function clearFilters() {
  state.filters = {
    search: "",
    chapter: 0,
    difficulty: "all",
    scope: "all",
  };
  elements.judgmentSearch.value = "";
  applyFilterChange();
}

function renderAll() {
  state.filtered = getFilteredQuestions();
  const currentIndex = state.filtered.findIndex(
    (question) => question.id === state.currentId,
  );

  if (!state.currentId || (currentIndex < 0 && !state.pinnedCurrent)) {
    state.pinnedCurrent = false;
    state.currentId = state.filtered[0]?.id || null;
  }

  const currentQuestion = getQuestion(state.currentId);
  const hasCurrentQuestion = Boolean(currentQuestion);
  const hasFilteredQuestions = state.filtered.length > 0;

  elements.emptyState.hidden = hasFilteredQuestions || hasCurrentQuestion;
  elements.questionMount.hidden = !hasCurrentQuestion;
  elements.answerMapSection.hidden = !hasFilteredQuestions;

  renderOverview();
  renderScopeControls();
  renderDifficultyControls();
  renderChapters();
  renderProgress();
  renderContentHeading();

  if (currentQuestion) {
    renderQuestion(currentQuestion);
  } else {
    elements.questionMount.innerHTML = "";
  }

  renderAnswerMap();
  updateNavigation();
}

function getFilteredQuestions() {
  return state.questions
    .filter((question) => matchesBaseFilters(question))
    .filter((question) => matchesScope(question))
    .sort(compareFilteredQuestions);
}

function matchesBaseFilters(question) {
  if (
    state.filters.chapter &&
    question.chapter !== state.filters.chapter
  ) {
    return false;
  }
  if (
    state.filters.difficulty !== "all" &&
    question.difficulty !== state.filters.difficulty
  ) {
    return false;
  }

  const search = state.filters.search.trim().toLowerCase();
  if (!search) return true;
  return [
    question.id,
    question.topic,
    question.difficulty,
    question.prompt,
    question.explanation,
    question.takeaway,
    `第${question.chapter}章`,
    state.chapterNames.get(question.chapter),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase()
    .includes(search);
}

function matchesScope(question) {
  const record = state.records[question.id];
  if (state.filters.scope === "hot") return question.recent === true;
  if (state.filters.scope === "unanswered") {
    return !record || Number(record.attempts || 0) === 0;
  }
  if (state.filters.scope === "wrong") return isWrongRecord(record);
  if (state.filters.scope === "mastered") return record?.mastered === true;
  return true;
}

function compareQuestions(left, right) {
  return (
    left.chapter - right.chapter ||
    compareId(left.id, right.id)
  );
}

function compareFilteredQuestions(left, right) {
  if (state.order === "random") {
    return (
      (state.randomRanks.get(left.id) ?? Number.MAX_SAFE_INTEGER) -
      (state.randomRanks.get(right.id) ?? Number.MAX_SAFE_INTEGER)
    );
  }
  return compareQuestions(left, right);
}

function compareId(left, right) {
  return String(left).localeCompare(String(right), "zh-CN", {
    numeric: true,
  });
}

function renderOverview() {
  const records = Object.values(state.records);
  const attempts = records.reduce(
    (total, record) => total + Number(record.attempts || 0),
    0,
  );
  const correctAttempts = records.reduce(
    (total, record) => total + Number(record.correctAttempts || 0),
    0,
  );
  const answeredQuestions = records.filter(
    (record) => Number(record.attempts || 0) > 0,
  ).length;
  const wrongQuestions = records.filter(isWrongRecord).length;

  elements.accuracyMetric.textContent = attempts
    ? `${Math.round((correctAttempts / attempts) * 100)}%`
    : "—";
  elements.attemptMetric.textContent = attempts
    ? `${answeredQuestions} 题 · 累计 ${attempts} 次`
    : "尚未作答";
  elements.wrongMetric.textContent = wrongQuestions;
}

function renderScopeControls() {
  const counts = {
    all: getBaseFilteredQuestions().length,
    hot: getBaseFilteredQuestions().filter(
      (question) => question.recent === true,
    ).length,
    unanswered: getBaseFilteredQuestions().filter(
      (question) => !state.records[question.id]?.attempts,
    ).length,
    wrong: getBaseFilteredQuestions().filter((question) =>
      isWrongRecord(state.records[question.id]),
    ).length,
    mastered: getBaseFilteredQuestions().filter(
      (question) => state.records[question.id]?.mastered === true,
    ).length,
  };

  for (const [scope, count] of Object.entries(counts)) {
    const target = elements.scopeList.querySelector(
      `[data-count="${scope}"]`,
    );
    if (target) target.textContent = count;
  }

  elements.scopeList.querySelectorAll("[data-scope]").forEach((button) => {
    button.classList.toggle(
      "is-active",
      button.dataset.scope === state.filters.scope,
    );
  });
  elements.quickHotButton.classList.toggle(
    "is-active",
    state.filters.scope === "hot",
  );
  elements.quickHotButton.setAttribute(
    "aria-pressed",
    String(state.filters.scope === "hot"),
  );
  elements.scopeCount.textContent = `${state.filtered.length} 道`;
}

function getBaseFilteredQuestions() {
  return state.questions.filter(matchesBaseFilters);
}

function renderDifficultyControls() {
  elements.difficultyList
    .querySelectorAll("[data-difficulty]")
    .forEach((button) => {
      button.classList.toggle(
        "is-active",
        button.dataset.difficulty === state.filters.difficulty,
      );
    });
}

function renderChapters() {
  const chapterNumbers = [
    ...new Set(state.questions.map((question) => question.chapter)),
  ].sort((left, right) => left - right);
  const baseQuestions = getBaseFilteredQuestions();

  elements.chapterList.innerHTML = chapterNumbers
    .map((chapter) => {
      const count = baseQuestions.filter(
        (question) => question.chapter === chapter,
      ).length;
      return `
        <button
          class="jd-chapter-button ${state.filters.chapter === chapter ? "is-active" : ""}"
          type="button"
          data-chapter="${chapter}"
          title="第${chapter}章 ${escapeHTML(state.chapterNames.get(chapter) || "")}"
        >
          <span class="jd-chapter-number">${String(chapter).padStart(2, "0")}</span>
          <span class="jd-chapter-name">${escapeHTML(state.chapterNames.get(chapter) || `第 ${chapter} 章`)}</span>
          <span class="jd-chapter-count">${count}</span>
        </button>
      `;
    })
    .join("");
}

function renderProgress() {
  const answered = state.questions.filter(
    (question) => Number(state.records[question.id]?.attempts || 0) > 0,
  ).length;
  const mastered = state.questions.filter(
    (question) => state.records[question.id]?.mastered === true,
  ).length;
  const percentage = Math.round(
    (mastered / Math.max(1, state.questions.length)) * 100,
  );

  elements.progressRing.style.setProperty("--progress", `${percentage}%`);
  elements.progressPercent.textContent = `${percentage}%`;
  elements.answeredSummary.textContent =
    `${answered} / ${state.questions.length}`;
  elements.masteredSummary.textContent = `${mastered} 道已掌握`;
}

function renderContentHeading() {
  const scope = SCOPE_LABELS[state.filters.scope] || "全部判断";
  elements.resultTitle.textContent = state.filters.chapter
    ? `第 ${state.filters.chapter} 章 · ${scope}`
    : scope;

  if (state.filters.search.trim()) {
    elements.contentEyebrow.textContent =
      `搜索“${state.filters.search.trim()}” · ${state.filtered.length} 道`;
  } else if (state.filters.difficulty !== "all") {
    elements.contentEyebrow.textContent =
      `${state.filters.difficulty}难度 · ${state.filtered.length} 道`;
  } else if (state.order === "random") {
    elements.contentEyebrow.textContent = `随机顺序 · ${state.filtered.length} 道`;
  } else {
    elements.contentEyebrow.textContent =
      `章节顺序 · ${state.filtered.length} 道`;
  }
}

function renderQuestion(question) {
  const record = state.records[question.id];
  const showFeedback =
    Number(record?.attempts || 0) > 0 && state.retryId !== question.id;
  const selectedAnswer = state.drafts[question.id];
  const status = getQuestionStatus(record);
  const difficultyClass = {
    基础: "difficulty-easy",
    易混: "difficulty-tricky",
    进阶: "difficulty-hard",
  }[question.difficulty] || "";

  elements.questionMount.innerHTML = `
    <article class="jd-question-card" data-question-id="${escapeHTML(question.id)}">
      <header class="jd-question-head">
        <div class="jd-question-meta">
          <span class="jd-question-id">${escapeHTML(question.id)}</span>
          <span class="jd-question-tag">第 ${question.chapter} 章</span>
          <span class="jd-question-tag ${difficultyClass}">${escapeHTML(question.difficulty)}</span>
          ${question.recent ? `<span class="jd-hot-tag">近年相关</span>` : ""}
          ${
            record?.everWrong && !record.mastered && record.lastCorrect
              ? `<span class="jd-recovery-tag">恢复中 ${Math.min(Number(record.streak || 0), 2)} / 2</span>`
              : ""
          }
        </div>
        <div class="jd-question-status">
          <span>当前状态</span>
          <strong>${escapeHTML(status)}</strong>
        </div>
      </header>
      <div class="jd-question-body">
        <p class="jd-question-topic">${escapeHTML(question.topic)}</p>
        <h3 class="jd-question-prompt">${richText(question.prompt)}</h3>
        ${
          showFeedback
            ? renderFeedback(question, record)
            : renderAnswerForm(question, selectedAnswer, record)
        }
      </div>
    </article>
  `;
}

function renderAnswerForm(question, selectedAnswer, record) {
  const retrying = Number(record?.attempts || 0) > 0;
  return `
    <div class="jd-answer-form">
      <div class="jd-choice-grid" role="group" aria-label="选择判断结果">
        <button
          class="jd-choice ${selectedAnswer === true ? "is-selected" : ""}"
          type="button"
          data-action="select-answer"
          data-answer="true"
          aria-pressed="${selectedAnswer === true}"
        >
          <span class="jd-choice-key">T</span>
          <span class="jd-choice-copy">
            <strong>正确</strong>
            <small>题干表述符合 C++ 规则</small>
          </span>
        </button>
        <button
          class="jd-choice ${selectedAnswer === false ? "is-selected" : ""}"
          type="button"
          data-action="select-answer"
          data-answer="false"
          aria-pressed="${selectedAnswer === false}"
        >
          <span class="jd-choice-key">F</span>
          <span class="jd-choice-copy">
            <strong>错误</strong>
            <small>题干存在概念或边界错误</small>
          </span>
        </button>
      </div>
      <div class="jd-submit-row">
        <button
          class="jd-submit-button"
          type="button"
          data-action="submit-answer"
          ${typeof selectedAnswer !== "boolean" ? "disabled" : ""}
        >
          <svg><use href="#i-check-circle"></use></svg>
          ${retrying ? "提交本次重练" : "提交判断"}
        </button>
        <span class="jd-question-hint">
          ${retrying ? "本次重练不会清除历史作答记录" : "选择“正确”或“错误”后提交"}
        </span>
      </div>
    </div>
  `;
}

function renderFeedback(question, record) {
  const isCorrect = record.lastCorrect === true;
  const wrongAnswer = question.answer ? "错误" : "正确";
  const correctAnswer = question.answer ? "正确" : "错误";
  const title = isCorrect
    ? record.everWrong && !record.mastered
      ? `判断正确，还需 ${Math.max(0, 2 - Number(record.streak || 0))} 次连续答对`
      : record.mastered
        ? "判断正确，当前已掌握"
        : "判断正确"
    : "判断错误，已加入错题重练";
  const subtitle = isCorrect
    ? record.mastered
      ? "连续答对要求已完成，本题暂时移出待重练范围。"
      : "先看解析，再完成连续答对要求。"
    : `你的判断是“${wrongAnswer}”，正确答案是“${correctAnswer}”。`;

  return `
    <div class="jd-feedback ${isCorrect ? "is-correct" : "is-wrong"}">
      <div class="jd-feedback-banner">
        <span class="jd-feedback-icon">
          <svg><use href="#${isCorrect ? "i-check" : "i-x"}"></use></svg>
        </span>
        <div class="jd-feedback-title">
          <strong>${escapeHTML(title)}</strong>
          <span>${escapeHTML(subtitle)}</span>
        </div>
        <span class="jd-answer-truth">正确答案：${correctAnswer}</span>
      </div>
      <div class="jd-feedback-detail">
        <section class="jd-feedback-section">
          <span>判断依据</span>
          <p>${richText(question.explanation)}</p>
        </section>
        <section class="jd-feedback-section">
          <span>一句话记忆</span>
          <p>${richText(question.takeaway)}</p>
        </section>
        <section class="jd-feedback-section is-takeaway">
          <span>易混边界</span>
          <p>${renderBoundary(question)}</p>
        </section>
        ${renderRecoveryNote(record)}
      </div>
      <div class="jd-feedback-actions">
        <span class="jd-record-note">
          累计作答 ${record.attempts} 次 · 答对 ${record.correctAttempts || 0} 次
        </span>
        <button class="jd-retry-button" type="button" data-action="retry">
          <svg><use href="#i-refresh"></use></svg>
          再练一次
        </button>
        <button class="jd-next-button" type="button" data-action="next">
          下一题
          <svg><use href="#i-chevron-right"></use></svg>
        </button>
      </div>
    </div>
  `;
}

function renderBoundary(question) {
  const boundaries = {
    "预处理、编译与链接":
      "预处理只做包含与替换；语法和类型检查在编译；外部符号通常在链接时解析。",
    "预处理、编译":
      "预处理只做包含与替换；语法和类型检查在编译；外部符号通常在链接时解析。",
    "字符常量与字符编码":
      "区分字符 `'0'`、整数 `0` 与空字符 `'\\0'`，字符常量要按编码值理解。",
    "逻辑表达式与短路求值":
      "`&&`、`||` 有短路；按位 `&`、`|` 不提供同等的短路保证。",
    "数组越界":
      "越界不保证报错；普通数组通常无边界检查，越界属于未定义行为。",
    "sizeof 与数组":
      "`sizeof` 得到字节数；元素个数需要除以单个元素大小。",
    "strlen":
      "`strlen` 不统计终止符；数组容量通常要额外容纳 `'\\0'`。",
    "函数重载":
      "重载依据形参列表，返回类型本身不能区分重载函数。",
    "引用与指针":
      "引用绑定后通常不能改绑；指针可以改指向，也可为空指针。",
    "const 与指针":
      "沿声明从右向左读，区分“指向只读对象”和“指针自身只读”。",
    "const 成员函数":
      "调用限制看对象是否 const；修改限制看成员函数是否 const。",
    "构造函数":
      "构造函数负责对象初始化，没有返回类型，可重载；析构函数不可重载。",
    "析构函数":
      "构造函数负责初始化，可重载；析构函数负责清理，不可重载。",
    "拷贝与赋值":
      "拷贝构造用于创建新对象；拷贝赋值用于修改已存在对象。",
    "继承与重载":
      "重载是同一作用域的编译期选择；覆盖依赖继承、虚函数和动态类型。",
    "虚函数与动态绑定":
      "默认参数静态绑定；虚函数分派通常看对象的动态类型。",
    "文件流关闭":
      "文件流析构会清理资源；显式 `close()` 用于更清楚地控制释放时机。",
    "异常对象":
      "`throw` 会生成用于传播的异常对象，catch 得到的不是原局部变量本身。",
    "栈展开":
      "异常退出作用域时会依次析构已完整构造的自动对象，RAII 依赖这一机制。",
  };
  if (boundaries[question.topic]) return boundaries[question.topic];

  const chapterBoundaries = {
    1: "编译、链接、声明与定义属于不同阶段，先判断题目问的是哪一步。",
    2: "运算符名称相近不代表求值规则相同，先看类型、优先级与求值时机。",
    3: "语句合法、执行结果和程序设计意图是三个不同层次。",
    4: "先确定控制流实际执行路径，再判断循环次数或退出范围。",
    5: "区分数组容量、元素个数、字符串长度与函数参数中的指针调整。",
    6: "区分声明与定义、值传递与引用传递、重载与默认参数。",
    7: "先判断对象、地址和指针关系，再考虑生命周期与可修改性。",
    8: "结构体是聚合类型；成员访问看对象层级，链表连接不等于连续存储。",
    9: "头文件负责让声明可见，链接负责解析定义，二者不能混为一谈。",
    10: "对象生命周期、访问控制与特殊成员函数的调用时机要分别判断。",
    11: "先确认运算符能否重载，再判断成员/非成员形式及求值语义。",
    12: "构造从基到派生，析构从派生到基；重载、覆盖和隐藏机制不同。",
    14: "格式化输入与原始字符读取的空白处理规则不同，文件打开后先检查状态。",
    15: "异常会初始化异常对象并触发栈展开；处理顺序与析构安全很关键。",
  };
  return (
    chapterBoundaries[question.chapter] ||
    "先划出题干中的限定词，再分别验证类型、语法、执行阶段和生命周期。"
  );
}

function renderRecoveryNote(record) {
  if (!record.everWrong || record.mastered) return "";
  const streak = Math.min(Number(record.streak || 0), 2);
  return `
    <div class="jd-recovery-note">
      <span>错题恢复规则：连续答对 2 次才重新记为掌握，答错一次会重置连续次数。</span>
      <span class="jd-recovery-steps" aria-label="连续答对 ${streak} / 2 次">
        <i class="${streak >= 1 ? "is-filled" : ""}"></i>
        <i class="${streak >= 2 ? "is-filled" : ""}"></i>
      </span>
    </div>
  `;
}

function getQuestionStatus(record) {
  if (!record || !record.attempts) return "尚未作答";
  if (record.mastered) return "已掌握";
  if (record.everWrong) {
    return `待巩固 ${Math.min(Number(record.streak || 0), 2)} / 2`;
  }
  return record.lastCorrect ? "答对" : "待重练";
}

function handleQuestionAction(event) {
  const actionTarget = event.target.closest("[data-action]");
  if (!actionTarget) return;
  const action = actionTarget.dataset.action;
  const question = getQuestion(state.currentId);
  if (!question) return;

  if (action === "select-answer") {
    selectAnswer(question.id, actionTarget.dataset.answer === "true");
    return;
  }
  if (action === "submit-answer") {
    submitAnswer(question);
    return;
  }
  if (action === "retry") {
    state.retryId = question.id;
    delete state.drafts[question.id];
    renderAll();
    return;
  }
  if (action === "next") {
    navigate(1);
  }
}

function selectAnswer(questionId, answer) {
  if (typeof answer !== "boolean") return;
  state.drafts[questionId] = answer;
  const question = getQuestion(questionId);
  if (question) renderQuestion(question);
}

function submitAnswer(question) {
  const answer = state.drafts[question.id];
  if (typeof answer !== "boolean") {
    showToast("请先选择“正确”或“错误”", true);
    return;
  }

  const oldRecord = state.records[question.id] || {};
  const firstAttempt = Number(oldRecord.attempts || 0) === 0;
  const everWrong = oldRecord.everWrong === true || answer !== question.answer;
  const isCorrect = answer === question.answer;
  const nextStreak = isCorrect ? Number(oldRecord.streak || 0) + 1 : 0;
  const mastered = isCorrect
    ? firstAttempt || !everWrong || nextStreak >= 2
    : false;

  state.records[question.id] = {
    attempts: Number(oldRecord.attempts || 0) + 1,
    correctAttempts:
      Number(oldRecord.correctAttempts || 0) + (isCorrect ? 1 : 0),
    wrongAttempts:
      Number(oldRecord.wrongAttempts || 0) + (isCorrect ? 0 : 1),
    lastAnswer: answer,
    lastCorrect: isCorrect,
    everWrong,
    mastered,
    streak: nextStreak,
    updatedAt: new Date().toISOString(),
  };

  delete state.drafts[question.id];
  state.retryId = null;
  saveRecords();

  const nextFiltered = getFilteredQuestions();
  state.pinnedCurrent = !nextFiltered.some(
    (candidate) => candidate.id === question.id,
  );
  renderAll();

  if (isCorrect) {
    showToast(
      mastered
        ? "判断正确，已记为掌握"
        : "判断正确，再连续答对一次即可掌握",
    );
  } else {
    showToast("判断错误，已加入错题重练", true);
  }

  window.setTimeout(() => {
    elements.questionMount
      .querySelector(".jd-feedback")
      ?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, 30);
}

function isWrongRecord(record) {
  return Boolean(record?.everWrong && !record.mastered);
}

function getQuestion(questionId) {
  return state.questions.find((question) => question.id === questionId) || null;
}

function renderAnswerMap() {
  elements.answerMap.innerHTML = state.filtered
    .map((question, index) => {
      const record = state.records[question.id];
      const classes = ["jd-map-button"];
      const status = [];
      if (question.id === state.currentId && !state.pinnedCurrent) {
        classes.push("is-current");
      }
      if (record?.lastCorrect === false) {
        classes.push("is-wrong");
        status.push("最近答错");
      } else if (record?.lastCorrect === true) {
        classes.push("is-correct");
        status.push("最近答对");
      } else {
        status.push("未作答");
      }
      if (record?.everWrong && !record.mastered && record.lastCorrect) {
        classes.push("is-recovering");
        status.push(`待巩固 ${Math.min(Number(record.streak || 0), 2)} / 2`);
      } else if (record?.mastered) {
        status.push("已掌握");
      }

      return `
        <button
          class="${classes.join(" ")}"
          type="button"
          data-question-id="${escapeHTML(question.id)}"
          title="${escapeHTML(`${question.id} ${question.topic} · ${status.join(" · ")}`)}"
          aria-label="${escapeHTML(`${index + 1}，${question.id}，${question.topic}，${status.join("，")}`)}"
        >
          ${String(index + 1).padStart(2, "0")}
        </button>
      `;
    })
    .join("");
}

function updateNavigation() {
  const currentIndex = state.filtered.findIndex(
    (question) => question.id === state.currentId,
  );
  const hasFilteredQuestions = state.filtered.length > 0;

  if (state.pinnedCurrent && currentIndex < 0) {
    elements.questionPosition.textContent = hasFilteredQuestions
      ? "已完成"
      : "此范围已完成";
    elements.previousQuestionButton.disabled = !hasFilteredQuestions;
    elements.nextQuestionButton.disabled = !hasFilteredQuestions;
    return;
  }

  if (currentIndex >= 0) {
    elements.questionPosition.textContent =
      `${currentIndex + 1} / ${state.filtered.length}`;
    elements.previousQuestionButton.disabled = currentIndex <= 0;
    elements.nextQuestionButton.disabled =
      currentIndex >= state.filtered.length - 1;
    return;
  }

  elements.questionPosition.textContent = `0 / ${state.filtered.length}`;
  elements.previousQuestionButton.disabled = true;
  elements.nextQuestionButton.disabled = true;
}

function navigate(direction) {
  const filtered = getFilteredQuestions();
  if (!filtered.length) return;
  const currentIndex = filtered.findIndex(
    (question) => question.id === state.currentId,
  );
  let nextIndex;

  if (currentIndex < 0) {
    nextIndex = direction > 0 ? 0 : filtered.length - 1;
  } else {
    nextIndex = currentIndex + direction;
  }
  if (nextIndex < 0 || nextIndex >= filtered.length) return;

  state.currentId = filtered[nextIndex].id;
  state.pinnedCurrent = false;
  state.retryId = null;
  renderAll();
  scrollQuestionIntoView();
}

function scrollQuestionIntoView() {
  window.setTimeout(() => {
    document
      .querySelector(".jd-content-toolbar")
      ?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, 20);
}

function createRandomRanks() {
  const ids = shuffle(state.questions.map((question) => question.id));
  state.randomRanks = new Map(ids.map((id, index) => [id, index]));
}

function shuffle(items) {
  for (let index = items.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [items[index], items[randomIndex]] = [
      items[randomIndex],
      items[index],
    ];
  }
  return items;
}

function openFilters() {
  document.body.classList.add("filter-open");
}

function closeFilters() {
  document.body.classList.remove("filter-open");
}

function handleKeyboard(event) {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const target = event.target;
  const tag = target.tagName;
  const editing =
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable;

  if (event.key === "/" && !editing) {
    event.preventDefault();
    elements.judgmentSearch.focus();
    return;
  }
  if (event.key === "Escape") {
    closeFilters();
    if (editing) target.blur();
    return;
  }
  if (editing) return;

  if (event.key === "ArrowLeft") {
    event.preventDefault();
    navigate(-1);
    return;
  }
  if (event.key === "ArrowRight") {
    event.preventDefault();
    navigate(1);
    return;
  }

  const question = getQuestion(state.currentId);
  if (!question) return;
  const record = state.records[question.id];
  const showingFeedback =
    Number(record?.attempts || 0) > 0 && state.retryId !== question.id;
  if (showingFeedback) return;

  if (["1", "t", "T"].includes(event.key)) {
    event.preventDefault();
    selectAnswer(question.id, true);
  } else if (["2", "f", "F"].includes(event.key)) {
    event.preventDefault();
    selectAnswer(question.id, false);
  } else if (
    event.key === "Enter" &&
    typeof state.drafts[question.id] === "boolean"
  ) {
    event.preventDefault();
    submitAnswer(question);
  }
}

function restoreRecords() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(JUDGMENT_STORAGE_KEY) || "{}",
    );
    if (saved.records && typeof saved.records === "object") {
      state.records = saved.records;
    }
  } catch {
    localStorage.removeItem(JUDGMENT_STORAGE_KEY);
  }
}

function saveRecords() {
  try {
    localStorage.setItem(
      JUDGMENT_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        records: state.records,
        savedAt: new Date().toISOString(),
      }),
    );
  } catch {
    showToast("浏览器存储不可用，本次判断记录未保存", true);
  }
}

function resetRecords() {
  if (!Object.keys(state.records).length) {
    showToast("当前还没有判断练习记录");
    return;
  }
  if (
    !window.confirm(
      "确定清空本模块的全部作答、错题与掌握记录吗？刷题平台和考点背诵册不会受影响。",
    )
  ) {
    return;
  }

  state.records = {};
  state.drafts = {};
  state.retryId = null;
  state.pinnedCurrent = false;
  state.currentId = null;
  saveRecords();
  renderAll();
  showToast("易错判断记录已清空");
}

function showLoadFailure(message) {
  elements.dataStatusDot.classList.add("is-offline");
  elements.dataStatusText.textContent = "数据载入失败";
  elements.resultTitle.textContent = "无法载入判断题";
  elements.questionMount.innerHTML = `
    <div class="jd-loading">
      <svg><use href="#i-x-circle"></use></svg>
      <span>${escapeHTML(message)}</span>
    </div>
  `;
  showToast(message, true);
}

function richText(value) {
  return escapeHTML(String(value || ""))
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
}

function escapeHTML(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function showToast(message, isError = false) {
  window.clearTimeout(state.toastTimer);
  elements.toast.textContent = message;
  elements.toast.classList.toggle("is-error", isError);
  elements.toast.classList.add("is-visible");
  state.toastTimer = window.setTimeout(() => {
    elements.toast.classList.remove("is-visible");
  }, 2300);
}
