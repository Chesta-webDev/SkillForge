const path = require("path");
require("dotenv").config({
  path: path.resolve(__dirname, "../.env"),
});

const mongoose = require("mongoose");
const DailyQuestion = require("../models/DailyQuestion");

const SKILL = "JavaScript";

const EXPECTED_COUNTS = {
  MCQ: 4,
  CODING: 4,
  DEBUG: 4,
};

const questions = [
  // ==================== MCQ ====================

  {
    sourceQuestionId: "js_final_mcq_001",
    skill: SKILL,
    topic: "Variables",
    subtopic: "Block Scope",
    type: "MCQ",
    evaluator: "MCQ",
    question:
      "Which statement about a let variable declared inside a block is correct?",
    options: [
      "It can be accessed anywhere in the program",
      "It is limited to the block in which it is declared",
      "It cannot be reassigned",
      "It is automatically converted into a constant",
    ],
    correctAnswer: 1,
    difficulty: "EASY",
    cognitiveLevel: "UNDERSTAND",
    estimatedTime: 1,
    explanation:
      "A variable declared with let has block scope and can be reassigned.",
    tags: ["javascript", "let", "scope"],
  },
  {
    sourceQuestionId: "js_final_mcq_002",
    skill: SKILL,
    topic: "Array Methods",
    subtopic: "Filter",
    type: "MCQ",
    evaluator: "MCQ",
    question:
      "What does [3, 6, 9, 12].filter(n => n > 6) return?",
    options: [
      "[3, 6]",
      "[9, 12]",
      "[6, 9, 12]",
      "true",
    ],
    correctAnswer: 1,
    difficulty: "EASY",
    cognitiveLevel: "APPLY",
    estimatedTime: 1,
    explanation:
      "filter creates a new array containing elements that satisfy the condition.",
    tags: ["javascript", "arrays", "filter"],
  },
  {
    sourceQuestionId: "js_final_mcq_003",
    skill: SKILL,
    topic: "Objects",
    subtopic: "Object Destructuring",
    type: "MCQ",
    evaluator: "MCQ",
    question:
      "Given const user = { name: 'Aman', age: 21 }, which statement correctly extracts the name property?",
    options: [
      "const { name } = user;",
      "const name = user[];",
      "const user = name;",
      "const [name] = user;",
    ],
    correctAnswer: 0,
    difficulty: "MEDIUM",
    cognitiveLevel: "APPLY",
    estimatedTime: 2,
    explanation:
      "Object destructuring extracts properties using their property names.",
    tags: ["javascript", "objects", "destructuring"],
  },
  {
    sourceQuestionId: "js_final_mcq_004",
    skill: SKILL,
    topic: "Closures",
    subtopic: "Lexical Environment",
    type: "MCQ",
    evaluator: "MCQ",
    question:
      "Why can an inner function access a variable declared in its outer function even after the outer function has returned?",
    options: [
      "Because JavaScript converts it into a global variable",
      "Because every function shares the same local variables",
      "Because the closure retains access to its lexical environment",
      "Because the browser stores all variables permanently",
    ],
    correctAnswer: 2,
    difficulty: "HARD",
    cognitiveLevel: "ANALYZE",
    estimatedTime: 2,
    explanation:
      "A closure retains access to variables from the lexical environment in which the function was created.",
    tags: ["javascript", "closures", "functions"],
  },

  // ==================== CODING ====================

  {
    sourceQuestionId: "js_final_coding_001",
    skill: SKILL,
    topic: "Loops",
    subtopic: "Sum of Array Elements",
    type: "CODING",
    evaluator: "JUDGE0",
    question:
      "Write a JavaScript program that reads an integer N followed by N integers and prints their sum.",
    starterCode:
      'const fs = require("fs");\nconst input = fs.readFileSync(0, "utf8").trim().split(/\\s+/).map(Number);\n\n// Write your solution here\n',
    supportedLanguages: ["javascript"],
    testCases: [
      { input: "5\n1 2 3 4 5", expectedOutput: "15" },
      { input: "3\n10 20 30", expectedOutput: "60" },
      { input: "4\n-2 5 -1 3", expectedOutput: "5", hidden: true },
    ],
    difficulty: "EASY",
    cognitiveLevel: "APPLY",
    estimatedTime: 5,
    explanation:
      "Read the array values and accumulate their sum using a loop or an array method.",
    tags: ["javascript", "loops", "arrays"],
  },
  {
    sourceQuestionId: "js_final_coding_002",
    skill: SKILL,
    topic: "Strings",
    subtopic: "Word Count",
    type: "CODING",
    evaluator: "JUDGE0",
    question:
      "Write a JavaScript program that reads a line of text and prints the number of words. Words are separated by one or more spaces. An empty line contains zero words.",
    starterCode:
      'const fs = require("fs");\nconst input = fs.readFileSync(0, "utf8").replace(/\\r?\\n$/, "");\n\n// Write your solution here\n',
    supportedLanguages: ["javascript"],
    testCases: [
      { input: "Skill Forge makes proof", expectedOutput: "4" },
      { input: "JavaScript is useful", expectedOutput: "3" },
      { input: "  Learn   JavaScript  ", expectedOutput: "2", hidden: true },
      { input: "", expectedOutput: "0", hidden: true },
    ],
    difficulty: "MEDIUM",
    cognitiveLevel: "APPLY",
    estimatedTime: 6,
    explanation:
      "Trim the text and handle an empty string before splitting it into words.",
    tags: ["javascript", "strings", "split"],
  },
  {
    sourceQuestionId: "js_final_coding_003",
    skill: SKILL,
    topic: "Arrays",
    subtopic: "Second Largest Distinct Element",
    type: "CODING",
    evaluator: "JUDGE0",
    question:
      "Write a JavaScript program that reads N followed by N integers and prints the second largest distinct value. The input is guaranteed to contain at least two distinct values.",
    starterCode:
      'const fs = require("fs");\nconst input = fs.readFileSync(0, "utf8").trim().split(/\\s+/).map(Number);\n\n// Write your solution here\n',
    supportedLanguages: ["javascript"],
    testCases: [
      { input: "5\n10 5 8 10 3", expectedOutput: "8" },
      { input: "4\n-1 -5 -3 -2", expectedOutput: "-2" },
      { input: "6\n7 7 4 4 9 2", expectedOutput: "7", hidden: true },
    ],
    difficulty: "HARD",
    cognitiveLevel: "ANALYZE",
    estimatedTime: 8,
    explanation:
      "Track the largest and second largest distinct values while processing the array.",
    tags: ["javascript", "arrays", "logic"],
  },
  {
    sourceQuestionId: "js_final_coding_004",
    skill: SKILL,
    topic: "Objects",
    subtopic: "Frequency Counting",
    type: "CODING",
    evaluator: "JUDGE0",
    question:
      "Write a JavaScript program that reads a line containing lowercase English letters and prints the frequency of each character in the order in which each character first appears. Print each character and its count on a separate line.",
    starterCode:
      'const fs = require("fs");\nconst input = fs.readFileSync(0, "utf8").trim();\n\n// Write your solution here\n',
    supportedLanguages: ["javascript"],
    testCases: [
      {
        input: "banana",
        expectedOutput: "b 1\na 3\nn 2",
      },
      {
        input: "hello",
        expectedOutput: "h 1\ne 1\nl 2\no 1",
      },
      {
        input: "aaaa",
        expectedOutput: "a 4",
        hidden: true,
      },
    ],
    difficulty: "HARD",
    cognitiveLevel: "CREATE",
    estimatedTime: 8,
    explanation:
      "Use an object or Map to count characters while preserving their first-seen order.",
    tags: ["javascript", "objects", "map", "frequency"],
  },

  // ==================== DEBUG ====================

  {
    sourceQuestionId: "js_final_debug_001",
    skill: SKILL,
    topic: "Loops",
    subtopic: "Loop Boundaries",
    type: "DEBUG",
    evaluator: "JUDGE0",
    question:
      "The program should print the sum of integers from 1 to N, inclusive. It currently produces an incorrect result. Find and fix the bug.",
    starterCode:
      'const fs = require("fs");\nconst n = Number(fs.readFileSync(0, "utf8").trim());\n\nlet sum = 0;\nfor (let i = 0; i < n; i++) {\n  sum += i;\n}\n\nconsole.log(sum);\n',
    supportedLanguages: ["javascript"],
    testCases: [
      { input: "5", expectedOutput: "15" },
      { input: "3", expectedOutput: "6" },
      { input: "1", expectedOutput: "1", hidden: true },
    ],
    difficulty: "EASY",
    cognitiveLevel: "ANALYZE",
    estimatedTime: 4,
    explanation:
      "The loop should start at 1 and include N so that every required integer is added.",
    tags: ["javascript", "debugging", "loops"],
  },
  {
    sourceQuestionId: "js_final_debug_002",
    skill: SKILL,
    topic: "Arrays",
    subtopic: "Negative Values",
    type: "DEBUG",
    evaluator: "JUDGE0",
    question:
      "The program should print the largest number in the input array. It fails when every number is negative. Find and fix the bug.",
    starterCode:
      'const fs = require("fs");\nconst input = fs.readFileSync(0, "utf8").trim().split(/\\s+/).map(Number);\n\nconst n = input[0];\nconst numbers = input.slice(1, n + 1);\nlet maximum = 0;\n\nfor (const number of numbers) {\n  if (number > maximum) {\n    maximum = number;\n  }\n}\n\nconsole.log(maximum);\n',
    supportedLanguages: ["javascript"],
    testCases: [
      { input: "4\n-8 -3 -10 -5", expectedOutput: "-3" },
      { input: "5\n2 9 4 1 7", expectedOutput: "9" },
      { input: "3\n-4 -9 -2", expectedOutput: "-2", hidden: true },
    ],
    difficulty: "MEDIUM",
    cognitiveLevel: "ANALYZE",
    estimatedTime: 5,
    explanation:
      "Initialize the maximum using the first array element rather than zero.",
    tags: ["javascript", "debugging", "arrays"],
  },
  {
    sourceQuestionId: "js_final_debug_003",
    skill: SKILL,
    topic: "Strings",
    subtopic: "Case Normalization",
    type: "DEBUG",
    evaluator: "JUDGE0",
    question:
      "The program should count vowels in a string without considering letter case. It currently misses uppercase vowels. Find and fix the bug.",
    starterCode:
      'const fs = require("fs");\nconst input = fs.readFileSync(0, "utf8").trim();\n\nlet count = 0;\nfor (const ch of input) {\n  if ("aeiou".includes(ch)) {\n    count++;\n  }\n}\n\nconsole.log(count);\n',
    supportedLanguages: ["javascript"],
    testCases: [
      { input: "Education", expectedOutput: "5" },
      { input: "SKY", expectedOutput: "0" },
      { input: "ApPlE", expectedOutput: "2", hidden: true },
    ],
    difficulty: "MEDIUM",
    cognitiveLevel: "ANALYZE",
    estimatedTime: 5,
    explanation:
      "Convert each character to lowercase before checking whether it is a vowel.",
    tags: ["javascript", "debugging", "strings"],
  },
  {
    sourceQuestionId: "js_final_debug_004",
    skill: SKILL,
    topic: "Conditions",
    subtopic: "Remainder Operator",
    type: "DEBUG",
    evaluator: "JUDGE0",
    question:
      "The program should count how many even integers are present in the input array. It currently counts odd integers instead. Find and fix the bug.",
    starterCode:
      'const fs = require("fs");\nconst input = fs.readFileSync(0, "utf8").trim().split(/\\s+/).map(Number);\n\nconst n = input[0];\nconst numbers = input.slice(1, n + 1);\nlet count = 0;\n\nfor (const number of numbers) {\n  if (number % 2 !== 0) {\n    count++;\n  }\n}\n\nconsole.log(count);\n',
    supportedLanguages: ["javascript"],
    testCases: [
      { input: "4\n1 2 3 4", expectedOutput: "2" },
      { input: "3\n2 6 8", expectedOutput: "3" },
      { input: "5\n1 3 5 7 9", expectedOutput: "0", hidden: true },
    ],
    difficulty: "HARD",
    cognitiveLevel: "ANALYZE",
    estimatedTime: 5,
    explanation:
      "An even integer has a remainder of zero when divided by two.",
    tags: ["javascript", "debugging", "conditions"],
  },
];

