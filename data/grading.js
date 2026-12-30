"use strict";

function publicQuestion(question) {
  const copy = { ...question };
  delete copy.acceptedAnswers;
  delete copy.answerText;
  delete copy.explanation;
  delete copy.referenceCode;

  if (copy.section === "program") {
    copy.publicTests = (copy.tests || [])
      .filter((test) => test.public)
      .map((test) => ({
        name: test.name,
        input: test.input || "",
        expected: test.expected,
      }));
    copy.hiddenTestCount = (copy.tests || []).filter((test) => !test.public).length;
    delete copy.tests;
  } else if (copy.section === "fill") {
    copy.blankCount = (question.acceptedAnswers || []).length;
  }
  return copy;
}

function normalizeChoice(value) {
  if (Array.isArray(value)) {
    return value
      .map((entry) => String(entry).trim().toUpperCase())
      .sort()
      .join("");
  }
  return String(value == null ? "" : value)
    .trim()
    .toUpperCase()
    .replace(/[\s,，、;；/]/g, "")
    .split("")
    .sort()
    .join("");
}

function normalizeShortText(value) {
  return String(value == null ? "" : value)
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+$/gm, "")
    .trim();
}

function normalizeFill(value) {
  return normalizeShortText(value)
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[；]/g, ";")
    .replace(/[，]/g, ",")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeOutput(value) {
  return String(value == null ? "" : value)
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+$/gm, "")
    .replace(/^\n+|\n+$/g, "");
}

function outputMatches(test, actual) {
  if (test.compare === "float") {
    const actualNumber = Number.parseFloat(actual);
    const expectedNumber = Number.parseFloat(test.expected);
    const tolerance = Number(test.tolerance || 1e-6);
    return (
      Number.isFinite(actualNumber) &&
      Number.isFinite(expectedNumber) &&
      Math.abs(actualNumber - expectedNumber) <= tolerance
    );
  }
  return actual === normalizeOutput(test.expected);
}

function answerOne(question, submitted) {
  if (question.section === "single_choice" || question.section === "multiple_choice") {
    const normalized = normalizeChoice(submitted);
    const correct = question.acceptedAnswers.some(
      (answer) => normalizeChoice(answer) === normalized,
    );
    return { correct, submittedAnswer: normalized };
  }

  if (question.section === "fill") {
    const incoming = Array.isArray(submitted) ? submitted : [submitted];
    const details = question.acceptedAnswers.map((accepted, index) => {
      const value = normalizeFill(incoming[index]);
      const correct = accepted.some((answer) => normalizeFill(answer) === value);
      return { index, correct, submittedAnswer: String(incoming[index] || "") };
    });
    return {
      correct: details.length > 0 && details.every((entry) => entry.correct),
      submittedAnswer: incoming,
      blanks: details,
    };
  }

  if (question.section === "output") {
    const normalized = normalizeOutput(submitted);
    const correct = question.acceptedAnswers.some(
      (answer) => normalizeOutput(answer) === normalized,
    );
    return { correct, submittedAnswer: normalized };
  }

  return { correct: false, submittedAnswer: submitted };
}

module.exports = {
  publicQuestion,
  normalizeChoice,
  normalizeFill,
  normalizeOutput,
  outputMatches,
  answerOne,
};
