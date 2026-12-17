export const VOICE_INTENT_ROUTES = {
  aptitude: "/practice/aptitude",
  placement: "/placement",
  coding: "/coding-interview",
  interview: "/interview/setup",
  resume: "/resume",
  performance: "/performance",
  history: "/history",
  learning: "/learning",
  dashboard: "/dashboard",
  mockBattle: "/mock-battles",
  profile: "/profile",
  achievements: "/achievements",
  games: "/games",
  dailyEngagement: "/daily-engagement",
  codingCatalog: "/coding-catalog",
  practice: "/practice",
};

const intentRules = [
  { intent: "placement", pattern: /placement|assessment round|sequential round/ },
  { intent: "aptitude", pattern: /aptitude|reasoning|quantitative|logical|verbal|math|numerical/ },
  { intent: "codingCatalog", pattern: /coding\s*(catalog|problems)|problem catalog/ },
  { intent: "coding", pattern: /coding|programming|algorithm|data structure|leetcode|code problem/ },
  { intent: "interview", pattern: /interview|mock interview|hr round|technical round/ },
  { intent: "resume", pattern: /resume|cv|curriculum vitae/ },
  { intent: "performance", pattern: /performance|score|scores|analytics|how am i doing|progress report/ },
  { intent: "history", pattern: /history|past attempts|previous tests|results/ },
  { intent: "learning", pattern: /learning|weak area|weak topic|study plan|remediation|improve/ },
  { intent: "mockBattle", pattern: /mock\s*battles?|battle room|live battle|battle with another user|battle a friend|compete with another user/ },
  { intent: "profile", pattern: /profile|my account|account settings/ },
  { intent: "achievements", pattern: /achievement|badges?|milestones?/ },
  { intent: "dailyEngagement", pattern: /daily challenge|daily engagement|question of the day/ },
  { intent: "games", pattern: /games?|play a game|game room/ },
  { intent: "practice", pattern: /practice hub|practice modules|practice center/ },
  { intent: "dashboard", pattern: /dashboard|home|go back|main page/ },
];

export function detectVoiceIntent(message) {
  const text = typeof message === "string" ? message.trim().toLowerCase() : "";
  if (!text) return { intent: "empty", route: null };
  const match = intentRules.find((rule) => rule.pattern.test(text));
  return match ? { intent: match.intent, route: VOICE_INTENT_ROUTES[match.intent] } : { intent: "unknown", route: null };
}

export function localVoiceReply(intent, name = "there") {
  const firstName = String(name || "there").trim().split(/\s+/)[0] || "there";
  const replies = {
    aptitude: `Sure, ${firstName}. I’ll take you to Aptitude Practice. You can choose quantitative, logical, or verbal questions.`,
    placement: "Let’s continue your Placement journey. I’ll open the next available assessment stage.",
    coding: "Let’s work on coding. I’ll open the coding practice workspace for you.",
    interview: "Great. I’ll open Mock Interview setup so you can choose your role, focus, and duration.",
    resume: "I’ll open Resume Studio so we can build or analyze your resume.",
    performance: "I’ll show your performance dashboard and recent measured scores.",
    history: "I’ll open your assessment history and saved results.",
    learning: "Let’s focus on improvement. I’ll open the Learning Hub and your weak areas.",
    dashboard: "Taking you back to your PrepMentor dashboard.",
    profile: "I will open your profile so you can update your account and preparation details.",
    achievements: "I will open your achievements and progress milestones.",
    games: "I will open the games area.",
    dailyEngagement: "I will open your daily challenge and engagement activities.",
    codingCatalog: "I will open the coding problem catalog so you can choose a challenge.",
    practice: "I will open the Practice Hub where you can choose a module.",
    mockBattle: "Let’s start a Mock Battle. I’ll open the battle room so you can create or join a live match.",
  };
  return replies[intent] || "I can help with aptitude, Placement, coding, mock interviews, resumes, learning, performance, history, or your dashboard. What would you like to do?";
}

export function voiceHelpReply() {
  return "You can say: open my profile, achievements, games, daily challenge, coding catalog, Practice Hub, aptitude, Placement, coding, mock interview, mock battle, resume, performance, history, learning, or dashboard.";
}

export function localVoiceAnswer(message) {
  const text = String(message || "").trim().toLowerCase();
  if (/what should i (do|work on)|what.*next|recommend|where should i start/.test(text)) return "Start with Performance to see your measured scores, then open Learning for your weakest topics. If you have not practised yet, begin with Aptitude Practice.";
  if (/how am i doing|my progress|my strengths|my weak/.test(text)) return "Open Performance to review your completed attempts and scores, then use Learning for targeted practice.";
  if (/coding help|how do i improve coding|coding recommendation/.test(text)) return "Open Coding Practice, choose the next roadmap problem, run the sample tests when execution is configured, and review your complexity notes.";
  if (/interview advice|interview help|prepare for interview/.test(text)) return "Open Mock Interview and practise concise answers. After a session, review the feedback and weak topics in Learning.";
  return "I can guide you through PrepMentor even while AI services are offline. Try asking about your next step, coding, interviews, performance, or learning.";
}

export function localVoiceAnswer(message) {
  const text = String(message || "").trim().toLowerCase();
  if (/what should i (do|work on)|what.*next|recommend|where should i start/.test(text)) return "Start with Performance to see your measured scores, then open Learning for your weakest topics. If you have not practised yet, begin with Aptitude Practice.";
  if (/how am i doing|my progress|my strengths|my weak/.test(text)) return "Open Performance to review your completed attempts and scores, then use Learning for targeted practice.";
  if (/coding help|how do i improve coding|coding recommendation/.test(text)) return "Open Coding Practice, choose the next roadmap problem, run the sample tests when execution is configured, and review your complexity notes.";
  if (/interview advice|interview help|prepare for interview/.test(text)) return "Open Mock Interview and practise concise answers. After a session, review the feedback and weak topics in Learning.";
  return "I can guide you through PrepMentor even while AI services are offline. Try asking about your next step, coding, interviews, performance, or learning.";
}
