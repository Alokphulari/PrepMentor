import { performance } from "node:perf_hooks";
import { setTimeout as delay } from "node:timers/promises";
import { randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";

import { nextInterviewQuestion } from "../backend/src/interviewSessions.js";
import { evaluateAnswer } from "../backend/src/interviewAnswer.js";
import { interviewCompletion, transcribeGeminiAudio, interviewProviderConfig } from "../backend/src/ai/interviewProvider.js";
import { validateAnswerEvaluation } from "../backend/src/interviewAnswer.js";
import { questionSchema, validateSchema } from "../backend/src/ai/interviewSchemas.js";
import { normalizeAudioPayload } from "../backend/src/speechTranscription.js";
import { executeTests, normalizeExecution } from "../backend/src/codingAssessment.js";
import { createUser, findUserById } from "../backend/src/userStore.js";
import { evaluateAnswer as evaluateLocally } from "../backend/services/localInterviewService.js";
import { similarQuestion } from "../backend/src/interviewAnswer.js";

const requireBackend = createRequire(new URL("../backend/package.json", import.meta.url));
const { MongoClient } = requireBackend("mongodb");

const MAX_GEMINI_CALLS = 20;
const LIVE_TRIALS = 10;
const PACE_MS = 4_000;
const runId = `bench-${Date.now()}-${randomUUID().slice(0, 8)}`;
const emailPrefix = `${runId}-`;
let geminiCalls = 0;
let lastLiveCallAt = 0;

if (typeof process.loadEnvFile === "function") process.loadEnvFile(fileURLToPath(new URL("../backend/.env", import.meta.url)));
if (!process.env.MONGODB_URI) {
  const envText = readFileSync(fileURLToPath(new URL("../backend/.env", import.meta.url)), "utf8");
  const mongoLine = envText.split(/\r?\n/).find((line) => /^\s*MONGODB_URI\s*=/.test(line));
  if (mongoLine) process.env.MONGODB_URI = mongoLine.replace(/^\s*MONGODB_URI\s*=\s*/, "").trim().replace(/^['"]|['"]$/g, "");
}

const config = {
  role: "Backend Developer",
  experience: "Entry level",
  interviewType: "Technical",
  difficulty: "medium",
  focusAreas: ["Databases", "APIs"],
  duration: 10,
  mode: "practice",
};
const context = { profile: { targetRole: config.role, experience: config.experience, skills: ["JavaScript", "Node.js", "MongoDB"] }, weakTopics: [], resume: null };

function percentile(values, p) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.ceil(p * sorted.length) - 1];
}

function latencySummary(values) {
  if (!values.length) return { min: null, P50: null, P95: null, max: null };
  return Object.fromEntries(["min", "P50", "P95", "max"].map((key) => {
    const value = key === "min" ? Math.min(...values) : key === "max" ? Math.max(...values) : percentile(values, key === "P50" ? 0.5 : 0.95);
    return [key, Number(value.toFixed(3))];
  }));
}

function schemaValidQuestion(value) {
  try {
    validateSchema({ question: value.question, focus: value.focus, category: value.category, topic: value.topic, difficulty: value.difficulty, isFollowUp: value.isFollowUp }, questionSchema);
    return true;
  } catch { return false; }
}

function schemaValidAnswer(value) {
  try {
    validateAnswerEvaluation(value);
    return true;
  } catch { return false; }
}

async function liveCall(operation) {
  if (geminiCalls >= MAX_GEMINI_CALLS) throw new Error("Gemini call cap reached.");
  if (lastLiveCallAt) await delay(Math.max(0, PACE_MS - (Date.now() - lastLiveCallAt)));
  lastLiveCallAt = Date.now();
  geminiCalls += 1;
  const started = performance.now();
  try {
    const value = await operation();
    return { value, latencyMs: performance.now() - started, error: null };
  } catch (error) {
    return { value: null, latencyMs: performance.now() - started, error: { code: error.code || "ERROR", status: error.status ?? null, message: error.message || String(error) } };
  }
}

async function runQuestionBenchmark() {
  const rows = [];
  const questions = [];
  for (let index = 0; index < LIVE_TRIALS; index += 1) {
    const trialConfig = { ...config, randomSeed: `${runId}-question-${index}`, excludedQuestions: questions.slice(-60) };
    const result = await liveCall(() => nextInterviewQuestion(trialConfig, [], undefined, context, { timeoutMs: 8_000, retries: 0 }));
    const value = result.value;
    const providerSuccess = Boolean(value && value.provider === "gemini" && !value.fallbackUsed);
    const schemaPass = providerSuccess && schemaValidQuestion(value);
    const duplicatePass = Boolean(value?.question) && !questions.some((previous) => similarQuestion(previous, value.question));
    if (value?.question) questions.push(value.question);
    rows.push({ trial: index + 1, status: providerSuccess ? "gemini-success" : value?.fallbackUsed ? "local-fallback" : "error", provider: value?.provider || null, schemaValidation: schemaPass, duplicateCheck: duplicatePass, latencyMs: Number(result.latencyMs.toFixed(3)), error: result.error });
  }
  const liveLatencies = rows.filter((row) => row.status === "gemini-success").map((row) => row.latencyMs);
  return { trials: rows, liveSuccesses: liveLatencies.length, schemaValidationPasses: rows.filter((row) => row.schemaValidation).length, duplicateCheckPasses: rows.filter((row) => row.duplicateCheck).length, latencyMs: latencySummary(liveLatencies) };
}

const answers = [
  "I would just add an index and deploy it.",
  "MongoDB is a database and APIs send data between systems.",
  "I would inspect the slow query, check its explain plan, and add a selective index only if it reduces examined documents without creating unacceptable write overhead.",
  "For an authenticated API I would validate the token, authorize ownership on every resource, validate input, and return consistent errors. I would test both allowed and denied access.",
  "I am not sure; perhaps caching fixes every latency problem.",
  "I would measure p95 latency and error rate first, reproduce the issue, inspect logs and traces, then compare a bounded cache or index change against a baseline and roll back if correctness or freshness suffers.",
  "A transaction groups writes so they commit together. I would use one when invariants span documents, while recognizing the cost and preferring data modeling that avoids unnecessary cross-document transactions.",
  "The frontend calls the backend.",
  "For a MongoDB query I would verify the filter, projection, index selectivity, and explain output. I would test representative data, monitor p50 and p95 latency, and confirm that the index does not make writes materially slower.",
  "I would design the endpoint contract first, authenticate and authorize it, validate bounded payloads, make writes idempotent where retries are possible, instrument it, and cover success, malformed input, ownership failure, timeout, and concurrent-update cases.",
];

async function runSemanticBenchmark() {
  const rows = [];
  const liveLatencies = [];
  for (let index = 0; index < LIVE_TRIALS; index += 1) {
    const current = { id: `${runId}-answer-${index}`, question: "How would you investigate and improve a slow database-backed API?", focus: "Databases", category: "MongoDB", topic: "MongoDB", difficulty: "medium", keywords: ["query", "index", "measure", "latency", "explain", "write"], transcript: answers[index] };
    const live = await liveCall(() => evaluateAnswer({ ...config, randomSeed: `${runId}-answer-${index}` }, [], current, context));
    const deterministic = evaluateLocally(current);
    const providerSuccess = Boolean(live.value && live.value.provider === "gemini" && !live.value.fallbackUsed);
    const schemaPass = providerSuccess && schemaValidAnswer(live.value);
    if (providerSuccess) liveLatencies.push(Number(live.latencyMs.toFixed(3)));
    rows.push({ trial: index + 1, answer: current.transcript, liveStatus: providerSuccess ? "gemini-success" : live.value?.fallbackUsed ? "local-fallback" : "error", liveSchemaValidation: schemaPass, liveScore: providerSuccess ? live.value.score : null, deterministicScore: deterministic.score, latencyMs: Number(live.latencyMs.toFixed(3)), error: live.error });
  }
  return { trials: rows, liveSuccesses: liveLatencies.length, schemaValidationPasses: rows.filter((row) => row.liveSchemaValidation).length, latencyMs: latencySummary(liveLatencies) };
}

async function runFaultBenchmark(userId) {
  const trials = [];
  const stateBefore = (await findUserById(userId)).placementState;
  for (let index = 0; index < 10; index += 1) {
    const started = performance.now();
    let kind;
    let recovered = false;
    let errorCode = null;
    try {
      if (index < 4) {
        kind = "malformed-llm-json";
        const malformed = async (instruction, data, validate, options) => interviewCompletion(instruction, data, validate, { ...options, retries: 0, client: { models: { generateContent: async () => ({ text: "{}" }) } } });
        const result = await nextInterviewQuestion({ ...config, randomSeed: `${runId}-fault-${index}` }, [], malformed, context);
        recovered = result.provider === "local" && result.fallbackUsed === true;
      } else if (index < 7) {
        kind = "empty-stt-input";
        normalizeAudioPayload({ mimeType: "audio/wav", audio: "" });
      } else if (index < 9) {
        kind = "failed-stt-response";
        await transcribeGeminiAudio(Buffer.alloc(16), "audio/wav", { retries: 0, client: { models: { generateContent: async () => ({ text: "" }) } } });
      } else {
        kind = "judge0-unavailable";
        const previous = process.env.JUDGE0_BASE_URL;
        delete process.env.JUDGE0_BASE_URL;
        try {
          const input = normalizeExecution({ problemId: "array-sum", language: "Python", code: "print(0)" });
          await executeTests(input, false);
        } finally {
          if (previous !== undefined) process.env.JUDGE0_BASE_URL = previous;
        }
      }
    } catch (error) {
      errorCode = error.code || `HTTP_${error.status || "ERROR"}`;
      recovered = kind === "malformed-llm-json" ? false : Boolean(error);
    }
    const stateAfter = (await findUserById(userId)).placementState;
    const stateUnchanged = JSON.stringify(stateAfter) === JSON.stringify(stateBefore);
    trials.push({ trial: index + 1, kind, recovered, errorCode, latencyMs: Number((performance.now() - started).toFixed(3)), placementStateUnchanged: stateUnchanged });
  }
  return { trials, recovered: trials.filter((row) => row.recovered).length, stateIntegrity: trials.filter((row) => row.placementStateUnchanged).length, latencyMs: latencySummary(trials.map((row) => row.latencyMs)) };
}

async function cleanupMongo() {
  const client = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5_000, connectTimeoutMS: 5_000 });
  await client.connect();
  try {
    const collection = client.db(process.env.MONGODB_DB_NAME || "prepmentor").collection("users");
    const result = await collection.deleteMany({ email: { $regex: `^${emailPrefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}` } });
    return result.deletedCount;
  } finally { await client.close(); }
}

