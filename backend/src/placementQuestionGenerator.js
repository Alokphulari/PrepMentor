const templates = [
  ["If 7x + 11 = 60, what is x?", ["5", "6", "7", "8"], "6"],
  ["A train travels 180 km in 3 hours. What is its average speed?", ["45 km/h", "60 km/h", "75 km/h", "90 km/h"], "60 km/h"],
  ["What is 15% of 700?", ["95", "105", "115", "125"], "105"],
  ["Find the next number: 2, 6, 12, 20, ?", ["24", "28", "30", "32"], "30"],
  ["If the ratio of boys to girls is 3:2 and there are 25 students, how many are boys?", ["10", "12", "15", "18"], "15"],
  ["A product costs 800 and is sold at a 10% profit. What is the selling price?", ["810", "860", "880", "900"], "880"],
  ["What is the simple interest on 5000 at 8% per year for 2 years?", ["400", "600", "800", "1000"], "800"],
  ["If 4 workers finish a task in 12 days, how many days will 6 workers take at the same rate?", ["6", "8", "9", "10"], "8"],
  ["A number is increased by 20% and becomes 240. What was the original number?", ["180", "200", "220", " น"], "200"],
  ["What is the average of 12, 18, 24 and 30?", ["18", "20", "21", "24"], "21"],
];

export function generatePlacementAptitudeQuestions({ difficulty = "medium", count = 30, seed = "placement" } = {}) {
  const questions = [];
  for (let index = 0; index < count; index += 1) {
    const template = templates[index % templates.length];
    questions.push({
      id: `${seed}-${difficulty}-${index + 1}`,
      question: template[0],
      options: [...template[1]],
      answer: template[2],
      category: "quantitative",
      difficulty,
    });
  }
  return questions;
}
