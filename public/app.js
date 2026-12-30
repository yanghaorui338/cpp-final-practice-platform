"use strict";

const STORAGE_KEY = "cpp-final-practice-v1";
const SECTION_META = {
  single_choice: { label: "单项选择", short: "单选" },
  multiple_choice: { label: "多项选择", short: "多选" },
  fill: { label: "填空", short: "填空" },
  output: { label: "程序输出", short: "输出" },
  program: { label: "编程题", short: "编程" },
};
const SOURCE_META = {
  official: { label: "官方答案", note: "答案来自原卷或官方参考答案" },
  corrected: { label: "校订答案", note: "已根据题干与 C++ 语义校订" },
  ocr_partial: { label: "OCR 残缺", note: "原题或答案存在 OCR 残缺" },
  ai_supplement: { label: "AI 补全", note: "原卷缺答案，由 AI 依据标准补全" },
};
const DEFAULT_PREFS = {
  scope: "curated",
  search: "",
  paper: "",
  chapter: "",
  topic: "",
  type: "",
  status: "",
};

const state = {
  data: null,
  questions: [],
  chapters: [],
  topics: [],
  papers: [],
  platform: null,
  filtered: [],
  currentId: "",
  view: "practice",
  prefs: { ...DEFAULT_PREFS },
  records: {},
  drafts: {},
  results: {},
  runResults: {},
  pending: new Set(),
  saveTimer: null,
  toastTimer: null,
};

const elements = {};

document.addEventListener("DOMContentLoaded", init);

async function init() {
  collectElements();
  restoreLocalState();
  bindStaticEvents();
  await loadQuestionBank();
}

function collectElements() {
  const ids = [
    "studyView",
    "analysisView",
    "statsView",
    "openFiltersButton",
    "closeFiltersButton",
    "filterScrim",
    "filterPanel",
    "openSheetButton",
    "closeSheetButton",
    "closeSheetBottomButton",
    "searchInput",
    "paperFilter",
    "chapterFilter",
    "topicFilter",
    "typeFilter",
    "statusFilter",
    "curatedScopeCount",
    "fullScopeCount",
    "filteredCount",
    "resetFiltersButton",
    "stageEyebrow",
    "stageTitle",
    "questionPosition",
    "previousQuestionButton",
    "nextQuestionButton",
    "questionMount",
    "wrongTabCount",
    "progressDonut",
    "progressPercent",
    "answeredCount",
    "progressBar",
    "railCorrectCount",
    "railWrongCount",
    "railMasteredCount",
    "answerSheet",
    "analysisMount",
    "statsMount",
    "clearProgressButton",
    "serverDot",
    "serverLabel",
    "footerSummary",
    "compilerSummary",
    "toast",
  ];
  for (const id of ids) elements[id] = document.getElementById(id);
}

function restoreLocalState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    if (saved.prefs && typeof saved.prefs === "object") {
      const legacyScope =
        saved.prefs.scope === "full" || saved.prefs.recentOnly === false
          ? "full"
          : "curated";
      state.prefs = {
        ...DEFAULT_PREFS,
        ...saved.prefs,
        scope: legacyScope,
      };
      delete state.prefs.recentOnly;
    }
    if (saved.records && typeof saved.records === "object") state.records = saved.records;
    if (saved.drafts && typeof saved.drafts === "object") state.drafts = saved.drafts;
    if (saved.results && typeof saved.results === "object") state.results = saved.results;
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }
}

function saveLocalStateNow() {
  clearTimeout(state.saveTimer);
  state.saveTimer = null;
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        prefs: state.prefs,
        records: state.records,
        drafts: state.drafts,
        results: state.results,
      }),
    );
  } catch {
    showToast("浏览器存储空间不足，本次修改可能无法保存", true);
  }
}

function scheduleSave() {
  clearTimeout(state.saveTimer);
  state.saveTimer = setTimeout(saveLocalStateNow, 180);
}

function bindStaticEvents() {
  document.querySelectorAll(".view-tab[data-view]").forEach((button) => {
    button.addEventListener("click", () => setView(button.dataset.view));
  });

  elements.openFiltersButton.addEventListener("click", () => {
    document.body.classList.add("filter-open");
    window.setTimeout(() => elements.closeFiltersButton.focus(), 120);
  });
  elements.closeFiltersButton.addEventListener("click", closeFilters);
  elements.filterScrim.addEventListener("click", closeFilters);

  elements.openSheetButton.addEventListener("click", () => {
    document.body.classList.add("sheet-open");
    window.setTimeout(() => elements.closeSheetButton.focus(), 120);
  });
  elements.closeSheetButton.addEventListener("click", closeSheet);
  elements.closeSheetBottomButton.addEventListener("click", closeSheet);

  elements.searchInput.addEventListener("input", () => {
    state.prefs.search = elements.searchInput.value;
    saveAndFilter();
  });
  elements.paperFilter.addEventListener("change", handlePaperFilterChange);
  elements.chapterFilter.addEventListener("change", handleChapterFilterChange);
  elements.topicFilter.addEventListener("change", () => {
    state.prefs.topic = elements.topicFilter.value;
    saveAndFilter();
  });
  elements.typeFilter.addEventListener("change", () => {
    state.prefs.type = elements.typeFilter.value;
    saveAndFilter();
  });
  elements.statusFilter.addEventListener("change", () => {
    state.prefs.status = elements.statusFilter.value;
    saveAndFilter();
  });
  document.querySelectorAll("[data-scope]").forEach((button) => {
    button.addEventListener("click", () => handleScopeChange(button.dataset.scope));
  });
  elements.resetFiltersButton.addEventListener("click", resetFilters);

  elements.previousQuestionButton.addEventListener("click", () => moveQuestion(-1));
  elements.nextQuestionButton.addEventListener("click", () => moveQuestion(1));
  elements.clearProgressButton.addEventListener("click", clearProgress);

  elements.questionMount.addEventListener("click", handleQuestionClick);
  elements.questionMount.addEventListener("input", handleQuestionInput);
  elements.questionMount.addEventListener("change", handleQuestionInput);
  elements.questionMount.addEventListener("keydown", handleQuestionKeydown);

  elements.answerSheet.addEventListener("click", (event) => {
    const button = event.target.closest("[data-question-id]");
    if (!button) return;
    state.currentId = button.dataset.questionId;
    closeSheet();
    renderStudyView();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    closeFilters();
    closeSheet();
  });

  window.addEventListener("beforeunload", saveLocalStateNow);
}

async function loadQuestionBank() {
  try {
    const [data, health] = await Promise.all([
      fetchJson("/api/questions"),
      fetchJson("/api/health"),
    ]);
    state.data = data;
    state.questions = sortQuestions(data.questions || []);
    state.chapters = data.chapters || [];
    state.topics = data.topics || [];
    state.papers = data.papers || [];
    state.platform = { ...(data.platform || {}), ...health };
    applyEntryFilter();
    state.currentId = activeQuestions()[0]?.id || "";

    elements.serverDot.classList.add("is-online");
    elements.serverLabel.textContent = "判题服务正常";
    updateScopeSummary();
    elements.compilerSummary.textContent = `${health.standard || "C++17"} · ${shortCompilerName(health.compiler)}`;
    populateFilters();
    syncFilterControls();
    updateWrongTabCount();
    renderStudyView();
  } catch (error) {
    elements.serverDot.classList.add("is-offline");
    elements.serverLabel.textContent = "服务异常";
    elements.questionMount.innerHTML = renderEmpty(
      "题库载入失败",
      error.message || "无法连接本地判题服务，请确认 server.js 正在运行。",
      "i-alert",
    );
    showToast("无法载入题库，请检查本地服务", true);
  }
}

