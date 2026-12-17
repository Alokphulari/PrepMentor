import { leetcodeQuestions } from "../data/leetcodeQuestions.js";

const statuses = ["todo", "in-progress", "completed"];

export function normalizeLeetCodeProgress(value) {
  const source = value && typeof value === "object" ? value : {};
  const entries = {};
  for (const question of leetcodeQuestions) {
    const saved = source.entries?.[question.number];
    if (!saved || typeof saved !== "object") continue;
    entries[question.number] = {
      status: statuses.includes(saved.status) ? saved.status : "todo",
      bookmarked: saved.bookmarked === true,
    };
  }
  return { entries };
}

export function filterLeetCodeQuestions({ query = "", difficulty = "All", topic = "All", status = "All", entries = {} } = {}) {
  const search = query.trim().toLowerCase();
  return leetcodeQuestions.filter((question) => {
    const entry = entries[question.number] || {};
    return (!search || `${question.number} ${question.title} ${question.topic}`.toLowerCase().includes(search))
      && (difficulty === "All" || question.difficulty === difficulty)
      && (topic === "All" || question.topic === topic)
      && (status === "All" || (status === "bookmarked" ? entry.bookmarked === true : (entry.status || "todo") === status));
  });
}
