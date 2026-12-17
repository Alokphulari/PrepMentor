import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { usePlacement } from "../context/PlacementContext";
import { hasRemoteApi } from "../services/api";
import { authorizedRequest } from "../services/authService";
import { getHistory } from "../services/history";
import { readLocalInterviewResult } from "../utils/interviewResultStorage";

function isComplete(state) {
  return ["easy", "medium", "hard"].every((level) => state?.aptitude?.[level] === "passed")
    && ["easy", "medium", "hard"].every((level) => state?.coding?.[level] === "passed")
    && state?.interview?.status === "passed";
}

export default function PlacementReport() {
  const { user } = useAuth();
  const { placementState } = usePlacement();
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");
  const localReport = useMemo(() => {
    if (hasRemoteApi || !isComplete(placementState)) return null;
    const history = getHistory();
    const interviewEntry = history.find((entry) => entry.type === "Interview" && entry.mode === "placement");
    const interview = interviewEntry && readLocalInterviewResult(interviewEntry.id, user);
    if (!interview) return null;
    return {
      placementState,
      interview,
      assessments: history.filter((entry) => entry.mode === "placement" && entry.type !== "Interview"),
      demoEvaluation: true,
    };
  }, [placementState, user]);

  useEffect(() => {
    let active = true;
    if (hasRemoteApi) {
      authorizedRequest("/api/placement/report", { expireSession: false })
        .then((value) => { if (active) setReport(value); })
        .catch((failure) => { if (active) setError(failure.message); });
    }
    return () => { active = false; };
  }, [placementState, user]);

  const displayedReport = hasRemoteApi ? report : localReport;
  const displayedError = error || (!hasRemoteApi && !isComplete(placementState)
    ? "Complete all Aptitude, Coding, and Interview stages before opening the final report."
    : !hasRemoteApi && !localReport
      ? "The local Placement interview result is unavailable. Complete the interview again."
      : "");

  return <section className="surface-card space-y-5 rounded-3xl p-6 sm:p-9">
    <h1 className="text-3xl font-extrabold">Placement final report</h1>
    {displayedError && <p role="alert" className="text-amber-600">{displayedError}</p>}
    {!displayedReport && !displayedError && <p role="status">Loading Placement results...</p>}
    {displayedReport && <>
      <p className="font-bold text-emerald-600">Aptitude, Coding, and Interview completed</p>
      <p>Interview evaluation: {displayedReport.demoEvaluation ? "Local Backup — demo rubric, not verified technical correctness" : "AI evaluation"}</p>
      <p>{displayedReport.interview.summary || "Interview completed successfully."}</p>
      <div className="grid gap-3 sm:grid-cols-3"><div className="rounded-2xl bg-indigo-50 p-4 dark:bg-indigo-950/30"><p className="text-xs font-bold uppercase text-gray-500">Interview</p><p className="mt-1 text-2xl font-black text-indigo-600">{displayedReport.interview.score}%</p></div><div className="rounded-2xl bg-emerald-50 p-4 dark:bg-emerald-950/30"><p className="text-xs font-bold uppercase text-gray-500">Rounds recorded</p><p className="mt-1 text-2xl font-black text-emerald-600">{displayedReport.assessments.length + 1}</p></div><div className="rounded-2xl bg-amber-50 p-4 dark:bg-amber-950/30"><p className="text-xs font-bold uppercase text-gray-500">Average score</p><p className="mt-1 text-2xl font-black text-amber-600">{Math.round(([...displayedReport.assessments.map((entry) => Number(entry.score) || 0), Number(displayedReport.interview.score) || 0].reduce((sum, score) => sum + score, 0)) / Math.max(1, displayedReport.assessments.length + 1))}%</p></div></div>
      <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr><th className="p-3">Assessment</th><th className="p-3">Score</th><th className="p-3">Evidence</th></tr></thead><tbody>{displayedReport.assessments.map((entry) => <tr key={entry.id} className="border-t border-gray-200 dark:border-gray-700"><td className="p-3">{entry.title}</td><td className="p-3">{entry.score}%</td><td className="p-3">{entry.evidenceType || "assessment"}</td></tr>)}<tr className="border-t border-gray-200 dark:border-gray-700"><td className="p-3">Interview</td><td className="p-3">{displayedReport.interview.score}%</td><td className="p-3">{displayedReport.demoEvaluation ? "local rubric" : "AI evaluation"}</td></tr></tbody></table></div>
      <section className="rounded-2xl border border-gray-200 p-4 dark:border-gray-700"><h2 className="font-bold">Recommended next practice</h2><div className="mt-3 flex flex-wrap gap-2">{displayedReport.assessments.flatMap((entry) => (entry.topicPerformance || []).filter((topic) => Number(topic.percentage) < 80).map((topic) => <span key={`${entry.id}-${topic.topic}`} className="rounded-full bg-rose-50 px-3 py-1 text-sm font-semibold text-rose-700 dark:bg-rose-950/30 dark:text-rose-300">{topic.topic}: {topic.percentage}%</span>))}{!displayedReport.assessments.some((entry) => (entry.topicPerformance || []).some((topic) => Number(topic.percentage) < 80)) && <span className="text-sm text-gray-500">No weak topics recorded below 80%.</span>}</div></section>
      <Link className="block font-bold text-indigo-600" to={`/interview/result/${displayedReport.interview.id}`}>View interview feedback</Link>
    </>}
    <Link className="block font-bold text-indigo-600" to="/placement">Back to Placement</Link>
  </section>;
}