function applyEntryFilter() {
  const params = new URLSearchParams(window.location.search);
  const requestedTopic = (params.get("topic") || "").trim().toUpperCase();
  if (!requestedTopic) return;
  if (!state.topics.some((topic) => topic.id === requestedTopic)) return;

  // A knowledge card should show every linked paper for that topic, including older ones.
  state.prefs = {
    ...DEFAULT_PREFS,
    topic: requestedTopic,
    scope: "full",
  };
}

function sortQuestions(questions) {
  const sectionOrder = {
    single_choice: 0,
    multiple_choice: 1,
    fill: 2,
    output: 3,
    program: 4,
  };
  return [...questions].sort((left, right) => {
    if (right.year !== left.year) return right.year - left.year;
    const paperCompare = String(right.paper).localeCompare(
      String(left.paper),
      "zh-CN",
      { numeric: true },
    );
    if (paperCompare !== 0) return paperCompare;
    const sectionCompare =
      (sectionOrder[left.section] ?? 9) - (sectionOrder[right.section] ?? 9);
    if (sectionCompare !== 0) return sectionCompare;
    return String(left.id).localeCompare(String(right.id), "zh-CN", {
      numeric: true,
    });
  });
}

function activeQuestions() {
  const scope = state.prefs.scope === "full" ? "full" : "curated";
  return state.questions.filter((question) =>
    (question.collections || []).includes(scope),
  );
}

function questionCountForPaper(paperId, questions = activeQuestions()) {
  return questions.filter((question) => question.paper === paperId).length;
}

function updateScopeSummary() {
  const curatedCount = state.questions.filter((question) =>
    (question.collections || []).includes("curated"),
  ).length;
  const fullCount = state.questions.filter((question) =>
    (question.collections || []).includes("full"),
  ).length;
  const activeCount = state.prefs.scope === "full" ? fullCount : curatedCount;

  elements.curatedScopeCount.textContent = curatedCount;
  elements.fullScopeCount.textContent = fullCount;
  elements.footerSummary.textContent = `当前 ${
    state.prefs.scope === "full" ? "全部" : "精选"
  } ${activeCount} 题 · ${state.papers.length} 份试卷`;
  document.querySelectorAll("[data-scope]").forEach((button) => {
    const isActive = button.dataset.scope === state.prefs.scope;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

function shortCompilerName(compiler) {
  if (!compiler) return "g++";
  const parts = String(compiler).split(/[\\/]/);
  return parts[parts.length - 1] || "g++";
}

function populateFilters() {
  const questions = activeQuestions();
  const paperOptions = state.papers
    .map((paper) => ({
      ...paper,
      activeQuestionCount: questionCountForPaper(paper.id, questions),
    }))
    .filter((paper) => paper.activeQuestionCount > 0)
    .sort((left, right) => {
      if (right.cycle !== left.cycle) return Number(right.cycle) - Number(left.cycle);
      return right.label.localeCompare(left.label, "zh-CN");
    });
  elements.paperFilter.innerHTML = [
    '<option value="">全部试卷</option>',
    ...paperOptions.map(
      (paper) =>
        `<option value="${escapeHTML(paper.id)}">${escapeHTML(paper.label)} · ${paper.activeQuestionCount}题</option>`,
    ),
  ].join("");
  if (!paperOptions.some((paper) => paper.id === state.prefs.paper)) {
    state.prefs.paper = "";
  }

  elements.chapterFilter.innerHTML = [
    '<option value="">全部章节</option>',
    ...state.chapters.map((chapter) => {
      const count = questions.filter(
        (question) => question.chapter === chapter.chapter,
      ).length;
      return `<option value="${chapter.chapter}">第${chapter.chapter}章 ${escapeHTML(chapter.name)} · ${count}题</option>`;
    }),
  ].join("");

  renderTopicFilterOptions();
}

function renderTopicFilterOptions() {
  const chapter = Number(state.prefs.chapter);
  const topicItems = state.topics.filter(
    (topic) => !chapter || topic.chapter === chapter,
  );
  elements.topicFilter.innerHTML = [
    '<option value="">全部考点</option>',
    ...topicItems.map((topic) => {
      const count = activeQuestions().filter((question) =>
        question.topicIds.includes(topic.id),
      ).length;
      return `<option value="${escapeHTML(topic.id)}">${escapeHTML(topic.id)} ${escapeHTML(topic.name)} · ${count}题</option>`;
    }),
  ].join("");

  if (
    state.prefs.topic &&
    !topicItems.some((topic) => topic.id === state.prefs.topic)
  ) {
    state.prefs.topic = "";
  }
}

function syncFilterControls() {
  elements.searchInput.value = state.prefs.search;
  elements.paperFilter.value = state.prefs.paper;
  elements.chapterFilter.value = state.prefs.chapter;
  renderTopicFilterOptions();
  elements.topicFilter.value = state.prefs.topic;
  elements.typeFilter.value = state.prefs.type;
  elements.statusFilter.value = state.prefs.status;
  updateScopeSummary();
}

function handlePaperFilterChange() {
  state.prefs.paper = elements.paperFilter.value;
  saveAndFilter();
}

function handleChapterFilterChange() {
  state.prefs.chapter = elements.chapterFilter.value;
  state.prefs.topic = "";
  renderTopicFilterOptions();
  elements.topicFilter.value = "";
  saveAndFilter();
}

function handleScopeChange(scope) {
  if (!["curated", "full"].includes(scope) || scope === state.prefs.scope) {
    return;
  }
  state.prefs.scope = scope;
  populateFilters();
  syncFilterControls();
  saveAndFilter();
}

function resetFilters() {
  state.prefs = { ...DEFAULT_PREFS, scope: state.prefs.scope };
  populateFilters();
  syncFilterControls();
  saveAndFilter();
}

function saveAndFilter() {
  scheduleSave();
  applyFilters();
  renderStudyView();
}

function setView(view) {
  if (!["practice", "wrong", "analysis", "stats"].includes(view)) return;
  state.view = view;
  closeFilters();
  closeSheet();
  document.querySelectorAll(".view-tab").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.view === view);
  });
  const isStudy = view === "practice" || view === "wrong";
  elements.studyView.hidden = !isStudy;
  elements.analysisView.hidden = view !== "analysis";
  elements.statsView.hidden = view !== "stats";

  if (isStudy) {
    applyFilters();
    renderStudyView();
  } else if (view === "analysis") {
    renderAnalysisView();
  } else {
    renderStatsView();
  }
  window.scrollTo({ top: 0, behavior: "auto" });
}

function applyFilters() {
  const questions = activeQuestions();
  if (!questions.length) {
    state.filtered = [];
    return;
  }
  const search = state.prefs.search.trim().toLowerCase();
  const chapter = Number(state.prefs.chapter);
  const topicNames = new Map(state.topics.map((topic) => [topic.id, topic.name]));
  const chapterNames = new Map(
    state.chapters.map((item) => [item.chapter, item.name]),
  );

  state.filtered = questions.filter((question) => {
    const record = state.records[question.id];
    if (
      state.view === "wrong" &&
      (!record || record.attempts < 1 || record.lastCorrect !== false || record.mastered)
    ) {
      return false;
    }
    if (state.prefs.paper && question.paper !== state.prefs.paper) return false;
    if (chapter && question.chapter !== chapter) return false;
    if (state.prefs.topic && !question.topicIds.includes(state.prefs.topic)) {
      return false;
    }
    if (state.prefs.type && question.section !== state.prefs.type) return false;

    if (state.prefs.status === "unanswered" && record?.attempts) return false;
    if (
      state.prefs.status === "incorrect" &&
      (!record?.attempts || record.lastCorrect !== false)
    ) {
      return false;
    }
    if (
      state.prefs.status === "correct" &&
      (!record?.attempts || record.lastCorrect !== true)
    ) {
      return false;
    }
    if (state.prefs.status === "mastered" && !record?.mastered) return false;

    if (search) {
      const haystack = [
        question.id,
        question.prompt,
        question.title || "",
        question.sourceNote || "",
        chapterNames.get(question.chapter) || "",
        ...question.topicIds.map((id) => `${id} ${topicNames.get(id) || ""}`),
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(search)) return false;
    }
    return true;
  });

  if (!state.filtered.some((question) => question.id === state.currentId)) {
    state.currentId = state.filtered[0]?.id || "";
  }
}

