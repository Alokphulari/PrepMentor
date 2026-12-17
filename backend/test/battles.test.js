import assert from "node:assert/strict";
import { test } from "node:test";
import { createBattle, getBattle, joinBattle, submitBattle } from "../src/battles.js";

test("a battle supports two authenticated users and completes after both submit", async () => {
  const playerOne = { id: "battle-player-one", name: "Player One" };
  const playerTwo = { id: "battle-player-two", name: "Player Two" };
  const created = await createBattle(playerOne, "aptitude");
  assert.equal(created.players.length, 1);
  assert.equal(created.status, "waiting");
  assert.ok(created.questions.every((question) => !Object.hasOwn(question, "answer")));

  const joined = await joinBattle(playerTwo, created.code);
  assert.equal(joined.players.length, 2);
  assert.equal(joined.status, "active");
  assert.equal(joined.players.filter((player) => player.you).length, 1);

  const answers = Object.fromEntries([
    ["30", "30"],
    ["10", "10"],
    ["Quick", "Quick"],
    ["5", "5"],
    ["Eating", "Eating"],
  ].map(([answer], index) => [`${created.code}-${index + 1}`, answer]));
  const afterFirstSubmit = await submitBattle(playerOne, created.code, answers);
  assert.equal(afterFirstSubmit.status, "active");
  assert.equal(afterFirstSubmit.players.find((player) => player.you).score, 100);

  const afterSecondSubmit = await submitBattle(playerTwo, created.code, answers);
  assert.equal(afterSecondSubmit.status, "complete");
  assert.equal(afterSecondSubmit.players.every((player) => player.score === 100), true);
  assert.equal((await getBattle(playerOne, created.code)).status, "complete");
});