function validateQuestions() {
  const actualCounts = {
    MCQ: 0,
    CODING: 0,
    DEBUG: 0,
  };

  const ids = new Set();
  const questionKeys = new Set();

  for (const question of questions) {
    if (!Object.prototype.hasOwnProperty.call(actualCounts, question.type)) {
      throw new Error(`Invalid question type: ${question.type}`);
    }

    actualCounts[question.type]++;

    if (!question.sourceQuestionId || ids.has(question.sourceQuestionId)) {
      throw new Error(
        `Missing or duplicate sourceQuestionId: ${question.sourceQuestionId}`
      );
    }

    ids.add(question.sourceQuestionId);

    const questionKey = `${question.skill}|${question.topic}|${question.question}`;

    if (questionKeys.has(questionKey)) {
      throw new Error(`Duplicate question in seed data: ${question.question}`);
    }

    questionKeys.add(questionKey);

    if (!question.question || !question.topic || !question.subtopic) {
      throw new Error(`Missing question details: ${question.sourceQuestionId}`);
    }

    if (question.type === "MCQ") {
      if (
        question.evaluator !== "MCQ" ||
        !Array.isArray(question.options) ||
        question.options.length < 2 ||
        !Number.isInteger(question.correctAnswer) ||
        question.correctAnswer < 0 ||
        question.correctAnswer >= question.options.length
      ) {
        throw new Error(`Invalid MCQ: ${question.sourceQuestionId}`);
      }
    }

    if (question.type === "CODING" || question.type === "DEBUG") {
      if (
        question.evaluator !== "JUDGE0" ||
        !question.starterCode ||
        !question.supportedLanguages.includes("javascript") ||
        !Array.isArray(question.testCases) ||
        question.testCases.length === 0
      ) {
        throw new Error(`Invalid code question: ${question.sourceQuestionId}`);
      }

      for (const testCase of question.testCases) {
        if (
          typeof testCase.input !== "string" ||
          typeof testCase.expectedOutput !== "string"
        ) {
          throw new Error(
            `Invalid test case in: ${question.sourceQuestionId}`
          );
        }
      }
    }
  }

  for (const type of Object.keys(EXPECTED_COUNTS)) {
    if (actualCounts[type] !== EXPECTED_COUNTS[type]) {
      throw new Error(
        `${type} count mismatch. Expected ${EXPECTED_COUNTS[type]}, found ${actualCounts[type]}`
      );
    }
  }

  if (questions.length !== 12) {
    throw new Error(`Expected exactly 12 questions, found ${questions.length}`);
  }

  console.log("In-memory validation passed:", actualCounts);
}