function renderStudyView() {
  if (elements.studyView.hidden) return;
  applyFilters();
  const selectedTopic = state.prefs.topic
    ? state.topics.find((topic) => topic.id === state.prefs.topic)
    : null;
  elements.filteredCount.textContent = `${state.filtered.length} 题`;
  elements.stageEyebrow.textContent =
    state.view === "wrong"
      ? "错题本"
      : selectedTopic
        ? "考点专项"
        : state.prefs.scope === "full"
          ? "完整题库"
          : "精选题库";
  elements.stageTitle.textContent =
    state.view === "wrong"
      ? "最近答错的题目"
      : selectedTopic
        ? `${selectedTopic.id} ${selectedTopic.name}`
        : state.prefs.scope === "full"
          ? "全部期末真题"
          : "高频精选真题";
  renderAnswerSheet();
  renderCurrentQuestion();
  updateWrongTabCount();
}

function renderCurrentQuestion() {
  const question = currentQuestion();
  const index = currentQuestionIndex();
  elements.questionPosition.textContent = question
    ? `${index + 1} / ${state.filtered.length}`
    : `0 / ${state.filtered.length}`;
  elements.previousQuestionButton.disabled = index <= 0;
  elements.nextQuestionButton.disabled =
    index < 0 || index >= state.filtered.length - 1;

  if (!question) {
    elements.questionMount.innerHTML = renderEmpty(
      state.view === "wrong" ? "错题已清空" : "当前筛选没有题目",
      state.view === "wrong"
        ? "最近答错的题目会出现在这里；标记为已掌握后可移出。"
        : "调整左侧筛选条件，或点击“重置筛选”查看完整题库。",
      state.view === "wrong" ? "i-check-circle" : "i-search",
    );
    return;
  }

  const draft = ensureDraft(question);
  const result = state.results[question.id];
  const record = getRecord(question.id);
  const chapterName =
    state.chapters.find((chapter) => chapter.chapter === question.chapter)?.name ||
    `第 ${question.chapter} 章`;
  const paper = state.papers.find((item) => item.id === question.paper);
  const source = SOURCE_META[question.sourceStatus] || SOURCE_META.ai_supplement;
  const topicChips = question.topicIds
    .map((id) => {
      const topic = state.topics.find((item) => item.id === id);
      return `<span class="topic-chip" title="${escapeHTML(topic?.name || "")}">${escapeHTML(id)} ${escapeHTML(topic?.name || "")}</span>`;
    })
    .join("");

  let body = "";
  let resultHTML = "";
  let footer = "";

  if (question.section === "program") {
    body = renderProgramBody(question, draft, result);
    resultHTML = renderProgramJudge(question, result);
    footer = `
      <div class="question-footer-hint">源码只发送到本机判题服务，单次源码上限 64 KB</div>
      <div class="question-actions">
        ${renderMasteryButton(record)}
        <button class="secondary-button" type="button" data-action="reset-question">
          <svg><use href="#i-reset"></use></svg>
          重置代码
        </button>
      </div>
    `;
  } else {
    body = renderObjectiveBody(question, draft, result);
    resultHTML = renderObjectiveResult(question, result);
    footer = `
      <div class="question-footer-hint">${record?.attempts ? `已作答 ${record.attempts} 次` : "提交后显示答案与解析"}</div>
      <div class="question-actions">
        ${renderMasteryButton(record)}
        <button class="primary-button" type="button" data-action="submit-objective" ${isPending(question.id) ? "disabled" : ""}>
          <svg><use href="${isPending(question.id) ? "#i-loader" : "#i-send"}"></use></svg>
          ${isPending(question.id) ? "判定中" : "提交答案"}
        </button>
      </div>
    `;
  }

  elements.questionMount.innerHTML = `
    <article class="question-panel" data-question-id="${escapeHTML(question.id)}">
      <header class="question-header">
        <div class="question-meta">
          <strong>${escapeHTML(paper?.label || question.paper)}</strong>
          <span>第 ${question.chapter} 章 · ${escapeHTML(chapterName)}</span>
          <span>${escapeHTML(question.id)}</span>
        </div>
        <div class="question-badges">
          <span class="type-chip">${escapeHTML(SECTION_META[question.section]?.label || question.section)}</span>
          <span class="source-badge ${escapeHTML(question.sourceStatus)}" title="${escapeHTML(source.note)}">${escapeHTML(source.label)}</span>
        </div>
      </header>
      <div class="question-body">
        <div class="question-title-row">
          <span class="question-number">${String(index + 1).padStart(2, "0")}</span>
          <h2>${escapeHTML(question.section === "program" ? question.title : question.prompt)}</h2>
        </div>
        ${question.section === "program" ? `<div class="program-prompt">${escapeHTML(question.prompt)}</div>` : ""}
        <div class="topic-list">${topicChips}</div>
        ${body}
      </div>
      ${resultHTML}
      <footer class="question-footer">
        ${footer}
      </footer>
    </article>
  `;

  if (question.section === "program") {
    const editor = elements.questionMount.querySelector(".code-editor");
    const lineNumbers = elements.questionMount.querySelector(".line-numbers");
    if (editor && lineNumbers) {
      updateLineNumbers(editor, lineNumbers);
      editor.addEventListener("scroll", () => {
        lineNumbers.scrollTop = editor.scrollTop;
      });
    }
  }
}

function renderObjectiveBody(question, draft, result) {
  if (question.section === "single_choice" || question.section === "multiple_choice") {
    const selected = new Set(normalizeChoiceArray(draft.answer));
    const correct = new Set(result ? answerKeys(result.answerText) : []);
    return `
      <div class="choice-list" role="${question.section === "multiple_choice" ? "group" : "radiogroup"}" aria-label="答案选项">
        ${question.options
          .map((option) => {
            const key = option.key.toUpperCase();
            const isSelected = selected.has(key);
            const isAnswer = result && correct.has(key);
            const isWrongAnswer = result && isSelected && !correct.has(key);
            return `
              <button
                class="choice-option ${isSelected ? "is-selected" : ""} ${isAnswer ? "is-answer" : ""} ${isWrongAnswer ? "is-wrong-answer" : ""}"
                type="button"
                data-choice="${escapeHTML(option.key)}"
                aria-pressed="${isSelected}"
              >
                <span class="choice-key">${escapeHTML(option.key)}</span>
                <span class="choice-text">${escapeHTML(option.text)}</span>
              </button>
            `;
          })
          .join("")}
      </div>
    `;
  }

  if (question.section === "fill") {
    const values = Array.isArray(draft.answer) ? draft.answer : [];
    return `
      <div class="fill-list">
        ${Array.from({ length: question.blankCount || 1 }, (_, index) => `
          <label class="fill-row">
            <span>第 ${index + 1} 空</span>
            <input class="fill-input" type="text" data-fill-index="${index}" value="${escapeHTML(values[index] || "")}" autocomplete="off" />
          </label>
        `).join("")}
      </div>
    `;
  }

  return `
    <div class="answer-area">
      <label for="outputAnswer">程序输出</label>
      <textarea class="text-answer" id="outputAnswer" data-answer-field="output" spellcheck="false" placeholder="按程序实际输出填写">${escapeHTML(draft.answer || "")}</textarea>
    </div>
  `;
}

