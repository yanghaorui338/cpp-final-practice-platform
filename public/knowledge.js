"use strict";

const STORAGE_KEY = "cpp-knowledge-memory-v1";
const RECENT_YEARS = ["2019", "2020", "2021", "2022"];
const PRIORITY_ORDER = { S: 0, A: 1, B: 2 };
const SOURCE_LABELS = {
  official: "官方答案",
  corrected: "校订答案",
  ocr_partial: "OCR 残缺",
  ai_supplement: "AI 补全",
};

const state = {
  topics: [],
  allTopics: [],
  chapters: [],
  questionsByTopic: new Map(),
  records: {},
  filtered: [],
  mode: "reading",
  filters: {
    search: "",
    chapter: 0,
    scope: "all",
  },
  sort: "recent",
  expanded: new Set(),
  flashIndex: 0,
  flashRevealed: false,
  toastTimer: null,
};

const elements = {};

document.addEventListener("DOMContentLoaded", init);

async function init() {
  collectElements();
  restoreRecords();
  bindEvents();
  await loadKnowledgeBase();
}

function collectElements() {
  const ids = [
    "dataStatusDot",
    "dataStatusText",
    "focusChips",
    "sPriorityCount",
    "recentCount",
    "masteredCount",
    "masteredRate",
    "knowledgeSearch",
    "sortSelect",
    "openFilterButton",
    "mobileFilterButton",
    "filterRail",
    "filterScrim",
    "closeFilterButton",
    "progressRing",
    "progressPercent",
    "reviewedSummary",
    "lastReviewText",
    "scopeList",
    "scopeCount",
    "chapterList",
    "clearChapterButton",
    "resetKnowledgeButton",
    "contentEyebrow",
    "resultTitle",
    "resultCount",
    "toggleAllButton",
    "readingList",
    "flashView",
    "emptyState",
    "clearFiltersButton",
    "toast",
  ];
  for (const id of ids) elements[id] = document.getElementById(id);
}

function bindEvents() {
  elements.knowledgeSearch.addEventListener("input", () => {
    state.filters.search = elements.knowledgeSearch.value;
    resetFlashPosition();
    renderAll();
  });

  elements.sortSelect.addEventListener("change", () => {
    state.sort = elements.sortSelect.value;
    renderAll();
  });

  document.querySelectorAll("[data-mode]").forEach((button) => {
    button.addEventListener("click", () => setMode(button.dataset.mode));
  });

  elements.scopeList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-scope]");
    if (!button) return;
    state.filters.scope = button.dataset.scope;
    resetFlashPosition();
    renderAll();
  });

  elements.chapterList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-chapter]");
    if (!button) return;
    const chapter = Number(button.dataset.chapter);
    state.filters.chapter = state.filters.chapter === chapter ? 0 : chapter;
    resetFlashPosition();
    renderAll();
  });

  elements.clearChapterButton.addEventListener("click", () => {
    state.filters.chapter = 0;
    resetFlashPosition();
    renderAll();
  });

  elements.clearFiltersButton.addEventListener("click", clearFilters);
  elements.toggleAllButton.addEventListener("click", toggleAllCards);
  elements.resetKnowledgeButton.addEventListener("click", resetRecords);

  elements.focusChips.addEventListener("click", (event) => {
    const button = event.target.closest("[data-focus-id]");
    if (!button) return;
    focusTopic(button.dataset.focusId);
  });

  elements.readingList.addEventListener("click", handleReadingAction);
  elements.flashView.addEventListener("click", handleFlashAction);

  elements.openFilterButton.addEventListener("click", openFilters);
  elements.mobileFilterButton.addEventListener("click", openFilters);
  elements.closeFilterButton.addEventListener("click", closeFilters);
  elements.filterScrim.addEventListener("click", closeFilters);

  document.addEventListener("keydown", handleKeyboard);
}

