const sharedInterviewRound = {
  id: "interview",
  title: "Final interview",
  format: "Technical + behavioral panel",
  duration: "20 min",
  detail: "Explain your decisions, projects, trade-offs, and collaboration style.",
  examples: ["Walk through a project you owned.", "Explain a technical trade-off and its impact."],
};

export const companyPlacementTracks = [
  {
    id: "tcs", name: "TCS", accent: "from-blue-600 to-cyan-500", badge: "NQT-style practice simulation",
    timing: { aptitude: { easy: 20, medium: 30, hard: 45 }, coding: { easy: 45, medium: 60, hard: 90 }, typing: 5, speaking: 5 },
    aptitude: "Numerical ability, verbal ability, reasoning, and advanced coding aptitude",
    coding: "1-2 programming problems with implementation and edge-case checks",
    typing: { target: "32 WPM / 90% accuracy", prompt: "Write a concise email explaining a delayed software release and its revised delivery plan." },
    speaking: { target: "Clear 90-second response", prompt: "Introduce yourself and explain why your skills suit a client-facing technology role." },
    rounds: [
      { id: "aptitude", title: "NQT cognitive skills", format: "Numerical + verbal + reasoning", duration: "45 min", detail: "Percentages, data interpretation, grammar, series, and logical deduction.", examples: ["Interpret a table and calculate the percentage change.", "Find the missing term in a mixed series."] },
      { id: "coding", title: "Advanced coding", format: "Coding assessment", duration: "60 min", detail: "Solve implementation problems with clear input/output handling.", examples: ["Arrays: find the longest valid segment.", "Strings: group records by normalized content."] },
      { id: "communication", title: "Communication round", format: "Typing + spoken response", duration: "10 min", detail: "Clear workplace writing and a concise spoken introduction." },
      sharedInterviewRound,
    ],
  },
  {
    id: "infosys", name: "Infosys", accent: "from-cyan-600 to-blue-600", badge: "InfyTQ-style practice simulation",
    timing: { aptitude: { easy: 22, medium: 32, hard: 50 }, coding: { easy: 45, medium: 75, hard: 90 }, typing: 6, speaking: 6 },
    aptitude: "Logical reasoning, mathematical ability, verbal ability, and pseudocode",
    coding: "2-3 implementation problems with increasing difficulty",
    typing: { target: "30 WPM / 88% accuracy", prompt: "Summarize how your team investigated and resolved a production defect." },
    speaking: { target: "Structured 2-minute response", prompt: "Describe a difficult technical concept in language a non-technical client can understand." },
    rounds: [
      { id: "aptitude", title: "Reasoning and mathematical ability", format: "Aptitude + pseudocode", duration: "50 min", detail: "Quantitative reasoning, analytical puzzles, verbal ability, and code-tracing questions.", examples: ["Determine the output after nested loops.", "Compare work rates across teams."] },
      { id: "coding", title: "Programming assessment", format: "2-3 coding problems", duration: "90 min", detail: "Progress from implementation fundamentals to data-structure reasoning.", examples: ["Detect the first repeated transaction.", "Optimize a constrained sequence."] },
      { id: "communication", title: "English communication", format: "Typing + spoken response", duration: "12 min", detail: "Summarize technical information accurately and speak with structure." },
      sharedInterviewRound,
    ],
  },
  {
    id: "accenture", name: "Accenture", accent: "from-violet-600 to-fuchsia-600", badge: "Cognitive + technical practice simulation",
    timing: { aptitude: { easy: 20, medium: 30, hard: 45 }, coding: { easy: 45, medium: 60, hard: 75 }, typing: 5, speaking: 5 },
    aptitude: "Cognitive ability, technical knowledge, and analytical reasoning",
    coding: "2 logic and coding problems with scenario-based constraints",
    typing: { target: "35 WPM / 90% accuracy", prompt: "Prepare a professional update about completed work, current risks, and next actions." },
    speaking: { target: "Confident 90-second response", prompt: "Explain how you collaborate with teammates when requirements change unexpectedly." },
    rounds: [
      { id: "aptitude", title: "Cognitive assessment", format: "Verbal + analytical + numerical", duration: "45 min", detail: "Pattern recognition, critical reasoning, data interpretation, and workplace judgment.", examples: ["Choose the strongest conclusion from a data set.", "Calculate a blended rate for multiple teams."] },
      { id: "coding", title: "Technical assessment", format: "Scenario-based coding", duration: "60 min", detail: "Translate a business scenario into a correct and maintainable solution.", examples: ["Reconcile two customer event streams.", "Find the shortest service dependency path."] },
      { id: "communication", title: "Communication assessment", format: "Typing + spoken response", duration: "10 min", detail: "Communicate risks, decisions, and next steps with confidence." },
      sharedInterviewRound,
    ],
  },
  makeCompanyTrack({
    id: "cognizant", name: "Cognizant", accent: "from-emerald-600 to-teal-500", badge: "GenC-style practice simulation",
    aptitude: "Quantitative, logical, verbal, and analytical reasoning",
    coding: "SQL, programming fundamentals, and implementation problems",
    typing: { target: "30 WPM / 88% accuracy", prompt: "Write a concise incident update with the issue, impact, and next action." },
    speaking: { target: "Clear 90-second response", prompt: "Explain how you would learn a new technology for a client project." },
    timing: { aptitude: { easy: 20, medium: 30, hard: 45 }, coding: { easy: 40, medium: 60, hard: 75 }, typing: 5, speaking: 5 },
    aptitudeTitle: "Cognitive and communication assessment", codingTitle: "Technical assessment", interviewTitle: "Technical and behavioral interview",
  }),
  makeCompanyTrack({
    id: "capgemini", name: "Capgemini", accent: "from-indigo-600 to-violet-500", badge: "Exceller-style practice simulation",
    aptitude: "English, game-based reasoning, quantitative aptitude, and pseudocode",
    coding: "Pseudocode, data structures, and one or two coding problems",
    typing: { target: "32 WPM / 90% accuracy", prompt: "Summarize a delivery risk and recommend a practical mitigation." },
    speaking: { target: "Structured 90-second response", prompt: "Describe a time you adapted quickly when project requirements changed." },
    timing: { aptitude: { easy: 20, medium: 30, hard: 45 }, coding: { easy: 45, medium: 60, hard: 75 }, typing: 5, speaking: 5 },
    aptitudeTitle: "Cognitive assessment", codingTitle: "Coding and pseudocode", interviewTitle: "Technical interview",
  }),
  makeCompanyTrack({
    id: "wipro", name: "Wipro", accent: "from-sky-600 to-blue-700", badge: "Elite NTH-style practice simulation",
    aptitude: "Verbal, logical, quantitative, and essay-style communication",
    coding: "Programming fundamentals and timed algorithmic problem solving",
    typing: { target: "30 WPM / 88% accuracy", prompt: "Draft a professional email explaining a missed milestone and recovery plan." },
    speaking: { target: "Clear 2-minute response", prompt: "Introduce yourself and explain how you contribute in a team project." },
    timing: { aptitude: { easy: 20, medium: 30, hard: 45 }, coding: { easy: 45, medium: 60, hard: 90 }, typing: 6, speaking: 6 },
    aptitudeTitle: "Aptitude and essay assessment", codingTitle: "Programming assessment", interviewTitle: "Project and technical interview",
  }),
  makeCompanyTrack({
    id: "hcltech", name: "HCLTech", accent: "from-orange-500 to-red-600", badge: "Graduate engineer practice simulation",
    aptitude: "Numerical ability, reasoning, English, and technical fundamentals",
    coding: "Debugging, data structures, and practical implementation",
    typing: { target: "30 WPM / 88% accuracy", prompt: "Write a handover note for a technical task another engineer must continue." },
    speaking: { target: "Confident 90-second response", prompt: "Explain how you troubleshoot a defect that you cannot reproduce locally." },
    timing: { aptitude: { easy: 20, medium: 30, hard: 45 }, coding: { easy: 40, medium: 60, hard: 75 }, typing: 5, speaking: 5 },
    aptitudeTitle: "Aptitude and technical screening", codingTitle: "Technical coding round", interviewTitle: "Technical and HR interview",
  }),
  makeCompanyTrack({
    id: "ibm", name: "IBM", accent: "from-slate-600 to-blue-800", badge: "Associate developer practice simulation",
    aptitude: "Logical reasoning, quantitative analysis, and technical problem solving",
    coding: "Algorithms, complexity, and clean implementation with edge cases",
    typing: { target: "35 WPM / 90% accuracy", prompt: "Prepare a structured status report showing progress, blockers, and measurable outcomes." },
    speaking: { target: "STAR-based 2-minute response", prompt: "Tell me about a time you used data to improve a technical decision." },
    timing: { aptitude: { easy: 22, medium: 32, hard: 50 }, coding: { easy: 45, medium: 75, hard: 90 }, typing: 6, speaking: 6 },
    aptitudeTitle: "Analytical assessment", codingTitle: "Technical coding assessment", interviewTitle: "Technical and behavioral interview",
  }),
];