function renderProgramBody(question, draft, result) {
  const publicTests = question.publicTests || [];
  const runResult = state.runResults[question.id];
  return `
    <div class="program-workspace">
      <div class="public-tests">
        <div class="public-tests-heading">
          <strong>公开样例</strong>
          <span>隐藏测试 ${question.hiddenTestCount} 项</span>
        </div>
        ${publicTests
          .map(
            (test) => `
              <div class="test-sample">
                <div class="test-code">
                  <span>${escapeHTML(test.name)} · 输入</span>
                  <pre>${escapeHTML(test.input || "(空)")}</pre>
                </div>
                <div class="test-code">
                  <span>预期输出</span>
                  <pre>${escapeHTML(test.expected || "(空)")}</pre>
                </div>
              </div>
            `,
          )
          .join("")}
      </div>

      <div class="editor-shell">
        <div class="editor-toolbar">
          <div class="editor-language">
            <svg><use href="#i-code"></use></svg>
            <span>C++17 · ${escapeHTML(shortCompilerName(state.platform?.compiler))}</span>
          </div>
          <div class="editor-toolbar-actions">
            <button class="secondary-button compact" type="button" data-action="run-program" ${isPending(question.id) ? "disabled" : ""}>
              <svg><use href="${isPending(question.id) ? "#i-loader" : "#i-play"}"></use></svg>
              运行
            </button>
            <button class="primary-button compact" type="button" data-action="submit-program" ${isPending(question.id) ? "disabled" : ""}>
              <svg><use href="${isPending(question.id) ? "#i-loader" : "#i-send"}"></use></svg>
              ${isPending(question.id) ? "判定中" : "提交测试"}
            </button>
          </div>
        </div>
        <div class="code-editor-grid">
          <pre class="line-numbers" aria-hidden="true">1</pre>
          <textarea class="code-editor" data-program-editor spellcheck="false" autocomplete="off" autocapitalize="off" aria-label="C++ 源码">${escapeHTML(draft.code || "")}</textarea>
        </div>
      </div>

      <div class="runtime-area">
        <label class="runtime-field">
          <span class="stdin-label">自由运行输入 · stdin</span>
          <textarea class="stdin-editor" data-program-stdin spellcheck="false" placeholder="输入测试数据">${escapeHTML(draft.stdin || "")}</textarea>
        </label>
        <div class="runtime-field">
          <span class="stdin-label">运行说明</span>
          <div class="public-tests" style="margin:0;min-height:100px">
            <div class="test-output-heading">
              <strong>编译环境</strong>
              <span>${escapeHTML(state.platform?.standard || "C++17")}</span>
            </div>
            <div class="run-meta">
              <span>编译 ${Math.round((state.platform?.compileTimeoutMs || 8000) / 1000)}s</span>
              <span>运行 ${((state.platform?.runTimeoutMs || 2200) / 1000).toFixed(1)}s</span>
              <span>输出 64 KB</span>
            </div>
            <span class="source-note">${escapeHTML(question.sourceNote || "")}</span>
          </div>
        </div>
      </div>

      ${runResult ? renderRunResult(runResult) : ""}
    </div>
  `;
}

function renderObjectiveResult(question, result) {
  if (!result) return "";
  const blankDetails =
    result.blanks && result.blanks.length
      ? `<div class="answer-reveal"><span>各空结果</span><strong>${result.blanks
          .map((blank) => `第${blank.index + 1}空 ${blank.correct ? "正确" : "错误"}`)
          .join(" · ")}</strong></div>`
      : "";
  return `
    <section class="result-panel ${result.correct ? "correct" : "incorrect"}">
      <div class="result-banner">
        <svg><use href="${result.correct ? "#i-check-circle" : "#i-x-circle"}"></use></svg>
        ${result.correct ? "回答正确" : "回答错误"}
      </div>
      <div class="result-content">
        ${blankDetails}
        <div class="answer-reveal">
          <span>正确答案</span>
          <code>${escapeHTML(result.answerText || "")}</code>
        </div>
        <p class="explanation-copy">${escapeHTML(result.explanation || "暂无解析")}</p>
        <span class="source-note">${escapeHTML(question.sourceNote || SOURCE_META[question.sourceStatus]?.note || "")}</span>
      </div>
    </section>
  `;
}

function renderRunResult(result) {
  const success = result.ok;
  const title =
    result.stage === "compile"
      ? "编译失败"
      : result.stage === "security"
        ? "安全检查未通过"
        : success
          ? "运行完成"
          : "运行异常";
  return `
    <div class="run-result">
      <div class="run-result-heading">
        <strong>${escapeHTML(title)}</strong>
        <span class="run-status ${success ? "success" : "failure"}">
          <svg><use href="${success ? "#i-check" : "#i-alert"}"></use></svg>
          ${escapeHTML(result.message || "")}
        </span>
      </div>
      <div class="run-result-body">
        <div class="run-meta">
          <span>退出码 ${result.exitCode == null ? "—" : escapeHTML(result.exitCode)}</span>
          <span>${result.timedOut ? "已超时" : "未超时"}</span>
          <span>${result.outputLimitExceeded ? "输出超限" : "输出正常"}</span>
        </div>
        ${result.compileOutput ? renderOutputBlock("编译器信息", result.compileOutput, "compile-output") : ""}
        ${result.stdout ? renderOutputBlock("stdout", result.stdout, "run-stdout") : ""}
        ${result.stderr ? renderOutputBlock("stderr", result.stderr, "run-stderr") : ""}
      </div>
    </div>
  `;
}

function renderProgramJudge(question, result) {
  if (!result) return "";
  const tests = result.results || [];
  return `
    <section class="judge-result ${result.ok ? "success" : "failure"}">
      <div class="judge-heading">
        <svg><use href="${result.ok ? "#i-check-circle" : "#i-x-circle"}"></use></svg>
        ${escapeHTML(result.message || (result.ok ? "全部测试通过" : "测试未全部通过"))}
      </div>
      ${
        tests.length
          ? `<div class="test-results">
              ${tests
                .map(
                  (test) => `
                    <div class="test-result ${test.passed ? "passed" : "failed"}">
                      <svg><use href="${test.passed ? "#i-check-circle" : "#i-x-circle"}"></use></svg>
                      <strong>${escapeHTML(test.name)}</strong>
                      <span>${test.passed ? "通过" : `未通过 · exit ${test.exitCode ?? "—"}`}</span>
                    </div>
                  `,
                )
                .join("")}
            </div>`
          : ""
      }
      <details class="judge-details">
        <summary>查看答案、解析与测试详情</summary>
        <div class="judge-details-body">
          ${result.compileOutput ? renderOutputBlock("编译信息", result.compileOutput, "compile-output") : ""}
          ${renderPublicTestDetails(tests)}
          <div>
            <div class="reference-header">
              <strong>参考答案</strong>
              <button class="text-button" type="button" data-action="copy-reference" data-copy-target="reference-code">
                <svg><use href="#i-copy"></use></svg>
                复制
              </button>
            </div>
            <pre class="code-block" id="reference-code">${escapeHTML(result.referenceCode || "")}</pre>
          </div>
          <p class="explanation-copy">${escapeHTML(result.explanation || "暂无解析")}</p>
          <span class="source-note">${escapeHTML(question.sourceNote || SOURCE_META[question.sourceStatus]?.note || "")}</span>
        </div>
      </details>
    </section>
  `;
}

