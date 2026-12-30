"use strict";

const SOURCE_STATUSES = new Set([
  "official",
  "ocr_partial",
  "ai_supplement",
  "corrected",
]);

function defineQuestion(question) {
  if (!SOURCE_STATUSES.has(question.sourceStatus)) {
    throw new Error(`无效来源状态: ${question.sourceStatus}`);
  }
  return {
    collections: question.collections || ["curated", "full"],
    paper: question.paper,
    year: question.year,
    recent: Boolean(question.recent),
    sourceStatus: question.sourceStatus,
    sourceNote: question.sourceNote || "",
    chapter: question.chapter,
    topicIds: question.topicIds || [],
    section: question.section,
    prompt: question.prompt,
    ...question,
  };
}

function choice(question) {
  const { answer, answers, multiple, ...rest } = question;
  const acceptedAnswers = Array.isArray(answers) ? answers : [answer];
  return defineQuestion({
    ...rest,
    section: multiple ? "multiple_choice" : "single_choice",
    acceptedAnswers,
    answerText: question.answerText || acceptedAnswers.join(" / "),
  });
}

function output(question) {
  const { answer, ...rest } = question;
  const acceptedAnswers = question.acceptedAnswers || [answer];
  return defineQuestion({
    ...rest,
    section: "output",
    acceptedAnswers,
    answerText: question.answerText || acceptedAnswers[0],
  });
}

function fill(question) {
  const acceptedAnswers = question.acceptedAnswers.map((answers) =>
    Array.isArray(answers) ? answers : [answers],
  );
  return defineQuestion({
    ...question,
    section: "fill",
    acceptedAnswers,
    answerText:
      question.answerText ||
      acceptedAnswers.map((answers) => answers.join(" / ")).join("；"),
  });
}

function program(question) {
  return defineQuestion({
    ...question,
    section: "program",
    starterCode:
      question.starterCode ||
      "#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\n\nint main() {\n    // 在这里完成程序\n    return 0;\n}\n",
  });
}

module.exports = { defineQuestion, choice, output, fill, program };
