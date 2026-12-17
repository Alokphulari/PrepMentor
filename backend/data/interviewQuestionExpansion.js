const categoryTopics = {
  Frontend: ["component boundaries", "state ownership", "render performance", "accessibility", "forms", "routing", "caching", "error recovery", "bundle delivery", "observability"],
  JavaScript: ["event loop behavior", "closures", "promises", "prototype chains", "memory leaks", "modules", "iterators", "immutability", "concurrency", "runtime errors"],
  React: ["render scheduling", "hooks", "context", "server state", "forms", "suspense", "hydration", "memoization", "testing", "error boundaries"],
  HTML: ["semantic structure", "forms", "focus management", "document metadata", "media", "tables", "security attributes", "progressive enhancement", "validation", "screen readers"],
  CSS: ["layout systems", "responsive design", "stacking contexts", "animation", "theming", "containment", "specificity", "critical rendering", "print styles", "component isolation"],
  MERN: ["full-stack boundaries", "API contracts", "authentication", "data ownership", "deployment", "validation", "caching", "observability", "failure recovery", "scaling"],
  "Node.js": ["event-loop saturation", "streams", "worker threads", "process health", "configuration", "logging", "graceful shutdown", "backpressure", "security", "dependency failures"],
  Express: ["middleware ordering", "request validation", "error handling", "rate limiting", "authentication", "file uploads", "API versioning", "timeouts", "logging", "testing"],
  MongoDB: ["compound indexes", "aggregation", "schema design", "transactions", "replication", "sharding", "document growth", "query plans", "consistency", "backup recovery"],
  DBMS: ["transactions", "isolation", "index design", "query planning", "deadlocks", "normalization", "replication", "locking", "partitioning", "recovery"],
  OOP: ["composition", "polymorphism", "encapsulation", "dependency inversion", "immutability", "inheritance", "object lifecycles", "interfaces", "testability", "domain modeling"],
  "Operating Systems": ["process scheduling", "virtual memory", "file systems", "deadlocks", "system calls", "threads", "synchronization", "I/O", "resource isolation", "fault handling"],
  "Computer Networks": ["HTTP behavior", "TCP reliability", "DNS", "TLS", "load balancing", "connection pooling", "retries", "network partitioning", "caching", "websockets"],
  HR: ["ownership", "conflict resolution", "feedback", "prioritization", "ambiguity", "failure", "leadership", "communication", "learning", "ethical judgment"],
  Behavioral: ["team collaboration", "stakeholder alignment", "difficult feedback", "changing requirements", "mentoring", "trade-offs", "delivery pressure", "remote work", "initiative", "measuring impact"],
  Project: ["architecture decisions", "technical trade-offs", "delivery risks", "testing strategy", "production incidents", "user impact", "team responsibilities", "iteration", "security", "future improvements"],
  "Problem Solving": ["algorithm choice", "complexity analysis", "edge cases", "invariants", "debugging", "test design", "optimization", "constraints", "data modeling", "failure analysis"],
};

const actions = [
  "design a robust approach",
  "compare two viable approaches",
  "debug the most likely failure",
  "explain the trade-offs before implementing it",
  "prioritize the first three steps",
  "validate the solution in production",
];

const constraints = [
  "the traffic or data volume has doubled",
  "latency must remain predictable",
  "a partial dependency outage is possible",
  "the team has limited delivery time",
  "incorrect results are more costly than slow results",
  "the design must remain easy to test and operate",
];

const roleByCategory = {
  Frontend: "Frontend Developer", JavaScript: "Frontend Developer", React: "Frontend Developer", HTML: "Frontend Developer", CSS: "Frontend Developer",
  MERN: "Full Stack Developer", "Node.js": "Backend Developer", Express: "Backend Developer", MongoDB: "Backend Developer", DBMS: "Backend Developer",
  OOP: "Software Engineer", "Operating Systems": "Software Engineer", "Computer Networks": "Software Engineer", HR: "Software Engineer", Behavioral: "Software Engineer", Project: "Software Engineer", "Problem Solving": "Software Engineer",
};

export function createExpandedInterviewQuestions() {
  const questions = [];
  for (const [category, topics] of Object.entries(categoryTopics)) {
    topics.forEach((topic, topicIndex) => actions.forEach((action, actionIndex) => {
      const constraint = constraints[(topicIndex + actionIndex) % constraints.length];
      const difficulty = (topicIndex + actionIndex) % 3 === 0 ? "medium" : "hard";
      const id = `expanded-${category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${topicIndex + 1}-${actionIndex + 1}`;
      const question = `In a placement-level ${category} scenario focused on ${topic}, how would you ${action} when ${constraint}? Explain your reasoning, one risk, and how you would verify the result.`;
      questions.push({
        id,
        role: roleByCategory[category] || "Software Engineer",
        category,
        difficulty,
        question,
        keywords: [topic, category, "trade-offs", "verify"],
        followUps: [`What evidence would change your decision about ${topic}, and what would you measure next?`],
      });
    }));
  }
  return questions;
}