function renderPublicTestDetails(tests) {
  const publicTests = tests.filter((test) => Object.hasOwn(test, "input"));
  if (!publicTests.length) return "";
  return publicTests
    .map(
      (test) => `
        <div class="public-tests">
          <div class="test-output-heading">
            <strong>${escapeHTML(test.name)}</strong>
            <span>${test.passed ? "通过" : "未通过"}</span>
          </div>
          <div class="test-sample">
            <div class="test-code">
              <span>输入</span>
              <pre>${escapeHTML(test.input || "(空)")}</pre>
            </div>
            <div class="test-code">
              <span>预期输出</span>
              <pre>${escapeHTML(test.expected || "(空)")}</pre>
            </div>
          </div>
          <div class="test-code">
            <span>实际输出</span>
            <pre>${escapeHTML(test.actual || "(空)")}</pre>
          </div>
        </div>
      `,
    )
    .join("");
}

function renderOutputBlock(label, content, className) {
  return `
    <div class="run-output-block">
      <span>${escapeHTML(label)}</span>
      <pre class="${className}">${escapeHTML(content || "")}</pre>
    </div>
  `;
}

function renderMasteryButton(record) {
  return `
    <button class="secondary-button ${record?.mastered ? "is-mastered" : ""}" type="button" data-action="toggle-mastered">
      <svg><use href="${record?.mastered ? "#i-check-circle" : "#i-flag"}"></use></svg>
      ${record?.mastered ? "已掌握" : "标记掌握"}
    </button>
  `;
}

function renderAnswerSheet() {
  const answered = state.filtered.filter((question) => {
    const record = state.records[question.id];
    return record?.attempts > 0;
  }).length;
  const correct = state.filtered.filter(
    (question) => state.records[question.id]?.lastCorrect === true,
  ).length;
  const wrong = state.filtered.filter(
    (question) =>
      state.records[question.id]?.attempts > 0 &&
      state.records[question.id]?.lastCorrect === false,
  ).length;
  const mastered = state.filtered.filter(
    (question) => state.records[question.id]?.mastered,
  ).length;
  const percent = state.filtered.length
    ? Math.round((answered / state.filtered.length) * 100)
    : 0;

  elements.progressDonut.style.setProperty("--progress", `${percent}%`);
  elements.progressPercent.textContent = `${percent}%`;
  elements.answeredCount.textContent = `${answered} / ${state.filtered.length}`;
  elements.progressBar.style.width = `${percent}%`;
  elements.railCorrectCount.textContent = correct;
  elements.railWrongCount.textContent = wrong;
  elements.railMasteredCount.textContent = mastered;

  if (!state.filtered.length) {
    elements.answerSheet.innerHTML =
      '<div class="stats-empty" style="grid-column:1/-1">暂无题目</div>';
    return;
  }

  elements.answerSheet.innerHTML = state.filtered
    .map((question, index) => {
      const record = state.records[question.id];
      const classes = [
        "sheet-button",
        question.id === state.currentId ? "is-current" : "",
        record?.lastCorrect === true ? "is-correct" : "",
        record?.lastCorrect === false ? "is-incorrect" : "",
        record?.mastered ? "is-mastered" : "",
      ]
        .filter(Boolean)
        .join(" ");
      const status = !record?.attempts
        ? "未作答"
        : record.lastCorrect
          ? "最近答对"
          : "最近答错";
      return `<button class="${classes}" type="button" data-question-id="${escapeHTML(question.id)}" title="${index + 1}. ${status} · ${escapeHTML(SECTION_META[question.section]?.short || "")}" aria-label="第${index + 1}题，${status}">${index + 1}</button>`;
    })
    .join("");
}

function renderAnalysisView() {
  const questions = activeQuestions();
  const total = questions.length;
  const recent = questions.filter((question) => question.recent).length;
  const programs = questions.filter(
    (question) => question.section === "program",
  ).length;
  const official = questions.filter(
    (question) => question.sourceStatus === "official",
  ).length;
  const recentQuestions = questions.filter((question) => question.recent);
  const chapterStats = state.chapters.map((chapter) => {
    const chapterQuestions = questions.filter(
      (question) => question.chapter === chapter.chapter,
    );
    return {
      ...chapter,
      count: chapterQuestions.length,
      recentCount: chapterQuestions.filter((question) => question.recent).length,
    };
  });
  const maxChapterCount = Math.max(1, ...chapterStats.map((item) => item.count));
  const topicStats = state.topics
    .map((topic) => {
      const all = questions.filter((question) =>
        question.topicIds.includes(topic.id),
      );
      const recentList = recentQuestions.filter((question) =>
        question.topicIds.includes(topic.id),
      );
      return {
        ...topic,
        questionCount: all.length,
        recentQuestionCount: recentList.length,
      };
    })
    .sort(
      (left, right) =>
        right.recentCycles - left.recentCycles ||
        right.recentQuestionCount - left.recentQuestionCount ||
        right.coverage - left.coverage,
    );
  const priorityTopics = topicStats
    .filter((topic) => topic.recentCycles >= 3 || topic.recentQuestionCount > 0)
    .slice(0, 14);
  const paperStats = [...state.papers]
    .map((paper) => {
      const paperQuestions = questions.filter(
        (question) => question.paper === paper.id,
      );
      return {
        ...paper,
        activeQuestionCount: paperQuestions.length,
        activeProgramCount: paperQuestions.filter(
          (question) => question.section === "program",
        ).length,
      };
    })
    .filter((paper) => paper.activeQuestionCount > 0)
    .sort((left, right) => Number(right.cycle) - Number(left.cycle));

  elements.analysisMount.innerHTML = `
    <div class="analysis-kpis">
      ${renderKpi(
        state.prefs.scope === "full" ? "全部题目" : "精选题目",
        total,
        `来自 ${paperStats.length} 份试卷与课堂考点`,
      )}
      ${renderKpi("近年题目", recent, "2019—2022 重点覆盖")}
      ${renderKpi("考点数量", state.topics.length, "映射自 14 个章节")}
      ${renderKpi("编程题", programs, "支持 C++17 在线编译判题")}
    </div>

    <div class="analysis-grid">
      <section class="panel">
        <div class="panel-heading">
          <h2>章节题量分布</h2>
          <span>题目数 · 近年数</span>
        </div>
        <div class="panel-body">
          <div class="chapter-bars">
            ${chapterStats
              .map(
                (chapter) => `
                  <div class="chapter-bar-row">
                    <div class="chapter-bar-label">
                      <span class="chapter-badge">${chapter.chapter}</span>
                      <strong title="${escapeHTML(chapter.name)}">${escapeHTML(chapter.name)}</strong>
                    </div>
                    <div class="bar-track" title="${chapter.count} 题">
                      <div class="bar-fill" style="width:${Math.max(2, (chapter.count / maxChapterCount) * 100)}%"></div>
                    </div>
                    <span class="chapter-bar-value">${chapter.count} · ${chapter.recentCount}</span>
                  </div>
                `,
              )
              .join("")}
          </div>
        </div>
      </section>

      <section class="panel">
        <div class="panel-heading">
          <h2>近年优先考点</h2>
          <span>覆盖轮次与平台题量</span>
        </div>
        <div class="panel-body">
          <div class="topic-priority-list">
            ${priorityTopics
              .map(
                (topic) => `
                  <div class="priority-item">
                    <div class="priority-copy">
                      <strong title="${escapeHTML(topic.name)}">
                        <span class="priority-badge ${escapeHTML(topic.priority.toLowerCase())}">${escapeHTML(topic.priority)}</span>
                        ${escapeHTML(topic.id)} ${escapeHTML(topic.name)}
                      </strong>
                      <span>PPT/试卷覆盖 ${topic.recentCycles} 轮 · ${escapeHTML(topic.typicalForm || "")}</span>
                    </div>
                    <span class="priority-score">${topic.recentQuestionCount} 近年题</span>
                  </div>
                `,
              )
              .join("")}
          </div>
        </div>
      </section>
    </div>

    <div class="analysis-grid equal">
      <section class="panel">
        <div class="panel-heading">
          <h2>章节复习优先级</h2>
          <span>基于 PPT 覆盖与近年卷频</span>
        </div>
        <div class="panel-body" style="padding:0">
          <table class="coverage-table">
            <thead>
              <tr><th>章节</th><th class="num">题量</th><th class="num">近年</th><th>优先级</th></tr>
            </thead>
            <tbody>
              ${chapterStats
                .map(
                  (chapter) => `
                    <tr>
                      <td>第${chapter.chapter}章 ${escapeHTML(chapter.name)}</td>
                      <td class="num">${chapter.count}</td>
                      <td class="num">${chapter.recentCount}</td>
                      <td><span class="priority-badge ${escapeHTML(chapter.priority.toLowerCase())}">${escapeHTML(chapter.priority)}</span> ${escapeHTML(String(chapter.recentCycles))}轮</td>
                    </tr>
                  `,
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </section>

      <section class="panel">
        <div class="panel-heading">
          <h2>逐卷覆盖</h2>
          <span>题库收录题数</span>
        </div>
        <div class="panel-body">
          <div class="paper-list">
            ${paperStats
              .map(
                (paper) => `
                  <div class="paper-row">
                    <div class="paper-copy">
                      <strong>${escapeHTML(paper.label)}</strong>
                      <span>${paper.recent ? "近年重点卷" : "历史试卷"} · 编程 ${paper.activeProgramCount} 题</span>
                    </div>
                    <span class="paper-count">${paper.activeQuestionCount} 题</span>
                  </div>
                `,
              )
              .join("")}
          </div>
        </div>
      </section>
    </div>

    <div class="analysis-grid equal">
      <section class="panel">
        <div class="panel-heading">
          <h2>高频考点清单</h2>
          <span>按近年覆盖轮次排序</span>
        </div>
        <div class="panel-body">
          <div class="recent-topic-grid">
            ${topicStats
              .slice(0, 16)
              .map(
                (topic) => `
                  <div class="recent-topic">
                    <div class="recent-topic-head">
                      <strong>${escapeHTML(topic.id)} · ${escapeHTML(topic.name)}</strong>
                      <span class="topic-freq">${topic.questionCount} 题</span>
                    </div>
                    <span>第${topic.chapter}章 · 近年覆盖 ${topic.recentCycles} 轮 · 近年题 ${topic.recentQuestionCount}</span>
                  </div>
                `,
              )
              .join("")}
          </div>
        </div>
      </section>

      <section class="panel">
        <div class="panel-heading">
          <h2>答案来源透明度</h2>
          <span>题目均保留来源状态</span>
        </div>
        <div class="panel-body">
          <div class="source-list">
            ${Object.entries(SOURCE_META)
              .map(([key, meta]) => {
                const count = questions.filter(
                  (question) => question.sourceStatus === key,
                ).length;
                return `
                  <div class="source-row">
                    <div class="source-copy">
                      <strong><i class="source-dot ${key}"></i> ${escapeHTML(meta.label)}</strong>
                      <span>${escapeHTML(meta.note)}</span>
                    </div>
                    <span class="source-count">${count} 题</span>
                  </div>
                `;
              })
              .join("")}
          </div>
          <p class="source-note" style="margin:14px 0 0">
            官方答案 ${official} 题。缺答案年份与 OCR 残缺内容已按 C++ 语义补全，并逐题标注，不冒充官方答案。
          </p>
        </div>
      </section>
    </div>
  `;
}