async function loadKnowledgeBase() {
  try {
    const response = await fetch("/api/questions", { cache: "no-store" });
    if (!response.ok) throw new Error(`题库接口返回 ${response.status}`);
    const data = await response.json();
    const notes = window.KNOWLEDGE_NOTES || {};

    state.allTopics = data.topics || [];
    state.topics = state.allTopics.map((topic) => ({
      ...topic,
      note: notes[topic.id] || createFallbackNote(topic),
      hasSpecificNote: Boolean(notes[topic.id]),
    }));
    state.chapters = data.chapters || [];

    state.questionsByTopic = new Map();
    const seenQuestionIds = new Set();
    for (const question of data.questions || []) {
      if (
        !(question.collections || []).includes("curated") ||
        seenQuestionIds.has(question.id)
      ) {
        continue;
      }
      seenQuestionIds.add(question.id);
      for (const topicId of question.topicIds || []) {
        if (!state.questionsByTopic.has(topicId)) {
          state.questionsByTopic.set(topicId, []);
        }
        state.questionsByTopic.get(topicId).push(question);
      }
    }
    for (const questions of state.questionsByTopic.values()) {
      questions.sort(compareEvidence);
    }

    state.filtered = getFilteredTopics();
    if (state.filtered[0]) state.expanded.add(state.filtered[0].id);

    const missing = state.topics.filter((topic) => !topic.hasSpecificNote);
    elements.dataStatusDot.classList.add(missing.length ? "is-offline" : "is-online");
    elements.dataStatusText.textContent = missing.length
      ? `${missing.length} 个考点待补全`
      : `${state.topics.length} 个考点已就绪`;
    document.title = `${state.topics.length} 个考点 · C++ 背诵册`;

    applyHashTopic();
    renderAll();
    if (state.filtered.length) openTopicFromHash();
  } catch (error) {
    elements.dataStatusDot.classList.add("is-offline");
    elements.dataStatusText.textContent = "题库载入失败";
    elements.readingList.innerHTML = `
      <div class="loading-card">
        <svg><use href="#i-alert"></use></svg>
        <span>${escapeHTML(error.message || "请确认本地服务正在运行")}</span>
      </div>
    `;
    elements.resultTitle.textContent = "无法载入考点";
    showToast("无法连接本地题库服务", true);
  }
}

function createFallbackNote(topic) {
  return {
    summary: "该考点的具体背诵卡尚未补全。",
    rules: ["请先依据课堂 PPT 与关联题目复习此考点。"],
    example: {
      code: "// 暂无最小例题",
      output: "—",
    },
    pitfalls: [topic.commonMistake || "注意题干中的限定条件。"],
    trigger: topic.typicalForm || "根据题干关键词识别此考点。",
    compare: "暂无易混辨析。",
  };
}