async function main() {
  if (!process.env.GEMINI_API_KEY?.trim() || interviewProviderConfig().provider !== "gemini") throw new Error("Gemini is not configured for the interview provider.");
  if (!process.env.MONGODB_URI?.trim()) throw new Error("MONGODB_URI is not configured.");
  const userId = `${runId}-user`;
  const email = `${emailPrefix}student@example.test`;
  let deletedCount = 0;
  try {
    await createUser({ id: userId, email, name: `${runId} student`, passwordSalt: "benchmark", passwordHash: "benchmark", placementState: { aptitude: { easy: "available", medium: "locked", hard: "locked" }, coding: { easy: "locked", medium: "locked", hard: "locked" }, interview: { status: "locked", whiteboard: "locked" } }, history: [], interviewResults: [], interviewSessions: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
    const questions = await runQuestionBenchmark();
    const semantic = await runSemanticBenchmark();
    const faults = await runFaultBenchmark(userId);
    const result = { runId, environment: { node: process.version, provider: interviewProviderConfig().provider, mongoDatabase: process.env.MONGODB_DB_NAME || "prepmentor", judge0Configured: Boolean(process.env.JUDGE0_BASE_URL) }, guardrails: { maxGeminiCalls: MAX_GEMINI_CALLS, geminiCalls, pacingMs: PACE_MS, percentileMethod: "nearest-rank; index=ceil(p*n)-1" }, questionGeneration: questions, semanticEvaluation: semantic, faultInjection: faults };
    console.log(JSON.stringify(result, null, 2));
    console.log("\nSUMMARY");
    console.table([
      { benchmark: "questions", trials: LIVE_TRIALS, liveSuccesses: questions.liveSuccesses, schemaPasses: questions.schemaValidationPasses, duplicatePasses: questions.duplicateCheckPasses, minMs: questions.latencyMs.min, P50Ms: questions.latencyMs.P50, P95Ms: questions.latencyMs.P95, maxMs: questions.latencyMs.max },
      { benchmark: "semantic", trials: LIVE_TRIALS, liveSuccesses: semantic.liveSuccesses, schemaPasses: semantic.schemaValidationPasses, duplicatePasses: null, minMs: semantic.latencyMs.min, P50Ms: semantic.latencyMs.P50, P95Ms: semantic.latencyMs.P95, maxMs: semantic.latencyMs.max },
      { benchmark: "faults", trials: 10, liveSuccesses: null, schemaPasses: faults.recovered, duplicatePasses: faults.stateIntegrity, minMs: faults.latencyMs.min, P50Ms: faults.latencyMs.P50, P95Ms: faults.latencyMs.P95, maxMs: faults.latencyMs.max },
    ]);
  } finally {
    deletedCount = await cleanupMongo();
    console.log(JSON.stringify({ cleanup: { emailPrefix, deletedUserRecords: deletedCount } }));
  }
}

main().catch((error) => { console.error(JSON.stringify({ error: { code: error.code || "ERROR", status: error.status ?? null, message: error.message } }, null, 2)); process.exitCode = 1; });