function renderStatsView() {
  const questions = activeQuestions();
  const activeIds = new Set(questions.map((question) => question.id));
  const questionById = new Map(
    questions.map((question) => [question.id, question]),
  );
  const records = Object.entries(state.records).filter(
    ([id, record]) => record.attempts > 0 && activeIds.has(id),
  );
  const answered = records.length;
  const correct = records.filter(([, record]) => record.lastCorrect === true).length;
  const wrong = records.filter(([, record]) => record.lastCorrect === false).length;
  const mastered = records.filter(([, record]) => record.mastered).length;
  const totalAttempts = records.reduce(
    (sum, [, record]) => sum + record.attempts,
    0,
  );
  const totalCorrectAttempts = records.reduce(
    (sum, [, record]) => sum + (record.correctCount || 0),
    0,
  );
  const accuracy = answered ? Math.round((correct / answered) * 100) : 0;
  const attemptAccuracy = totalAttempts
    ? Math.round((totalCorrectAttempts / totalAttempts) * 100)
    : 0;

  const sectionStats = Object.entries(SECTION_META)
    .map(([section, meta]) => {
      const sectionQuestions = records
        .map(([id, record]) => ({ question: questionById.get(id), record }))
        .filter((item) => item.question?.section === section);
      const sectionCorrect = sectionQuestions.filter(
        (item) => item.record.lastCorrect === true,
      ).length;
      return {
        section,
        label: meta.label,
        answered: sectionQuestions.length,
        accuracy: sectionQuestions.length
          ? Math.round((sectionCorrect / sectionQuestions.length) * 100)
          : 0,
      };
    })
    .filter((item) => item.answered > 0);

  const chapterStats = state.chapters
    .map((chapter) => {
      const chapterRecords = records
        .map(([id, record]) => ({
          question: questionById.get(id),
          record,
        }))
        .filter((item) => item.question?.chapter === chapter.chapter);
      const chapterCorrect = chapterRecords.filter(
        (item) => item.record.lastCorrect === true,
      ).length;
      return {
        ...chapter,
        answered: chapterRecords.length,
        wrong: chapterRecords.filter(
          (item) => item.record.lastCorrect === false,
        ).length,
        accuracy: chapterRecords.length
          ? Math.round((chapterCorrect / chapterRecords.length) * 100)
          : 0,
      };
    })
    .filter((chapter) => chapter.answered > 0)
    .sort(
      (left, right) =>
        left.accuracy - right.accuracy || right.wrong - left.wrong,
    );

  const recentRecords = records
    .map(([id, record]) => ({
      question: questionById.get(id),
      record,
    }))
    .filter((item) => item.question?.recent);
  const recentCorrect = recentRecords.filter(
    (item) => item.record.lastCorrect === true,
  ).length;
  const recentAccuracy = recentRecords.length
    ? Math.round((recentCorrect / recentRecords.length) * 100)
    : 0;
  const maxSectionAnswered = Math.max(
    1,
    ...sectionStats.map((item) => item.answered),
  );

  elements.statsMount.innerHTML = `
    <div class="stats-kpis">
      ${renderKpi(
        "已练习题",
        answered,
        `${state.prefs.scope === "full" ? "全部" : "精选"}题库共 ${questions.length} 题`,
      )}
      ${renderKpi("最近正确率", `${accuracy}%`, `累计作答正确率 ${attemptAccuracy}%`)}
      ${renderKpi("错题", wrong, "未掌握且最近答错")}
      ${renderKpi("已掌握", mastered, `累计作答 ${totalAttempts} 次`)}
    </div>

    <div class="stats-grid">
      <section class="panel">
        <div class="panel-heading">
          <h2>题型练习分布</h2>
          <span>按已答题数</span>
        </div>
        <div class="panel-body">
          ${
            sectionStats.length
              ? `<div class="stats-chart">
                  ${sectionStats
                    .map(
                      (item) => `
                        <div class="stats-bar-column">
                          <span>${item.accuracy}%</span>
                          <div class="stats-bar" style="height:${Math.max(8, (item.answered / maxSectionAnswered) * 160)}px"></div>
                        </div>
                      `,
                    )
                    .join("")}
                </div>
                <div class="stats-bar-labels">
                  ${sectionStats.map((item) => `<span>${escapeHTML(item.label)} ${item.answered}</span>`).join("")}
                </div>`
              : '<div class="stats-empty">完成练习后，这里会显示各题型的正确率。</div>'
          }
        </div>
      </section>

      <section class="panel">
        <div class="panel-heading">
          <h2>总体正确率</h2>
          <span>最近一次作答</span>
        </div>
        <div class="panel-body">
          <div class="accuracy-ring" style="--accuracy:${accuracy}%">
            <div class="accuracy-ring-copy">
              <strong>${accuracy}%</strong>
              <span>${correct} / ${answered || 0} 题</span>
            </div>
          </div>
          <div class="stats-breakdown">
            <div><span>近年题正确率</span><strong>${recentAccuracy}%</strong></div>
            <div><span>累计作答</span><strong>${totalAttempts}</strong></div>
            <div><span>最近答对</span><strong>${correct}</strong></div>
            <div><span>最近答错</span><strong>${wrong}</strong></div>
          </div>
        </div>
      </section>
    </div>

    <div class="stats-grid equal">
      <section class="panel">
        <div class="panel-heading">
          <h2>章节薄弱项</h2>
          <span>按最近正确率排序</span>
        </div>
        <div class="panel-body" style="padding-top:7px;padding-bottom:7px">
          ${
            chapterStats.length
              ? `<div class="weakness-list">
                  ${chapterStats
                    .slice(0, 10)
                    .map(
                      (chapter) => `
                        <div class="weakness-item">
                          <span class="weakness-name">第${chapter.chapter}章 ${escapeHTML(chapter.name)}</span>
                          <div class="small-progress">
                            <div class="bar-track"><div class="bar-fill ${chapter.accuracy < 60 ? "amber" : ""}" style="width:${chapter.accuracy}%"></div></div>
                            <span>${chapter.accuracy}%</span>
                          </div>
                          <span>${chapter.answered} 题</span>
                        </div>
                      `,
                    )
                    .join("")}
                </div>`
              : '<div class="stats-empty">还没有章节练习记录。</div>'
          }
        </div>
      </section>

      <section class="panel">
        <div class="panel-heading">
          <h2>最近练习</h2>
          <span>按时间倒序</span>
        </div>
        <div class="panel-body" style="padding-top:7px;padding-bottom:7px">
          ${renderRecentAttempts(records, questionById)}
        </div>
      </section>
    </div>
  `;
}