function applyHashTopic() {
  const topicId = decodeURIComponent(window.location.hash.replace(/^#/, ""));
  if (!topicId || !state.topics.some((topic) => topic.id === topicId)) return;
  state.filters = { search: "", chapter: 0, scope: "all" };
  state.expanded.add(topicId);
}

function openTopicFromHash() {
  const topicId = decodeURIComponent(window.location.hash.replace(/^#/, ""));
  if (!topicId) return;
  window.setTimeout(() => {
    document.getElementById(`topic-${topicId}`)?.scrollIntoView({
      block: "start",
      behavior: "smooth",
    });
  }, 80);
}

function getFilteredTopics() {
  const filtered = state.topics.filter((topic) => {
    if (!matchesSearch(topic)) return false;
    if (state.filters.chapter && topic.chapter !== state.filters.chapter) return false;
    return matchesScope(topic);
  });
  return filtered.sort(compareTopics);
}

function matchesSearch(topic) {
  const search = state.filters.search.trim().toLowerCase();
  if (!search) return true;
  const note = topic.note;
  const evidence = (state.questionsByTopic.get(topic.id) || [])
    .slice(0, 4)
    .map((question) => question.prompt)
    .join(" ");
  const haystack = [
    topic.id,
    topic.name,
    topic.typicalForm,
    topic.commonMistake,
    note.summary,
    ...(note.rules || []),
    ...(note.pitfalls || []),
    note.trigger,
    note.compare,
    note.example?.code,
    note.example?.output,
    evidence,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return haystack.includes(search);
}

function matchesScope(topic) {
  const status = state.records[topic.id]?.status;
  if (state.filters.scope === "s") return topic.priority === "S";
  if (state.filters.scope === "recent") return topic.recentCycles >= 2;
  if (state.filters.scope === "review") return status === "review";
  if (state.filters.scope === "mastered") return status === "mastered";
  return true;
}

function compareTopics(left, right) {
  if (state.sort === "chapter") {
    return left.chapter - right.chapter || compareId(left.id, right.id);
  }
  if (state.sort === "frequency") {
    return (
      right.coverage - left.coverage ||
      right.recentCycles - left.recentCycles ||
      (PRIORITY_ORDER[left.priority] ?? 9) - (PRIORITY_ORDER[right.priority] ?? 9) ||
      compareId(left.id, right.id)
    );
  }
  return (
    right.recentCycles - left.recentCycles ||
    (PRIORITY_ORDER[left.priority] ?? 9) - (PRIORITY_ORDER[right.priority] ?? 9) ||
    right.coverage - left.coverage ||
    left.chapter - right.chapter ||
    compareId(left.id, right.id)
  );
}

function compareEvidence(left, right) {
  return (
    Number(right.recent) - Number(left.recent) ||
    right.year - left.year ||
    String(right.paper).localeCompare(String(left.paper), "zh-CN", {
      numeric: true,
    })
  );
}

function compareId(left, right) {
  return String(left).localeCompare(String(right), "zh-CN", { numeric: true });
}

function renderAll() {
  state.filtered = getFilteredTopics();
  renderOverview();
  renderScopeCounts();
  renderChapters();
  updateProgress();

  const hasResults = state.filtered.length > 0;
  elements.emptyState.hidden = hasResults;
  elements.readingList.hidden = !hasResults || state.mode !== "reading";
  elements.flashView.hidden = !hasResults || state.mode !== "flash";
  elements.toggleAllButton.hidden = state.mode !== "reading" || !hasResults;
  elements.resultCount.textContent = `${state.filtered.length} / ${state.topics.length}`;
  elements.scopeCount.textContent = `${state.filtered.length} 个`;
  elements.resultTitle.textContent = getResultTitle();
  elements.contentEyebrow.textContent = getResultEyebrow();

  if (!hasResults) {
    elements.readingList.innerHTML = "";
    elements.flashView.innerHTML = "";
    return;
  }

  if (state.mode === "reading") {
    renderReadingList();
  } else {
    renderFlashCard();
  }
}

function renderOverview() {
  elements.sPriorityCount.textContent = state.topics.filter(
    (topic) => topic.priority === "S",
  ).length;
  elements.recentCount.textContent = state.topics.filter(
    (topic) => topic.recentCycles >= 2,
  ).length;

  const allFour = state.topics
    .filter((topic) => topic.recentCycles === 4)
    .sort(
      (left, right) =>
        (PRIORITY_ORDER[left.priority] ?? 9) -
          (PRIORITY_ORDER[right.priority] ?? 9) ||
        right.coverage - left.coverage ||
        compareId(left.id, right.id),
    )
    .slice(0, 6);

  elements.focusChips.innerHTML = allFour
    .map(
      (topic) => `
        <button class="focus-chip" type="button" data-focus-id="${escapeHTML(topic.id)}" title="打开 ${escapeHTML(topic.id)} ${escapeHTML(topic.name)}">
          <strong>4/4</strong>
          <span>${escapeHTML(topic.id)} ${escapeHTML(topic.name)}</span>
        </button>
      `,
    )
    .join("");
}

function renderScopeCounts() {
  const scopeCounts = {
    all: state.topics.filter((topic) => matchesSearch(topic) && chapterMatches(topic)).length,
    s: state.topics.filter(
      (topic) =>
        matchesSearch(topic) && chapterMatches(topic) && topic.priority === "S",
    ).length,
    recent: state.topics.filter(
      (topic) =>
        matchesSearch(topic) && chapterMatches(topic) && topic.recentCycles >= 2,
    ).length,
    review: state.topics.filter(
      (topic) =>
        matchesSearch(topic) &&
        chapterMatches(topic) &&
        state.records[topic.id]?.status === "review",
    ).length,
    mastered: state.topics.filter(
      (topic) =>
        matchesSearch(topic) &&
        chapterMatches(topic) &&
        state.records[topic.id]?.status === "mastered",
    ).length,
  };

  for (const [scope, count] of Object.entries(scopeCounts)) {
    const target = elements.scopeList.querySelector(`[data-count="${scope}"]`);
    if (target) target.textContent = count;
  }
  elements.scopeList.querySelectorAll("[data-scope]").forEach((button) => {
    button.classList.toggle(
      "is-active",
      button.dataset.scope === state.filters.scope,
    );
  });
}

function chapterMatches(topic) {
  return !state.filters.chapter || topic.chapter === state.filters.chapter;
}

function renderChapters() {
  const chapterNames = new Map(
    state.chapters.map((chapter) => [chapter.chapter, chapter.name]),
  );
  const chapterNumbers = [...new Set(state.topics.map((topic) => topic.chapter))].sort(
    (left, right) => left - right,
  );

  elements.chapterList.innerHTML = chapterNumbers
    .map((chapter) => {
      const count = state.topics.filter((topic) => topic.chapter === chapter).length;
      return `
        <button
          class="chapter-button ${state.filters.chapter === chapter ? "is-active" : ""}"
          type="button"
          data-chapter="${chapter}"
          title="第${chapter}章 ${escapeHTML(chapterNames.get(chapter) || "")}"
        >
          <span class="chapter-number">${String(chapter).padStart(2, "0")}</span>
          <span class="chapter-name">${escapeHTML(chapterNames.get(chapter) || `第 ${chapter} 章`)}</span>
          <span class="chapter-count">${count}</span>
        </button>
      `;
    })
    .join("");
}

function updateProgress() {
  const reviewed = state.topics.filter((topic) => state.records[topic.id]?.status);
  const mastered = state.topics.filter(
    (topic) => state.records[topic.id]?.status === "mastered",
  );
  const percentage = Math.round((mastered.length / Math.max(1, state.topics.length)) * 100);

  elements.progressRing.style.setProperty("--progress", `${percentage}%`);
  elements.progressPercent.textContent = `${percentage}%`;
  elements.reviewedSummary.textContent = `${reviewed.length} / ${state.topics.length}`;
  elements.masteredCount.textContent = mastered.length;
  elements.masteredRate.textContent = `${mastered.length} / ${state.topics.length} 已掌握`;

  const latest = reviewed
    .map((topic) => state.records[topic.id]?.reviewedAt)
    .filter(Boolean)
    .sort()
    .at(-1);
  elements.lastReviewText.textContent = latest
    ? `最近复习 ${formatDate(latest)}`
    : "尚未开始";
}

function getResultTitle() {
  const scopeLabels = {
    all: "全部具体考点",
    s: "S 级冲刺考点",
    recent: "近年必背考点",
    review: "待复习考点",
    mastered: "已掌握考点",
  };
  if (state.filters.chapter) return `第 ${state.filters.chapter} 章 · ${scopeLabels[state.filters.scope]}`;
  return scopeLabels[state.filters.scope];
}

function getResultEyebrow() {
  const sortLabels = {
    recent: "近年优先",
    frequency: "总考频优先",
    chapter: "章节顺序",
  };
  if (state.filters.search.trim()) return `搜索“${state.filters.search.trim()}”`;
  return sortLabels[state.sort];
}

function renderReadingList() {
  elements.readingList.innerHTML = state.filtered
    .map((topic) => renderKnowledgeCard(topic))
    .join("");
  updateToggleAllLabel();
}

function renderKnowledgeCard(topic) {
  const note = topic.note;
  const status = state.records[topic.id]?.status || "";
  const expanded = state.expanded.has(topic.id);
  const questionCount = state.questionsByTopic.get(topic.id)?.length || 0;
  const classNames = [
    "knowledge-card",
    expanded ? "is-expanded" : "",
    status === "review" ? "is-review" : "",
    status === "mastered" ? "is-mastered" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return `
    <article class="${classNames}" id="topic-${escapeHTML(topic.id)}" data-topic-id="${escapeHTML(topic.id)}">
      <button
        class="card-open"
        type="button"
        data-action="toggle"
        aria-expanded="${expanded}"
        aria-controls="details-${escapeHTML(topic.id)}"
      >
        <span class="card-index">
          <strong>${escapeHTML(topic.id)}</strong>
          <span class="priority-badge ${escapeHTML(topic.priority.toLowerCase())}">${escapeHTML(topic.priority)}</span>
        </span>
        <span class="card-copy">
          <span class="card-title-row">
            <h3>${escapeHTML(topic.name)}</h3>
            <span class="recent-years">
              ${renderRecentYears(topic.recentDetail)}
            </span>
          </span>
          <span class="card-summary">${richText(note.summary)}</span>
          <span class="card-meta">
            <span>第 ${topic.chapter} 章</span>
            <span><i></i>试卷覆盖 ${topic.coverage} / 17</span>
            <span><i></i>近年 ${topic.recentCycles} / 4</span>
            <span><i></i>关联 ${questionCount} 题</span>
            <span><i></i>${escapeHTML(topic.typicalForm || "常见题型")}</span>
          </span>
        </span>
        <span class="card-chevron" aria-hidden="true">
          <svg><use href="#i-chevron-down"></use></svg>
        </span>
      </button>
      <div class="card-details" id="details-${escapeHTML(topic.id)}" ${expanded ? "" : "hidden"}>
        ${renderNoteDetails(topic, true)}
        ${renderEvidence(topic)}
        ${renderCardActions(topic, status)}
      </div>
    </article>
  `;
}

function renderRecentYears(recentDetail = {}) {
  return RECENT_YEARS.map(
    (year) => `
      <span class="year-mark ${recentDetail[year] ? "is-hit" : ""}" title="${year} ${recentDetail[year] ? "已覆盖" : "未直接覆盖"}">
        ${year.slice(2)}
      </span>
    `,
  ).join("");
}

function renderNoteDetails(topic, includeEvidence) {
  const note = topic.note;
  return `
    <section class="note-section">
      <div class="note-section-heading">
        <svg><use href="#i-check-circle"></use></svg>
        <strong>必背规则</strong>
      </div>
      <ol class="rule-list">
        ${(note.rules || []).map((rule) => `<li>${richText(rule)}</li>`).join("")}
      </ol>
    </section>

    <section class="note-section">
      <div class="note-section-heading">
        <svg><use href="#i-terminal"></use></svg>
        <strong>最小例题与判读</strong>
      </div>
      <div class="example-grid">
        <div class="example-code">
          <span>代码 / 判读</span>
          <pre>${escapeHTML(note.example?.code || "—")}</pre>
        </div>
        <div class="example-output">
          <span>结果 / 结论</span>
          <pre>${escapeHTML(note.example?.output || "—")}</pre>
        </div>
      </div>
    </section>

    <section class="note-section">
      <div class="note-section-heading">
        <svg><use href="#i-alert"></use></svg>
        <strong>高频易错点</strong>
      </div>
      <ul class="pitfall-list">
        ${(note.pitfalls || []).map((pitfall) => `<li>${richText(pitfall)}</li>`).join("")}
      </ul>
    </section>

    <section class="note-section">
      <div class="note-section-heading">
        <svg><use href="#i-spark"></use></svg>
        <strong>题眼与易混辨析</strong>
      </div>
      <div class="compare-grid">
        <div class="compare-box">
          <span>看到这些题眼时调用</span>
          <p>${richText(note.trigger || topic.typicalForm || "根据题干条件判断。")}</p>
        </div>
        <div class="compare-box">
          <span>最容易混淆的概念</span>
          <p>${richText(note.compare || topic.commonMistake || "注意概念之间的适用条件。")}</p>
        </div>
      </div>
    </section>
    ${includeEvidence ? "" : ""}
  `;
}

function renderEvidence(topic) {
  const questions = (state.questionsByTopic.get(topic.id) || []).slice(0, 3);
  return `
    <section class="note-section">
      <div class="note-section-heading">
        <svg><use href="#i-book"></use></svg>
        <strong>关联真题</strong>
      </div>
      ${
        questions.length
          ? `<div class="evidence-list">
              ${questions
                .map(
                  (question) => `
                    <div class="evidence-item" title="${escapeHTML(question.sourceNote || "")}">
                      <span class="evidence-paper">
                        <strong>${escapeHTML(question.paper)}</strong>
                        <span class="source-badge ${escapeHTML(question.sourceStatus || "")}">
                          ${escapeHTML(SOURCE_LABELS[question.sourceStatus] || "题库")}
                        </span>
                      </span>
                      <span class="evidence-prompt">${escapeHTML(question.prompt)}</span>
                    </div>
                  `,
                )
                .join("")}
            </div>`
          : `<div class="no-evidence">题库中暂无显式关联题目，按本卡规则复习即可。</div>`
      }
    </section>
  `;
}

function renderCardActions(topic, status) {
  const statusText =
    status === "mastered"
      ? "当前状态：已掌握"
      : status === "review"
        ? "当前状态：待复习"
        : "当前状态：未标记";
  return `
    <div class="card-actions">
      <span class="status-label">${statusText}</span>
      <button
        class="review-button ${status === "review" ? "is-current" : ""}"
        type="button"
        data-action="mark-review"
      >
        <svg><use href="#i-refresh"></use></svg>
        还需复习
      </button>
      <button
        class="mastered-button ${status === "mastered" ? "is-current" : ""}"
        type="button"
        data-action="mark-mastered"
      >
        <svg><use href="#i-check"></use></svg>
        已掌握
      </button>
      <a class="practice-button" href="/?topic=${encodeURIComponent(topic.id)}">
        练关联题
        <svg><use href="#i-arrow-right"></use></svg>
      </a>
    </div>
  `;
}

function renderFlashCard() {
  if (!state.filtered.length) return;
  state.flashIndex = Math.max(
    0,
    Math.min(state.flashIndex, state.filtered.length - 1),
  );
  const topic = state.filtered[state.flashIndex];
  const note = topic.note;
  const status = state.records[topic.id]?.status || "";
  const statusText =
    status === "mastered"
      ? "已掌握"
      : status === "review"
        ? "待复习"
        : "未标记";

  elements.flashView.innerHTML = `
    <article class="flash-card">
      <div class="flash-top">
        <span class="flash-position">${state.flashIndex + 1} / ${state.filtered.length} · ${escapeHTML(statusText)}</span>
        <div class="flash-top-actions">
          <button class="quiet-button" type="button" data-flash-action="shuffle">
            <svg><use href="#i-shuffle"></use></svg>
            随机抽背
          </button>
        </div>
      </div>
      <div class="flash-body">
        <div class="flash-kicker">
          <span class="priority-badge ${escapeHTML(topic.priority.toLowerCase())}">${escapeHTML(topic.priority)}</span>
          <span>${escapeHTML(topic.id)}</span>
          <span>第 ${topic.chapter} 章</span>
          <span>试卷覆盖 ${topic.coverage} / 17</span>
          <span>近年 ${topic.recentCycles} / 4</span>
          ${renderRecentYears(topic.recentDetail)}
        </div>
        <div class="flash-question">
          <h2>${escapeHTML(topic.name)}</h2>
          <p class="flash-trigger">${richText(note.trigger || topic.typicalForm || "回忆该考点的核心规则与易错条件。")}</p>
        </div>
        ${
          state.flashRevealed
            ? `<div class="reveal-panel">${renderNoteDetails(topic, false)}</div>`
            : `<div class="flash-rule-preview">
                ${(note.rules || [])
                  .slice(0, 3)
                  .map(
                    (_, index) => `
                      <button type="button" data-flash-action="reveal">
                        规则 ${index + 1}
                        <span hidden>${index + 1}</span>
                      </button>
                    `,
                  )
                  .join("")}
              </div>
              <button class="flash-reveal-button" type="button" data-flash-action="reveal">
                <svg><use href="#i-eye"></use></svg>
                显示必背内容
              </button>`
        }
      </div>
      <div class="flash-footer">
        <span class="status-label">${statusText}</span>
        <button
          class="review-button ${status === "review" ? "is-current" : ""}"
          type="button"
          data-flash-action="mark-review"
        >
          还需复习
        </button>
        <button
          class="mastered-button ${status === "mastered" ? "is-current" : ""}"
          type="button"
          data-flash-action="mark-mastered"
        >
          已掌握
        </button>
        <div class="flash-nav">
          <button
            class="secondary-button"
            type="button"
            data-flash-action="previous"
            ${state.flashIndex === 0 ? "disabled" : ""}
          >
            <svg><use href="#i-chevron-left"></use></svg>
            上一题
          </button>
          <button
            class="secondary-button"
            type="button"
            data-flash-action="next"
            ${state.flashIndex === state.filtered.length - 1 ? "disabled" : ""}
          >
            下一题
            <svg><use href="#i-chevron-right"></use></svg>
          </button>
        </div>
      </div>
    </article>
  `;
}

function handleReadingAction(event) {
  const actionTarget = event.target.closest("[data-action]");
  if (!actionTarget) return;
  const card = actionTarget.closest("[data-topic-id]");
  if (!card) return;
  const topicId = card.dataset.topicId;
  const action = actionTarget.dataset.action;

  if (action === "toggle") {
    if (state.expanded.has(topicId)) {
      state.expanded.delete(topicId);
    } else {
      state.expanded.add(topicId);
    }
    renderReadingList();
    return;
  }
  if (action === "mark-review" || action === "mark-mastered") {
    setRecordStatus(
      topicId,
      action === "mark-mastered" ? "mastered" : "review",
      false,
    );
  }
}

function handleFlashAction(event) {
  const actionTarget = event.target.closest("[data-flash-action]");
  if (!actionTarget || !state.filtered.length) return;
  const action = actionTarget.dataset.flashAction;
  const topic = state.filtered[state.flashIndex];

  if (action === "reveal") {
    state.flashRevealed = true;
    renderFlashCard();
    return;
  }
  if (action === "previous") {
    state.flashIndex = Math.max(0, state.flashIndex - 1);
    state.flashRevealed = false;
    renderFlashCard();
    return;
  }
  if (action === "next") {
    state.flashIndex = Math.min(state.filtered.length - 1, state.flashIndex + 1);
    state.flashRevealed = false;
    renderFlashCard();
    return;
  }
  if (action === "shuffle") {
    state.filtered = shuffle([...state.filtered]);
    state.flashIndex = 0;
    state.flashRevealed = false;
    renderFlashCard();
    showToast("已打乱当前题组");
    return;
  }
  if (action === "mark-review" || action === "mark-mastered") {
    setRecordStatus(
      topic.id,
      action === "mark-mastered" ? "mastered" : "review",
      true,
    );
  }
}

function setRecordStatus(topicId, status, advanceFlash) {
  const old = state.records[topicId] || {};
  state.records[topicId] = {
    status,
    reviews: Number(old.reviews || 0) + 1,
    reviewedAt: new Date().toISOString(),
  };
  saveRecords();

  if (advanceFlash && state.mode === "flash") {
    state.flashIndex = Math.min(state.flashIndex + 1, state.filtered.length - 1);
    state.flashRevealed = false;
    renderAll();
  } else {
    renderAll();
  }
  showToast(status === "mastered" ? "已标记为掌握" : "已加入待复习");
}

function setMode(mode) {
  if (!["reading", "flash"].includes(mode) || state.mode === mode) return;
  state.mode = mode;
  state.flashIndex = 0;
  state.flashRevealed = false;
  document.querySelectorAll("[data-mode]").forEach((button) => {
    const active = button.dataset.mode === mode;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  closeFilters();
  renderAll();
}

function toggleAllCards() {
  const allExpanded =
    state.filtered.length > 0 &&
    state.filtered.every((topic) => state.expanded.has(topic.id));
  if (allExpanded) {
    state.filtered.forEach((topic) => state.expanded.delete(topic.id));
  } else {
    state.filtered.forEach((topic) => state.expanded.add(topic.id));
  }
  renderReadingList();
}

function updateToggleAllLabel() {
  const allExpanded =
    state.filtered.length > 0 &&
    state.filtered.every((topic) => state.expanded.has(topic.id));
  elements.toggleAllButton.textContent = allExpanded ? "全部收起" : "全部展开";
}

function focusTopic(topicId) {
  state.mode = "reading";
  state.filters = { search: "", chapter: 0, scope: "all" };
  state.expanded.add(topicId);
  elements.knowledgeSearch.value = "";
  document.querySelectorAll("[data-mode]").forEach((button) => {
    const active = button.dataset.mode === "reading";
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  renderAll();
  window.setTimeout(() => {
    document.getElementById(`topic-${topicId}`)?.scrollIntoView({
      block: "start",
      behavior: "smooth",
    });
  }, 40);
}

function clearFilters() {
  state.filters = { search: "", chapter: 0, scope: "all" };
  elements.knowledgeSearch.value = "";
  resetFlashPosition();
  renderAll();
}

function resetFlashPosition() {
  state.flashIndex = 0;
  state.flashRevealed = false;
}

function openFilters() {
  document.body.classList.add("filter-open");
}

function closeFilters() {
  document.body.classList.remove("filter-open");
}

function handleKeyboard(event) {
  const tag = event.target.tagName;
  const editing =
    tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || event.target.isContentEditable;
  if (event.key === "/" && !editing) {
    event.preventDefault();
    elements.knowledgeSearch.focus();
    return;
  }
  if (event.key === "Escape") {
    closeFilters();
    if (editing) event.target.blur();
    return;
  }
  if (state.mode !== "flash" || editing || !state.filtered.length) return;

  if (event.key === " " || event.key === "Enter") {
    if (!state.flashRevealed) {
      event.preventDefault();
      state.flashRevealed = true;
      renderFlashCard();
    }
    return;
  }
  if (event.key === "ArrowLeft" && state.flashIndex > 0) {
    event.preventDefault();
    state.flashIndex -= 1;
    state.flashRevealed = false;
    renderFlashCard();
  }
  if (
    event.key === "ArrowRight" &&
    state.flashIndex < state.filtered.length - 1
  ) {
    event.preventDefault();
    state.flashIndex += 1;
    state.flashRevealed = false;
    renderFlashCard();
  }
}

function restoreRecords() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    if (saved.records && typeof saved.records === "object") {
      state.records = saved.records;
    }
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }
}

function saveRecords() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ records: state.records }));
  } catch {
    showToast("浏览器存储不可用，本次记录未保存", true);
  }
}

function resetRecords() {
  if (!Object.keys(state.records).length) {
    showToast("当前还没有背诵记录");
    return;
  }
  if (!window.confirm("确定清空全部“已掌握”和“待复习”记录吗？")) return;
  state.records = {};
  saveRecords();
  renderAll();
  showToast("背诵记录已清空");
}

function shuffle(items) {
  for (let index = items.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [items[index], items[randomIndex]] = [items[randomIndex], items[index]];
  }
  return items;
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "刚刚";
  return new Intl.DateTimeFormat("zh-CN", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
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
  }, 2200);
}
