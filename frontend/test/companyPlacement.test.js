import assert from "node:assert/strict";
import test from "node:test";
import { companyPlacementTracks } from "../src/data/companyPlacementTracks.js";
import { generateCompanyPlacementQuestions } from "../src/utils/offlineQuestionGenerator.js";

test("every company track has a valid round-specific aptitude bank", () => {
  assert.equal(companyPlacementTracks.length, 8);
  for (const company of companyPlacementTracks) {
    const questions = generateCompanyPlacementQuestions({ companyId: company.id, roundTitle: company.process[0].title, count: 30, seed: "test" });
    assert.equal(questions.length, 30);
    assert.ok(questions.every((question) => question.question && question.answer && question.options.length === 4 && question.topic.includes(" · ")));
  }
});
