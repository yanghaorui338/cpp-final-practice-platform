"use strict";

const analysis = require("./analysis-data.json");
const objectiveQuestions = [
  ...require("./questions-objective"),
  ...require("./questions-early"),
  ...require("./questions-2016-2018"),
  ...require("./questions-2019-2021"),
];
const programQuestions = require("./questions-programming");

const chapters = analysis.chapters.map((chapter) => ({
  chapter: chapter.chapter,
  name: chapter.name,
  priority: chapter.priority,
  recentCycles: chapter.recent_cycles,
  coverage: chapter.coverage,
  pointCount: chapter.point_count,
  recentDetail: chapter.recent_detail,
}));

const topics = analysis.points.map((point) => ({
  id: point.id,
  chapter: point.chapter,
  name: point.name,
  coverage: point.coverage,
  recentCycles: point.recent_cycles,
  recentDetail: point.recent_detail,
  priority: point.priority,
  typicalForm: point.typical_form,
  commonMistake: point.common_mistake,
}));

const curatedQuestions = [...objectiveQuestions, ...programQuestions];
const fullOnlyQuestions = [
  ...require("./questions-full-early"),
  ...require("./questions-full-2010"),
  ...require("./questions-full-2011-2012"),
  ...require("./questions-full-2014"),
  ...require("./questions-full-2016-2018"),
  ...require("./questions-full-2019-2022"),
];
const questions = [...curatedQuestions, ...fullOnlyQuestions];

const papers = analysis.papers.map((paper) => {
  const paperQuestions = questions.filter((question) => question.paper === paper.slug);
  const curatedPaperQuestions = curatedQuestions.filter(
    (question) => question.paper === paper.slug,
  );
  return {
    id: paper.slug,
    label: paper.label,
    recent: Boolean(paper.recent),
    cycle: paper.cycle || String(paper.slug).slice(0, 4),
    questionCount: paperQuestions.length,
    curatedCount: curatedPaperQuestions.length,
    fullCount: paperQuestions.length,
    programCount: paperQuestions.filter((question) => question.section === "program").length,
  };
});

module.exports = {
  questions,
  curatedQuestions,
  fullOnlyQuestions,
  chapters,
  topics,
  papers,
};
