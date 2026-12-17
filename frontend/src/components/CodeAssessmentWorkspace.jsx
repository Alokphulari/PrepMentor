import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, XCircle } from "lucide-react";
import { authorizedRequest } from "../services/authService";
import { useAuth } from "../context/AuthContext";
import { usePlacement } from "../context/PlacementContext";
import { getAccountStorageKey, readStorage, writeStorage } from "../utils/storage";
import { addHistoryEntry } from "../services/history";
import { markDailyQuestionActivity } from "../services/dailyActivity";
import { editCodeWithKeyboard } from "../utils/codeEditor";
import { getCompanyTrack } from "../data/companyPlacementTracks";
import { companyRoundKey, completeCompanyStage } from "../utils/companyPlacementProgress";

import { PROGRAM_STARTERS as starters } from "../utils/executionLanguages";
import CodeReview from "./CodeReview";
import ProctoredAssessment from "./ProctoredAssessment";
import PlacementTimer from "./PlacementTimer";
import { getCompanyRoundMinutes, getPlacementMinutes } from "../utils/placementTiming";
export default function CodeAssessmentWorkspace({ mode = "placement", practiceProblemId, initialLanguage = "JavaScript", onLanguageChange, companyId = "" }) {
  const { user } = useAuth();
  const { placementState, applyServerPlacement } = usePlacement();
  const company = getCompanyTrack(companyId);
  const companyRoundIndex = new URLSearchParams(window.location.search).get("round");
  const [problems, setProblems] = useState([]);
  const [selected, setSelected] = useState("");
  const [language, setLanguage] = useState(() => Object.hasOwn(starters, initialLanguage) ? initialLanguage : "JavaScript");
  const [draft, setDraft] = useState(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [placementRuns, setPlacementRuns] = useState({ easy: 0, medium: 0, hard: 0 });
  const [assessmentStartedAt] = useState(() => Date.now());
  const [timedOut, setTimedOut] = useState(false);
  const lock = useRef(false);
  const availableLevel = company ? "easy" : ["easy", "medium", "hard"].find((level) => placementState.coding[level] === "available");
  const problem = mode === "practice" && practiceProblemId
    ? problems.find((item) => item.id === practiceProblemId)
    : problems.find((item) => item.id === selected) || (mode === "placement" ? problems.find((item) => item.difficulty === availableLevel) : problems[0]);
  const key = getAccountStorageKey(`code-execution:${problem?.id}:${language}`, user);
  const code = draft?.key === key ? draft.code : readStorage(key, starters[language]);
  const setCode = (value) => setDraft({ key, code: value });
  useEffect(() => {
    let active = true;
    authorizedRequest("/api/code/problems", { expireSession: false }).then((data) => { if (active) { setProblems(data.problems); setPlacementRuns(data.placementRuns || { easy: 0, medium: 0, hard: 0 }); } }).catch((failure) => { if (active) setError(failure.message); });
    return () => { active = false; };
  }, []);
  const execute = async (submit) => {
    if (lock.current || !problem || timedOut) return;
    lock.current = true; setBusy(submit ? "Submitting hidden tests..." : "Compiling and running sample tests..."); setError(""); setResult(null);
    try {
      const response = await authorizedRequest(`/api/code/${submit ? "submit" : "run"}`, { method: "POST", timeoutMs: 65000, body: JSON.stringify({ problemId: problem.id, language, code, mode: company ? "practice" : mode }) });
      setResult({ ...response, level: problem.difficulty, topic: problem.topic, submitted: submit });
      if (mode === "placement" && Number.isInteger(response.placementRunsUsed)) setPlacementRuns((current) => ({ ...current, [problem.difficulty]: response.placementRunsUsed }));
      if (submit) {
        addHistoryEntry(response.entry, { sync: false });
        markDailyQuestionActivity();
        if (company && response.status === "passed") completeCompanyStage(company.id, companyRoundIndex === null ? "coding" : companyRoundKey(companyRoundIndex));
        if (mode === "placement") applyServerPlacement(response.placementState);
      }
    } catch (failure) { setError(failure.message); }
    finally { lock.current = false; setBusy(""); }
  };
  const handleEditorKeyDown = (event) => {
    const edit = editCodeWithKeyboard(code, event.currentTarget.selectionStart, event.currentTarget.selectionEnd, event.key);
    if (!edit) return;
    event.preventDefault();
    setCode(edit.value);
    writeStorage(key, edit.value);
    setResult(null);
    window.requestAnimationFrame(() => event.currentTarget.setSelectionRange(edit.selection, edit.selection));
  };
  const runsUsed = problem ? placementRuns[problem.difficulty] || 0 : 0;
  const runsRemaining = Math.max(0, 5 - runsUsed);
  return <ProctoredAssessment key={result?.submitted ? "submitted" : problem?.id || "loading"} enabled={Boolean(problem && !result?.submitted)} title={mode === "placement" ? `${company?.name || "Placement"} coding assessment` : "Coding practice"}><section className="surface-card space-y-5 rounded-3xl p-6">
    <header><p className="text-xs font-black uppercase tracking-[.18em] text-violet-600">{company ? `${company.name} technical round` : "Placement technical round"}</p><h2 className="text-2xl font-bold">{company ? company.rounds.find((round) => round.id === "coding")?.title || `${company.name} Coding Assessment` : mode === "placement" ? "Placement coding assessment" : "Sandbox coding practice"}</h2><p className="mt-2 text-gray-500">Write a complete program that reads standard input and prints standard output. Hidden test correctness determines the score. Pass threshold: 80%.</p>{company && <p className="mt-3 rounded-xl bg-violet-50 p-3 text-sm font-semibold text-violet-700 dark:bg-violet-950/30 dark:text-violet-200">Company process focus: {company.coding}.</p>}</header>
    <section className="rounded-2xl border border-indigo-200 bg-indigo-50 p-5 text-sm dark:border-indigo-900 dark:bg-indigo-950/30"><h3 className="font-extrabold text-indigo-800 dark:text-indigo-200">Instructions — read before starting</h3><ul className="mt-3 list-disc space-y-2 pl-5 leading-6 text-indigo-700 dark:text-indigo-300"><li>Read the input format, output requirement, constraints, and samples first.</li><li>Your complete program must read standard input and print only the requested output.</li><li>Run evaluates visible samples; Submit evaluates private hidden tests.</li><li>{mode === "placement" ? "You may run at most 5 times. Submission is final and locks the editor." : "Practice has unlimited Run and Submit attempts."}</li><li>Tab inserts two spaces and Enter preserves the current indentation.</li></ul></section>
    {mode === "placement" && problem && <div className="flex flex-wrap items-center justify-between gap-3"><div className={`rounded-xl px-4 py-3 text-sm font-bold ${runsRemaining ? "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300" : "bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-300"}`}>Placement runs remaining: {runsRemaining} / 5</div><PlacementTimer minutes={company ? getCompanyRoundMinutes(company, "coding", 60) : getPlacementMinutes("coding", problem.difficulty)} startedAt={assessmentStartedAt} onExpired={() => { if (!timedOut && !result) { setTimedOut(true); execute(true); } }} /></div>}
    {mode === "practice" && !practiceProblemId && <label>Problem<select disabled={Boolean(busy)} className="ml-3 rounded border p-2 dark:bg-gray-900" value={problem?.id || ""} onChange={(event) => { setSelected(event.target.value); setResult(null); }}>{problems.map((item) => <option key={item.id} value={item.id}>{item.difficulty}: {item.title}</option>)}</select></label>}
    {problem && !(mode === "placement" && result?.submitted) && <>
      <h3 className="text-xl font-bold">{problem.title} <span className="text-sm capitalize text-indigo-500">{problem.difficulty}</span></h3><p>{problem.description}</p>
      {problem.samples.map((sample, index) => <div key={index} className="grid gap-4 rounded-xl bg-gray-100 p-4 dark:bg-gray-800 sm:grid-cols-2"><div>Sample input<pre>{sample.input}</pre></div><div>Expected output<pre>{sample.output}</pre></div></div>)}
      <label className="block">Language<select disabled={Boolean(busy)} value={language} onChange={(event) => { setLanguage(event.target.value); onLanguageChange?.(event.target.value); setResult(null); }} className="ml-3 rounded border p-2 dark:bg-gray-900">{(problem.languages || Object.keys(starters)).map((item) => <option key={item}>{item}</option>)}</select></label>
      <label className="block"><span className="font-semibold">Solution</span><textarea spellCheck={false} aria-label="Source code" rows={16} value={code} disabled={Boolean(busy)} onKeyDown={handleEditorKeyDown} onChange={(event) => { setCode(event.target.value); setResult(null); writeStorage(key, event.target.value); }} className="mt-2 w-full rounded-xl border bg-slate-950 p-4 font-mono text-sm leading-6 text-slate-100 outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/15" /></label>
      <div className="flex flex-wrap gap-3"><button type="button" disabled={Boolean(busy) || timedOut || (mode === "placement" && runsRemaining === 0)} onClick={() => execute(false)} className="rounded-xl border px-5 py-3 font-bold disabled:cursor-not-allowed disabled:opacity-50">Run sample tests{mode === "placement" ? ` (${runsRemaining} left)` : ""}</button><button type="button" disabled={Boolean(busy) || timedOut} onClick={() => execute(true)} className="rounded-xl bg-indigo-600 px-5 py-3 font-bold text-white disabled:opacity-50">{busy === "Submitting hidden tests..." ? "Submitting…" : "Submit solution"}</button></div>
    </>}
    {!problem && !result && (mode === "practice" ? <p>{error ? "The assessment could not be loaded. Your solution draft is still available in the previous tab." : "Loading the assessment…"}</p> : <p>Complete the previous Placement stage, or finish your Learning Hub remediation to unlock a retake. <Link className="text-indigo-500" to="/placement">View progress</Link></p>)}
    {problem && !(mode === "placement" && result?.submitted) && <CodeReview key={problem.id} code={code} language={language} problem={problem.description}/>}
    <p role="status">{timedOut && !result ? "Time expired. Your solution was submitted automatically." : busy}</p>{error && <p role="alert" className="text-rose-500">{error} Your draft is saved. You can retry or request a code review; review feedback does not count as executed tests.</p>}
    {result?.submitted && <div aria-live="polite" className={`flex items-center gap-2 rounded-xl border p-4 text-lg font-extrabold ${result.status === "passed" ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300" : "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-300"}`}>{result.status === "passed" ? <CheckCircle2 size={22}/> : <XCircle size={22}/>}{result.status === "passed" ? "Passed - the submission met the 80% threshold." : "Not passed - review failed tests below."}</div>}
    {result && <div aria-live="polite" className="space-y-3 rounded-xl border p-5"><h3 className="font-bold">{result.submitted ? "Hidden test results" : "Sample results"}: {result.passedTests}/{result.totalTests} passed</h3><p>Runtime: {result.runtime.toFixed(3)} seconds · Memory: {result.memory} KB</p>{result.failureReason && <p>{result.failureReason}</p>}{!result.submitted && result.sampleResults?.map((sample, index) => <div key={index}><p className="font-bold">Sample {index + 1} output</p><pre className="whitespace-pre-wrap">{sample.stdout || "(no output)"}</pre>{sample.compilation && <pre className="whitespace-pre-wrap">{sample.compilation}</pre>}{sample.stderr && <pre className="whitespace-pre-wrap">{sample.stderr}</pre>}</div>)}{result.submitted && <p>Score: {result.score}%</p>}
      {result.submitted && mode === "placement" && (result.score >= 80 ? <Link to={result.level === "hard" ? "/interview/setup" : "/placement"} state={result.level === "hard" ? { mode: "placement" } : undefined} className="font-bold text-indigo-500">Continue to {result.level === "hard" ? "AI interview" : "next level"}</Link> : <Link to="/learning" state={{ module: "coding", placementLevel: result.level, placementMode: true, topicPerformance: [{ topic: result.topic, percentage: result.score }] }} className="font-bold text-indigo-500">Complete learning tasks before retaking</Link>)}
    </div>}
  </section></ProctoredAssessment>;
}
