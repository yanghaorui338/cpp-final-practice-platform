"use strict";

const { choice, output, fill, program } = require("./questions-shared");

const PAPER_META = {
  2007: { year: 2007, recent: false },
  2008: { year: 2008, recent: false },
  2009: { year: 2009, recent: false },
  "2010-1": { year: 2010, recent: false },
  "2010-2": { year: 2010, recent: false },
  2011: { year: 2011, recent: false },
  2012: { year: 2012, recent: false },
  "2014-1": { year: 2014, recent: false },
  "2014-2": { year: 2014, recent: false },
  2016: { year: 2016, recent: false },
  2017: { year: 2017, recent: false },
  2018: { year: 2018, recent: false },
  2019: { year: 2019, recent: true },
  2020: { year: 2020, recent: true },
  2021: { year: 2021, recent: true },
  "2022-A": { year: 2022, recent: true },
  "2022-B": { year: 2022, recent: true },
};

function withIdentity(paper, key, question) {
  const meta = PAPER_META[paper];
  if (!meta) throw new Error(`未知试卷: ${paper}`);
  return {
    id: `${paper}-full-${key}`,
    paper,
    year: meta.year,
    recent: meta.recent,
    collections: ["full"],
    ...question,
  };
}

function optionsFromText(...texts) {
  return texts.map((text, index) => ({
    key: String.fromCharCode(65 + index),
    text,
  }));
}

function fullChoice(paper, key, question) {
  return choice(
    withIdentity(paper, key, {
      sourceStatus: "ai_supplement",
      sourceNote: "依据原卷题干补充答案与解析；本题只归入完整题库",
      ...question,
    }),
  );
}

function fullOutput(paper, key, question) {
  return output(
    withIdentity(paper, key, {
      sourceStatus: "ai_supplement",
      sourceNote: "依据原卷程序计算输出；本题只归入完整题库",
      ...question,
    }),
  );
}

function fullFill(paper, key, question) {
  return fill(
    withIdentity(paper, key, {
      sourceStatus: "ai_supplement",
      sourceNote: "依据原卷语义补充填空答案；本题只归入完整题库",
      ...question,
    }),
  );
}

function fullProgram(paper, key, question) {
  return program(
    withIdentity(paper, key, {
      sourceStatus: "ai_supplement",
      sourceNote: "原卷缺完整判题数据；按原题意改写为 stdin/stdout 编程题",
      ...question,
    }),
  );
}

module.exports = {
  fullChoice,
  fullOutput,
  fullFill,
  fullProgram,
  optionsFromText,
};