// Hiring drives change by role, campus and year. These are preparation patterns
// based on current company notices and recent candidate reports, not official
// exam guarantees. The timer values are used by the company simulation.
const researchedCompanyProcesses = {
  tcs: [
    { title: "TCS NQT Foundation", detail: "Numerical, verbal and reasoning ability", duration: "75 min", kind: "aptitude" },
    { title: "TCS NQT Advanced", detail: "Advanced quantitative/reasoning and advanced coding", duration: "115 min", kind: "coding" },
    { title: "TCS Technical / Managerial Interview", detail: "Projects, programming fundamentals, role fit and problem solving", duration: "30 min", kind: "interview" },
  ],
  infosys: [
    { title: "Infosys Online Assessment", detail: "Mathematical ability, logical reasoning, verbal ability and pseudocode", duration: "60 min", kind: "aptitude" },
    { title: "Infosys Programming Assessment", detail: "Programming and data-structure problem solving", duration: "90 min", kind: "coding" },
    { title: "Infosys Technical Interview", detail: "Projects, CS fundamentals and programming discussion", duration: "30 min", kind: "interview" },
  ],
  accenture: [
    { title: "Behavioral Assessment", detail: "Work-style and situational judgment", duration: "20 min", kind: "aptitude" },
    { title: "Cognitive Assessment", detail: "Logic, patterns, memory and quantitative reasoning", duration: "20 min", kind: "aptitude" },
    { title: "Technical Assessment", detail: "Pseudocode, networks, cloud and security fundamentals", duration: "45 min", kind: "aptitude" },
    { title: "Coding Assessment", detail: "Timed programming, SQL and practical coding problems", duration: "60 min", kind: "coding" },
    { title: "Communication Assessment", detail: "Reading, listening, sentence construction and speaking", duration: "30 min", kind: "communication" },
    { title: "Technical + HR Interview", detail: "Technical discussion followed by behavioral questions", duration: "30 min", kind: "interview" },
  ],
  cognizant: [
    { title: "Communication Assessment", detail: "English communication screening", duration: "20 min", kind: "communication" },
    { title: "Aptitude Assessment", detail: "Quantitative, logical and verbal reasoning", duration: "45 min", kind: "aptitude" },
    { title: "Technical Assessment", detail: "Programming, SQL and technical fundamentals", duration: "60 min", kind: "coding" },
    { title: "Technical Interview", detail: "GenC, GenC Next or GenC Pro technical discussion", duration: "30 min", kind: "interview" },
  ],
  capgemini: [
    { title: "English Communication Assessment", detail: "Grammar, comprehension and business communication", duration: "20 min", kind: "communication" },
    { title: "Cognitive / Game-Based Assessment", detail: "Logical, attention and problem-solving activities", duration: "20 min", kind: "aptitude" },
    { title: "Technical Assessment", detail: "Pseudocode, data structures, DBMS, cloud and networks", duration: "40 min", kind: "aptitude" },
    { title: "Coding Assessment", detail: "Programming problems and debugging", duration: "45 min", kind: "coding" },
    { title: "Technical + HR Interview", detail: "Programming fundamentals, projects and behavioral fit", duration: "30 min", kind: "interview" },
  ],
  wipro: [
    { title: "Wipro Elite NTH Aptitude", detail: "Verbal, analytical and quantitative ability", duration: "48 min", kind: "aptitude" },
    { title: "Written Communication Test", detail: "Essay or workplace writing assessment", duration: "20 min", kind: "communication" },
    { title: "Wipro Coding Round", detail: "Programming and algorithmic problem solving", duration: "60 min", kind: "coding" },
    { title: "Technical Interview", detail: "Projects, programming and CS fundamentals", duration: "30 min", kind: "interview" },
    { title: "HR / Business Discussion", detail: "Availability, role fit and workplace behavior", duration: "15 min", kind: "interview" },
  ],
  hcltech: [
    { title: "HCLTech Aptitude / HCL CAT", detail: "Quantitative, logical and verbal reasoning", duration: "45 min", kind: "aptitude" },
    { title: "Group Discussion", detail: "Structured communication and collaboration", duration: "20 min", kind: "communication" },
    { title: "Written Coding + Networking Test", detail: "Programming, debugging and networking fundamentals", duration: "60 min", kind: "coding" },
    { title: "Technical Interview", detail: "Programming, DBMS, OS, networks and project discussion", duration: "30 min", kind: "interview" },
    { title: "HR Interview", detail: "Role, location and behavioral fit", duration: "15 min", kind: "interview" },
  ],
  ibm: [
    { title: "IBM Coding Assessment", detail: "Algorithms and practical development coding", duration: "60 min", kind: "coding" },
    { title: "IBM English Assessment", detail: "Reading, listening, sentence correction and communication", duration: "30 min", kind: "communication" },
    { title: "AI-Based Writing Assessment", detail: "Scenario-based workplace writing", duration: "38 min", kind: "communication" },
    { title: "Technical + HR Interview", detail: "Projects, technical fundamentals and behavioral fit", duration: "30 min", kind: "interview" },
  ],
};

companyPlacementTracks.forEach((company) => {
  company.process = researchedCompanyProcesses[company.id] || company.rounds;
});

function makeCompanyTrack({ id, name, accent, badge, aptitude, coding, typing, speaking, timing, aptitudeTitle, codingTitle, interviewTitle }) {
  return {
    id, name, accent, badge, aptitude, coding, typing, speaking, timing,
    rounds: [
      { id: "aptitude", title: aptitudeTitle, format: "Quantitative + logical + verbal", duration: `${timing.aptitude.medium} min`, detail: aptitude, examples: ["Interpret a data set and justify the answer.", "Trace a short algorithm and identify the correct output."] },
      { id: "coding", title: codingTitle, format: "Timed coding assessment", duration: `${timing.coding.medium} min`, detail: coding, examples: ["Implement a solution with clear input/output handling.", "Explain the complexity and test boundary cases."] },
      { id: "communication", title: "Communication assessment", format: "Typing + spoken response", duration: `${timing.typing + timing.speaking} min`, detail: "Communicate clearly in written and spoken workplace scenarios." },
      { ...sharedInterviewRound, title: interviewTitle },
    ],
  };
}

export function getCompanyTrack(id) {
  return companyPlacementTracks.find((company) => company.id === id);
}
