"use strict";

const assert = require("assert");
const path = require("path");

const root = path.resolve(__dirname, "..");
global.window = {};

require(path.join(root, "public", "knowledge-notes.js"));
const { topics } = require(path.join(root, "data", "question-bank"));
const notes = global.window.KNOWLEDGE_NOTES || {};

const expectedIds = topics.map((topic) => topic.id).sort();
const actualIds = Object.keys(notes).sort();

assert.strictEqual(
  expectedIds.length,
  69,
  `题库应有 69 个考点，实际为 ${expectedIds.length} 个`,
);
assert.deepStrictEqual(
  actualIds,
  expectedIds,
  `背诵卡 ID 与题库不一致：缺少 ${expectedIds.filter((id) => !notes[id]).join(", ") || "无"}；多余 ${actualIds.filter((id) => !expectedIds.includes(id)).join(", ") || "无"}`,
);

function requireText(value, label) {
  assert.strictEqual(typeof value, "string", `${label} 必须是字符串`);
  assert.ok(value.trim(), `${label} 不能为空`);
}

for (const id of expectedIds) {
  const note = notes[id];
  requireText(note.summary, `${id}.summary`);
  requireText(note.trigger, `${id}.trigger`);
  requireText(note.compare, `${id}.compare`);

  assert.ok(Array.isArray(note.rules), `${id}.rules 必须是数组`);
  assert.ok(note.rules.length >= 3, `${id}.rules 至少需要 3 条`);
  note.rules.forEach((rule, index) => {
    requireText(rule, `${id}.rules[${index}]`);
  });

  assert.ok(Array.isArray(note.pitfalls), `${id}.pitfalls 必须是数组`);
  assert.ok(note.pitfalls.length >= 2, `${id}.pitfalls 至少需要 2 条`);
  note.pitfalls.forEach((pitfall, index) => {
    requireText(pitfall, `${id}.pitfalls[${index}]`);
  });

  assert.ok(note.example && typeof note.example === "object", `${id}.example 缺失`);
  requireText(note.example.code, `${id}.example.code`);
  requireText(note.example.output, `${id}.example.output`);
}

console.log(
  `Knowledge notes valid: ${actualIds.length} topics, ${actualIds.reduce((sum, id) => sum + notes[id].rules.length, 0)} rules, ${actualIds.reduce((sum, id) => sum + notes[id].pitfalls.length, 0)} pitfalls.`,
);
