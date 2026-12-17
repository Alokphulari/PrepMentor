const optionSet = (answer, distractors) => {
  const values = [...new Set([String(answer), ...distractors.map(String).filter((item) => item !== String(answer))])];
  let step = 1;
  while (values.length < 4) {
    const candidate = Number.isFinite(Number(answer)) ? String(Number(answer) + step) : `Alternative ${step}`;
    if (!values.includes(candidate)) values.push(candidate);
    step += 1;
  }
  return values.slice(0, 4);
};

const question = (id, text, answer, distractors, topic, difficulty) => ({
  id,
  question: text,
  options: optionSet(answer, distractors),
  answer: String(answer),
  topic,
  difficulty,
});

const quantitative = (difficulty, count, offset) => Array.from({ length: count }, (_, index) => {
  const n = offset + index;
  const id = `placement-quantitative-${difficulty}-${String(index + 1).padStart(3, "0")}`;
  if (n % 5 === 0) {
    const base = (4 + (n % 17)) * 100;
    const percent = 10 + (n % 9) * 5;
    const answer = (base * percent) / 100;
    return question(id, `Case ${n + 1}: A company's quarterly cost is ${base}. It increases by ${percent}%. What is the new cost?`, answer, [answer + 100, answer - 100, base + percent], "Percentages", difficulty);
  }
  if (n % 5 === 1) {
    const a = 3 + (n % 8);
    const b = 4 + ((n * 3) % 7);
    const multiplier = 5 + (n % 12);
    const answer = b * multiplier;
    return question(id, `Case ${n + 1}: The ratio of analysts to engineers is ${a}:${b}. If there are ${a * multiplier} analysts, how many engineers are there?`, answer, [a * multiplier, answer + b, answer - a], "Ratios", difficulty);
  }
  if (n % 5 === 2) {
    const workers = 4 + (n % 7);
    const days = 8 + ((n * 3) % 10);
    const answer = workers * days;
    return question(id, `Case ${n + 1}: ${workers} workers complete a project in ${days} days. How many worker-days does the project require?`, answer, [answer + workers, answer - days, workers + days], "Time and Work", difficulty);
  }
  if (n % 5 === 3) {
    const principal = (8 + (n % 15)) * 1000;
    const rate = 6 + (n % 5);
    const years = 2 + (n % 4);
    const answer = (principal * rate * years) / 100;
    return question(id, `Case ${n + 1}: What simple interest is earned on ${principal} at ${rate}% per annum for ${years} years?`, answer, [answer + principal / 10, answer - principal / 20, principal + answer], "Interest", difficulty);
  }
  const coefficient = 3 + (n % 8);
  const value = 5 + (n % 14);
  const constant = 7 + (n % 11);
  const total = coefficient * value + constant;
  return question(id, `Case ${n + 1}: If ${coefficient}x + ${constant} = ${total}, what is the value of x?`, value, [value + 1, value - 1, value + coefficient], "Algebra", difficulty);
});

const logical = (difficulty, count, offset) => Array.from({ length: count }, (_, index) => {
  const n = offset + index;
  const id = `placement-logical-${difficulty}-${String(index + 1).padStart(3, "0")}`;
  if (n % 4 === 0) {
    const start = 7 + (n % 19);
    const step = 4 + (n % 9);
    const answer = start + step * 4;
    return question(id, `Case ${n + 1}: Find the next term: ${start}, ${start + step}, ${start + step * 2}, ${start + step * 3}, ?`, answer, [answer + step, answer - step, answer + 2], "Number Series", difficulty);
  }
  if (n % 4 === 1) {
    const turns = 5 + (n % 12);
    const directions = ["North", "East", "South", "West"];
    const answer = directions[turns % 4];
    return question(id, `Case ${n + 1}: A person faces North and makes ${turns} successive right turns. Which direction are they facing now?`, answer, directions.filter((item) => item !== answer), "Directions", difficulty);
  }
  if (n % 4 === 2) {
    const left = 4 + (n % 12);
    const right = 7 + (n % 11);
    const answer = left + right - 1;
    return question(id, `Case ${n + 1}: In a row, Priya is ${left}th from the left and ${right}th from the right. How many people are in the row?`, answer, [answer - 1, answer + 1, left + right], "Ordering", difficulty);
  }
  const first = 2 + (n % 9);
  const second = 3 + ((n * 2) % 8);
  const answer = first * second;
  return question(id, `Case ${n + 1}: If A=1, B=2, ..., what is the product of the values of the ${first}th and ${second}th letters of the alphabet?`, answer, [answer + first, answer - second, first + second], "Coding-Decoding", difficulty);
});

const wordPairs = [
  ["abundant", "scarce", "Antonym"], ["accurate", "precise", "Synonym"], ["brief", "concise", "Synonym"], ["cautious", "reckless", "Antonym"],
  ["diminish", "reduce", "Synonym"], ["expand", "contract", "Antonym"], ["feasible", "practical", "Synonym"], ["hostile", "friendly", "Antonym"],
  ["impartial", "neutral", "Synonym"], ["inferior", "superior", "Antonym"], ["mandatory", "optional", "Antonym"], ["obsolete", "outdated", "Synonym"],
  ["persistent", "determined", "Synonym"], ["transparent", "opaque", "Antonym"], ["vital", "essential", "Synonym"], ["volatile", "stable", "Antonym"],
  ["adequate", "sufficient", "Synonym"], ["ambiguous", "clear", "Antonym"], ["conventional", "traditional", "Synonym"], ["deliberate", "accidental", "Antonym"],
  ["eloquent", "expressive", "Synonym"], ["fragile", "durable", "Antonym"], ["genuine", "authentic", "Synonym"], ["hypothetical", "actual", "Antonym"],
];

const verbal = (difficulty, count, offset) => Array.from({ length: count }, (_, index) => {
  const n = offset + index;
  const id = `placement-verbal-${difficulty}-${String(index + 1).padStart(3, "0")}`;
  const [word, answer, kind] = wordPairs[n % wordPairs.length];
  const distractors = wordPairs.filter((item) => item[1] !== answer).slice((n * 3) % 10, (n * 3) % 10 + 3).map((item) => item[1]);
  return question(id, `Case ${n + 1}: Choose the ${kind.toLowerCase()} of “${word}” in a professional communication context.`, answer, distractors, kind, difficulty);
});

const buildLevel = (difficulty, offset) => [
  ...quantitative(difficulty, 240, offset),
  ...logical(difficulty, 180, offset + 240),
  ...verbal(difficulty, 180, offset + 420),
];

export const placementAptitudeQuestions = {
  medium: buildLevel("medium", 0),
  hard: buildLevel("hard", 250),
};

export const PLACEMENT_APTITUDE_BANK_SIZE = Object.values(placementAptitudeQuestions).flat().length;
