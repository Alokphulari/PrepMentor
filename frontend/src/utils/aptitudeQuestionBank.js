import { placementAptitudeQuestions } from "../data/placementAptitudeQuestions.js";
import { randomizeQuestions } from "./questionRandomization.js";

const poolKey = (category, difficulty) => `${category}:${difficulty}`;

export function selectUniqueAptitudeQuestions({ category = "quantitative", difficulty = "medium", count = 30, usedIds = [] } = {}) {
  const safeCount = Math.max(1, Math.min(50, Math.round(Number(count) || 30)));
  const source = (placementAptitudeQuestions[difficulty] || []).filter((item) => item.id.includes(`placement-${category}-`));
  const used = new Set(Array.isArray(usedIds) ? usedIds : []);
  let available = source.filter((item) => !used.has(item.id));
  let nextUsedIds = [...used];
  const firstCycle = randomizeQuestions(available).slice(0, safeCount);
  let questions = firstCycle;
  if (questions.length < safeCount) {
    // Consume the remainder of the current cycle before starting another one.
    const freshCycle = randomizeQuestions(source.filter((item) => !questions.some((selected) => selected.id === item.id)));
    questions = [...questions, ...freshCycle.slice(0, safeCount - questions.length)];
    nextUsedIds = [];
  }
  nextUsedIds = [...new Set([...nextUsedIds, ...questions.map((item) => item.id)])];
  return { questions, usedIds: nextUsedIds, key: poolKey(category, difficulty), poolSize: source.length };
}

export function validatePlacementAptitudeBank() {
  const issues = [];
  const ids = new Set();
  for (const [difficulty, questions] of Object.entries(placementAptitudeQuestions)) {
    if (questions.length !== 600) issues.push(`${difficulty} must contain 600 questions.`);
    for (const item of questions) {
      if (ids.has(item.id)) issues.push(`duplicate question id: ${item.id}`);
      ids.add(item.id);
      if (!item.question || item.options.length !== 4 || !item.options.includes(item.answer)) issues.push(`invalid question: ${item.id}`);
    }
  }
  return issues;
}