function renderRecentAttempts(records, questionById) {
  const items = records
    .map(([id, record]) => ({
      question: questionById.get(id),
      record,
    }))
    .filter((item) => item.question)
    .sort(
      (left, right) =>
        new Date(right.record.lastAt || 0) - new Date(left.record.lastAt || 0),
    )
    .slice(0, 10);
  if (!items.length) {
    return '<div class="stats-empty">开始刷题后，这里会显示最近作答记录。</div>';
  }
  return `
    <div class="priority-list">
      ${items
        .map(
          (item) => `
            <div class="priority-item">
              <div class="priority-copy">
                <strong>${escapeHTML(item.question.title || item.question.prompt.slice(0, 44))}</strong>
                <span>${escapeHTML(item.question.paper)} · ${escapeHTML(SECTION_META[item.question.section]?.label || "")} · ${formatTime(item.record.lastAt)}</span>
              </div>
              <span class="${item.record.lastCorrect ? "run-status success" : "run-status failure"}">
                <svg><use href="${item.record.lastCorrect ? "#i-check" : "#i-alert"}"></use></svg>
                ${item.record.lastCorrect ? "正确" : "错误"}
              </span>
            </div>
          `,
        )
        .join("")}
    </div>
  `;
}

function renderKpi(label, value, detail) {
  return `
    <div class="kpi">
      <span>${escapeHTML(label)}</span>
      <strong>${escapeHTML(value)}</strong>
      <small>${escapeHTML(detail)}</small>
    </div>
  `;
}

function renderEmpty(title, copy, icon) {
  return `
    <div class="empty-panel">
      <svg><use href="#${escapeHTML(icon)}"></use></svg>
      <h3>${escapeHTML(title)}</h3>
      <p>${escapeHTML(copy)}</p>
    </div>
  `;
}

function handleQuestionClick(event) {
  const question = currentQuestion();
  if (!question) return;
  const actionButton = event.target.closest("[data-action]");
  const choiceButton = event.target.closest("[data-choice]");

  if (choiceButton) {
    const draft = ensureDraft(question);
    const key = choiceButton.dataset.choice.toUpperCase();
    if (question.section === "multiple_choice") {
      const current = new Set(normalizeChoiceArray(draft.answer));
      if (current.has(key)) current.delete(key);
      else current.add(key);
      draft.answer = [...current].sort();
    } else {
      draft.answer = key;
    }
    delete state.results[question.id];
    scheduleSave();
    renderCurrentQuestion();
    return;
  }

  if (!actionButton) return;
  const action = actionButton.dataset.action;
  if (action === "submit-objective") submitObjective(question, actionButton);
  if (action === "run-program") runProgram(question, false, actionButton);
  if (action === "submit-program") runProgram(question, true, actionButton);
  if (action === "toggle-mastered") toggleMastered(question);
  if (action === "reset-question") resetQuestion(question);
  if (action === "copy-reference") {
    const target = document.getElementById(actionButton.dataset.copyTarget);
    if (target) copyText(target.textContent, "参考答案已复制");
  }
}

function handleQuestionInput(event) {
  const question = currentQuestion();
  if (!question) return;
  const draft = ensureDraft(question);

  if (event.target.matches("[data-answer-field='output']")) {
    draft.answer = event.target.value;
    scheduleSave();
    return;
  }
  if (event.target.matches("[data-fill-index]")) {
    const index = Number(event.target.dataset.fillIndex);
    const values = Array.isArray(draft.answer) ? [...draft.answer] : [];
    values[index] = event.target.value;
    draft.answer = values;
    scheduleSave();
    return;
  }
  if (event.target.matches("[data-program-editor]")) {
    draft.code = event.target.value;
    const lineNumbers = elements.questionMount.querySelector(".line-numbers");
    if (lineNumbers) updateLineNumbers(event.target, lineNumbers);
    scheduleSave();
    return;
  }
  if (event.target.matches("[data-program-stdin]")) {
    draft.stdin = event.target.value;
    scheduleSave();
  }
}

function handleQuestionKeydown(event) {
  if (
    event.target.matches("[data-program-editor]") &&
    event.key === "Tab"
  ) {
    event.preventDefault();
    const start = event.target.selectionStart;
    const end = event.target.selectionEnd;
    const value = event.target.value;
    event.target.value = `${value.slice(0, start)}    ${value.slice(end)}`;
    event.target.selectionStart = event.target.selectionEnd = start + 4;
    event.target.dispatchEvent(new Event("input", { bubbles: true }));
    return;
  }

  if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
    event.preventDefault();
    const question = currentQuestion();
    if (!question || isPending(question.id)) return;
    if (question.section === "program") {
      runProgram(question, true, elements.questionMount.querySelector('[data-action="submit-program"]'));
    } else {
      submitObjective(question, elements.questionMount.querySelector('[data-action="submit-objective"]'));
    }
  }
}

