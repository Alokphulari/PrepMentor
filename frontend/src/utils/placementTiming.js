const MINUTES = {
  aptitude: { easy: 20, medium: 30, hard: 45 },
  coding: { easy: 45, medium: 60, hard: 90 },
};

export function getPlacementMinutes(round, level = "medium", company) {
  return company?.timing?.[round]?.[level] || MINUTES[round]?.[level] || MINUTES[round]?.medium || 30;
}

export function getCommunicationMinutes(company, stage = "typing") {
  const processMinutes = getCompanyProcessMinutes(company, "communication");
  if (processMinutes) return Math.max(1, Math.ceil(processMinutes / 2));
  const configured = Number(company?.timing?.[stage]);
  if (Number.isFinite(configured)) return Math.max(1, configured);
  const duration = Number.parseInt(company?.rounds?.find((round) => round.id === "communication")?.duration, 10);
  const total = Number.isFinite(duration) ? duration : 10;
  return Math.max(5, Math.ceil(total / 2));
}

export function getCompanyRoundMinutes(company, roundId, fallback = 30) {
  const kind = roundId === "coding" ? "coding" : roundId === "aptitude" ? "aptitude" : roundId;
  const processMinutes = getCompanyProcessMinutes(company, kind);
  if (processMinutes) return processMinutes;
  const duration = Number.parseInt(company?.rounds?.find((round) => round.id === roundId)?.duration, 10);
  return Number.isFinite(duration) ? duration : fallback;
}

export function getCompanyProcessMinutes(company, kind) {
  const total = (company?.process || [])
    .filter((round) => round.kind === kind)
    .reduce((sum, round) => sum + (Number.parseInt(round.duration, 10) || 0), 0);
  return total || 0;
}

export function formatPlacementTime(seconds) {
  const safeSeconds = Math.max(0, Math.round(Number(seconds) || 0));
  return `${String(Math.floor(safeSeconds / 60)).padStart(2, "0")}:${String(safeSeconds % 60).padStart(2, "0")}`;
}