async function seedJavaScriptFinalQuestions() {
  try {
    validateQuestions();

    await mongoose.connect(
      process.env.MONGO_URI ||
        "mongodb://127.0.0.1:27017/Skill_Forge"
    );

    console.log("MongoDB connected.");

    let inserted = 0;
    let skipped = 0;

    for (const question of questions) {
      const result = await DailyQuestion.updateOne(
        {
          skill: question.skill,
          topic: question.topic,
          question: question.question,
        },
        {
          $setOnInsert: {
            ...question,
            source: "MANUAL",
            status: "PUBLISHED",
            points: 1,
          },
        },
        {
          upsert: true,
          runValidators: true,
        }
      );

      if (result.upsertedCount === 1) {
        inserted++;
        console.log("INSERTED:", question.sourceQuestionId);
      } else {
        skipped++;
        console.log("ALREADY EXISTS:", question.sourceQuestionId);
      }
    }

    console.log("\n========== JAVASCRIPT FINAL SEED SUMMARY ==========");
    console.log("Inserted:", inserted);
    console.log("Skipped:", skipped);
    console.log("Total processed:", questions.length);
    console.log("Question distribution:", EXPECTED_COUNTS);
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

if (process.argv.includes("--validate-only")) {
  validateQuestions();
} else {
  seedJavaScriptFinalQuestions();
}