async function submitObjective(question) {
  if (isPending(question.id)) return;
  const draft = ensureDraft(question);
  let answer = draft.answer;
  if (question.section === "fill") {
    answer = Array.isArray(answer) ? answer : [];
  }
  if (!hasAnswer(answer)) {
    showToast("请先填写或选择答案", true);
    return;
  }

  setPending(question.id, true);
  renderCurrentQuestion();
  try {
    const result = await fetchJson("/api/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: question.id, answer }),
    });
    state.results[question.id] = {
      ...result,
      submittedAt: new Date().toISOString(),
    };
    updateRecord(question.id, result.correct, false);
    saveLocalStateNow();
    renderCurrentQuestion();
    updateWrongTabCount();
    if (state.view === "wrong") applyFilters();
    showToast(result.correct ? "回答正确" : "答案已记录到错题本", !result.correct);
  } catch (error) {
    showToast(error.message, true);
  } finally {
    setPending(question.id, false);
    renderCurrentQuestion();
  }
}

async function runProgram(question, judge, actionButton) {
  if (isPending(question.id)) return;
  const draft = ensureDraft(question);
  if (!String(draft.code || "").trim()) {
    showToast("请先输入 C++ 源码", true);
    return;
  }

  setPending(question.id, true);
  if (actionButton) actionButton.disabled = true;
  renderCurrentQuestion();
  try {
    const payload = judge
      ? { id: question.id, code: draft.code, mode: "judge" }
      : {
          id: question.id,
          code: draft.code,
          mode: "free",
          input: draft.stdin || "",
        };
    const result = await fetchJson("/api/run", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (judge) {
      state.results[question.id] = {
        ...result,
        submittedAt: new Date().toISOString(),
      };
      updateRecord(question.id, Boolean(result.ok), false);
      saveLocalStateNow();
      showToast(
        result.ok ? "全部测试通过" : result.message || "测试未全部通过",
        !result.ok,
      );
    } else {
      state.runResults[question.id] = result;
      showToast(result.ok ? "程序运行完成" : result.message || "程序运行异常", !result.ok);
    }
  } catch (error) {
    const failure = {
      ok: false,
      stage: "network",
      message: error.message,
      compileOutput: "",
      stdout: "",
      stderr: "",
      exitCode: null,
    };
    if (judge) {
      state.results[question.id] = {
        ...failure,
        referenceCode: "",
        explanation: "",
      };
      updateRecord(question.id, false, false);
    } else {
      state.runResults[question.id] = failure;
    }
    showToast(error.message, true);
  } finally {
    setPending(question.id, false);
    saveLocalStateNow();
    renderCurrentQuestion();
  }
}

function toggleMastered(question) {
  const record = getRecord(question.id);
  if (!record?.attempts) {
    showToast("提交一次答案后可标记掌握", true);
    return;
  }
  record.mastered = !record.mastered;
  saveLocalStateNow();
  showToast(record.mastered ? "已标记为掌握" : "已移回待复习");
  if (state.view === "wrong") applyFilters();
  renderStudyView();
}

function resetQuestion(question) {
  const draft = ensureDraft(question);
  if (question.section === "program") {
    draft.code = question.starterCode || "";
    draft.stdin = question.publicTests?.[0]?.input || "";
  } else if (question.section === "fill") {
    draft.answer = Array.from({ length: question.blankCount || 1 }, () => "");
  } else {
    draft.answer = question.section === "multiple_choice" ? [] : "";
  }
  delete state.results[question.id];
  delete state.runResults[question.id];
  saveLocalStateNow();
  renderCurrentQuestion();
  showToast("本题输入已重置");
}

function updateRecord(questionId, correct, mastered) {
  const previous = getRecord(questionId);
  state.records[questionId] = {
    attempts: (previous?.attempts || 0) + 1,
    correctCount: (previous?.correctCount || 0) + (correct ? 1 : 0),
    lastCorrect: Boolean(correct),
    lastAt: new Date().toISOString(),
    mastered: mastered ?? previous?.mastered ?? false,
  };
}

function getRecord(questionId) {
  return state.records[questionId] || null;
}

function ensureDraft(question) {
  if (!state.drafts[question.id]) {
    if (question.section === "program") {
      state.drafts[question.id] = {
        code: question.starterCode || "",
        stdin: question.publicTests?.[0]?.input || "",
      };
    } else if (question.section === "fill") {
      state.drafts[question.id] = {
        answer: Array.from({ length: question.blankCount || 1 }, () => ""),
      };
    } else {
      state.drafts[question.id] = {
        answer: question.section === "multiple_choice" ? [] : "",
      };
    }
  }
  return state.drafts[question.id];
}

function currentQuestion() {
  return state.filtered.find((question) => question.id === state.currentId) || null;
}

function currentQuestionIndex() {
  return state.filtered.findIndex((question) => question.id === state.currentId);
}

function moveQuestion(direction) {
  const index = currentQuestionIndex();
  const next = index + direction;
  if (next < 0 || next >= state.filtered.length) return;
  state.currentId = state.filtered[next].id;
  renderStudyView();
  elements.questionMount.scrollIntoView({ block: "start", behavior: "smooth" });
}

function updateWrongTabCount() {
  const count = activeQuestions().filter((question) => {
    const record = state.records[question.id];
    return record?.attempts > 0 && record.lastCorrect === false && !record.mastered;
  }).length;
  elements.wrongTabCount.textContent = count;
}

function clearProgress() {
  if (!Object.keys(state.records).length) {
    showToast("当前没有练习记录");
    return;
  }
  const confirmed = window.confirm(
    "确定清空全部答题记录、错题本和代码草稿吗？此操作不可撤销。",
  );
  if (!confirmed) return;
  state.records = {};
  state.results = {};
  state.drafts = {};
  state.runResults = {};
  saveLocalStateNow();
  updateWrongTabCount();
  if (state.view === "study" || state.view === "wrong" || state.view === "practice") {
    applyFilters();
    renderStudyView();
  } else {
    renderStatsView();
  }
  showToast("练习记录已清空");
}

function setPending(questionId, pending) {
  if (pending) state.pending.add(questionId);
  else state.pending.delete(questionId);
}

function isPending(questionId) {
  return state.pending.has(questionId);
}

function hasAnswer(answer) {
  if (Array.isArray(answer)) return answer.some((value) => String(value || "").trim());
  return String(answer ?? "").trim().length > 0;
}

function normalizeChoiceArray(value) {
  if (Array.isArray(value)) return value.map((item) => String(item).toUpperCase());
  return String(value || "")
    .toUpperCase()
    .replace(/[\s,，、;；/]/g, "")
    .split("")
    .filter(Boolean);
}

function answerKeys(answerText) {
  return [...new Set(String(answerText || "").toUpperCase().match(/[A-Z]/g) || [])];
}

function updateLineNumbers(editor, lineNumbers) {
  const count = Math.max(1, editor.value.split("\n").length);
  lineNumbers.textContent = Array.from({ length: count }, (_, index) => index + 1).join(
    "\n",
  );
  lineNumbers.scrollTop = editor.scrollTop;
}

function closeFilters() {
  document.body.classList.remove("filter-open");
}

function closeSheet() {
  document.body.classList.remove("sheet-open");
}

function showToast(message, isError = false) {
  clearTimeout(state.toastTimer);
  elements.toast.textContent = message || "";
  elements.toast.classList.toggle("is-error", Boolean(isError));
  elements.toast.classList.add("is-visible");
  state.toastTimer = setTimeout(() => {
    elements.toast.classList.remove("is-visible");
  }, 2600);
}

async function copyText(text, successMessage) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(successMessage);
  } catch {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    textarea.remove();
    showToast(successMessage);
  }
}

async function fetchJson(url, options) {
  const response = await fetch(url, options);
  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new Error(`服务返回了无效响应 (${response.status})`);
  }
  if (!response.ok) {
    throw new Error(payload.error || `请求失败 (${response.status})`);
  }
  return payload;
}

function formatTime(value) {
  if (!value) return "刚刚";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "刚刚";
  return new Intl.DateTimeFormat("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

function escapeHTML(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
