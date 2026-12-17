import test from "node:test";
import assert from "node:assert/strict";
import { leetcodeQuestions, leetcodeTopics } from "../src/data/leetcodeQuestions.js";
import { filterLeetCodeQuestions, normalizeLeetCodeProgress } from "../src/utils/leetcodeProgress.js";

test("LeetCode catalog contains 500 unique linked questions", () => {
  assert.equal(leetcodeQuestions.length, 500);
  assert.equal(new Set(leetcodeQuestions.map((question) => question.number)).size, 500);
  assert.equal(new Set(leetcodeQuestions.map((question) => question.slug)).size, 500);
  assert.ok(leetcodeTopics.length >= 8);
  for (const question of leetcodeQuestions) {
    assert.match(question.url, /^https:\/\/leetcode\.com\/problems\/.+\/$/);
    assert.ok(["Easy", "Medium", "Hard"].includes(question.difficulty));
    assert.ok(question.title && question.topic);
  }
});

test("LeetCode filters and progress normalization are safe", () => {
  const saved = normalizeLeetCodeProgress({ entries: { 1480: { status: "completed", bookmarked: true }, 999999: { status: "completed" } } });
  assert.deepEqual(saved.entries[1480], { status: "completed", bookmarked: true });
  assert.equal(saved.entries[999999], undefined);
  assert.equal(filterLeetCodeQuestions({ query: "running sum", entries: saved.entries })[0].number, 1480);
  assert.ok(filterLeetCodeQuestions({ difficulty: "Hard" }).every((question) => question.difficulty === "Hard"));
  assert.deepEqual(filterLeetCodeQuestions({ status: "completed", entries: saved.entries }).map((question) => question.number), [1480]);
  assert.deepEqual(filterLeetCodeQuestions({ status: "bookmarked", entries: saved.entries }).map((question) => question.number), [1480]);
});
