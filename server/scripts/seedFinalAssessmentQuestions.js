require("dotenv").config({
  path: require("path").resolve(__dirname, "../.env"),
});

const mongoose = require("mongoose");
const DailyQuestion = require("../models/DailyQuestion");

const questions = [
  // ==================== 3 MCQ QUESTIONS ====================
  {
    sourceQuestionId: "cpp_final_mcq_001",
    skill: "C++",
    topic: "Constructors",
    subtopic: "Default Constructor",
    type: "MCQ",
    evaluator: "MCQ",
    question: "Which statement about a default constructor in C++ is correct?",
    options: [
      "It must always accept at least one argument",
      "It can be called without passing arguments",
      "It must return an integer",
      "It can only be used with abstract classes"
    ],
    correctAnswer: 1,
    difficulty: "MEDIUM",
    cognitiveLevel: "UNDERSTAND",
    estimatedTime: 2,
    explanation: "A default constructor can be called without arguments. It may be compiler-generated or explicitly defined without parameters.",
    tags: ["cpp", "constructors", "oop"]
  },
  {
    sourceQuestionId: "cpp_final_mcq_002",
    skill: "C++",
    topic: "Constants",
    subtopic: "Const Keyword",
    type: "MCQ",
    evaluator: "MCQ",
    question: "What happens when a program attempts to modify a variable declared with the const keyword?",
    options: [
      "The variable automatically changes its type",
      "The compiler reports an error",
      "The variable becomes global",
      "The value is changed only inside loops"
    ],
    correctAnswer: 1,
    difficulty: "EASY",
    cognitiveLevel: "UNDERSTAND",
    estimatedTime: 2,
    explanation: "A const variable cannot be modified after initialization through normal assignment.",
    tags: ["cpp", "constants", "keywords"]
  },
  {
    sourceQuestionId: "cpp_final_mcq_003",
    skill: "C++",
    topic: "STL",
    subtopic: "Vector",
    type: "MCQ",
    evaluator: "MCQ",
    question: "Which STL container provides dynamic array functionality in C++?",
    options: [
      "stack",
      "queue",
      "vector",
      "map"
    ],
    correctAnswer: 2,
    difficulty: "MEDIUM",
    cognitiveLevel: "UNDERSTAND",
    estimatedTime: 2,
    explanation: "std::vector is a sequence container that can dynamically resize as elements are added or removed.",
    tags: ["cpp", "stl", "vector"]
  },

  // ==================== 3 CODING QUESTIONS ====================
  {
    sourceQuestionId: "cpp_final_coding_001",
    skill: "C++",
    topic: "Conditional Statements",
    subtopic: "Even and Odd",
    type: "CODING",
    evaluator: "JUDGE0",
    question: "Write a C++ program that reads an integer and prints Even if it is divisible by 2, otherwise prints Odd.",
    starterCode: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    // TODO: Check whether n is even or odd

    return 0;
}`,
    supportedLanguages: ["cpp"],
    testCases: [
      { input: "8", expectedOutput: "Even", hidden: false, points: 1 },
      { input: "7", expectedOutput: "Odd", hidden: true, points: 1 },
      { input: "0", expectedOutput: "Even", hidden: true, points: 1 }
    ],
    difficulty: "EASY",
    cognitiveLevel: "APPLY",
    estimatedTime: 5,
    explanation: "Use the modulus operator to check whether the remainder after division by 2 is zero.",
    tags: ["cpp", "conditional-statements", "operators"]
  },
  {
    sourceQuestionId: "cpp_final_coding_002",
    skill: "C++",
    topic: "Loops",
    subtopic: "Factorial",
    type: "CODING",
    evaluator: "JUDGE0",
    question: "Write a C++ program that reads a non-negative integer n and prints its factorial.",
    starterCode: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    long long factorial = 1;

    // TODO: Calculate the factorial

    cout << factorial;
    return 0;
}`,
    supportedLanguages: ["cpp"],
    testCases: [
      { input: "5", expectedOutput: "120", hidden: false, points: 1 },
      { input: "0", expectedOutput: "1", hidden: true, points: 1 },
      { input: "6", expectedOutput: "720", hidden: true, points: 1 }
    ],
    difficulty: "MEDIUM",
    cognitiveLevel: "APPLY",
    estimatedTime: 7,
    explanation: "Factorial is the product of all positive integers from 1 to n. The factorial of zero is 1.",
    tags: ["cpp", "loops", "factorial"]
  },
  {
    sourceQuestionId: "cpp_final_coding_003",
    skill: "C++",
    topic: "Conditional Statements",
    subtopic: "Largest of Three",
    type: "CODING",
    evaluator: "JUDGE0",
    question: "Write a C++ program that reads three integers and prints the largest among them.",
    starterCode: `#include <iostream>
using namespace std;

int main() {
    int a, b, c;
    cin >> a >> b >> c;

    // TODO: Find and print the largest number

    return 0;
}`,
    supportedLanguages: ["cpp"],
    testCases: [
      { input: "10 25 15", expectedOutput: "25", hidden: false, points: 1 },
      { input: "-5 -2 -9", expectedOutput: "-2", hidden: true, points: 1 },
      { input: "7 7 3", expectedOutput: "7", hidden: true, points: 1 }
    ],
    difficulty: "MEDIUM",
    cognitiveLevel: "APPLY",
    estimatedTime: 6,
    explanation: "Compare all three numbers using conditional statements and print the maximum value.",
    tags: ["cpp", "conditions", "comparison"]
  },

  // ==================== 3 DEBUG QUESTIONS ====================
  {
    sourceQuestionId: "cpp_final_debug_001",
    skill: "C++",
    topic: "Loops",
    subtopic: "Accumulation",
    type: "DEBUG",
    evaluator: "JUDGE0",
    question: "The following program should calculate the sum of integers from 1 to n, but it prints an incorrect result. Debug the program.",
    starterCode: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    int sum = 0;

    for (int i = 1; i <= n; i++) {
        sum = i;
    }

    cout << sum;
    return 0;
}`,
    supportedLanguages: ["cpp"],
    testCases: [
      { input: "5", expectedOutput: "15", hidden: false, points: 1 },
      { input: "3", expectedOutput: "6", hidden: true, points: 1 },
      { input: "1", expectedOutput: "1", hidden: true, points: 1 }
    ],
    difficulty: "MEDIUM",
    cognitiveLevel: "ANALYZE",
    estimatedTime: 6,
    explanation: "The loop overwrites sum on each iteration. It should accumulate values by adding i to sum.",
    tags: ["cpp", "debugging", "loops"]
  },
  {
    sourceQuestionId: "cpp_final_debug_002",
    skill: "C++",
    topic: "Conditional Statements",
    subtopic: "Positive Negative Zero",
    type: "DEBUG",
    evaluator: "JUDGE0",
    question: "The following program should identify whether an integer is positive, negative, or zero. Debug the incorrect condition so that it produces the correct classification.",
    starterCode: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    if (n > 0) {
        cout << "Positive";
    } else if (n > 0) {
        cout << "Negative";
    } else {
        cout << "Zero";
    }

    return 0;
}`,
    supportedLanguages: ["cpp"],
    testCases: [
      { input: "5", expectedOutput: "Positive", hidden: false, points: 1 },
      { input: "-4", expectedOutput: "Negative", hidden: true, points: 1 },
      { input: "0", expectedOutput: "Zero", hidden: true, points: 1 }
    ],
    difficulty: "MEDIUM",
    cognitiveLevel: "ANALYZE",
    estimatedTime: 5,
    explanation: "The second condition incorrectly checks n > 0 again. It should check whether n is less than zero.",
    tags: ["cpp", "debugging", "conditions"]
  },
  {
    sourceQuestionId: "cpp_final_debug_003",
    skill: "C++",
    topic: "Arrays",
    subtopic: "Counting Elements",
    type: "DEBUG",
    evaluator: "JUDGE0",
    question: "The following program should count how many even numbers are present in an array. Debug the program so that it prints the correct count.",
    starterCode: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    int count = 0;

    for (int i = 0; i < n; i++) {
        int value;
        cin >> value;

        if (value % 2 == 0) {
            count = 1;
        }
    }

    cout << count;
    return 0;
}`,
    supportedLanguages: ["cpp"],
    testCases: [
      { input: "5\n2 3 4 5 6", expectedOutput: "3", hidden: false, points: 1 },
      { input: "4\n1 3 5 7", expectedOutput: "0", hidden: true, points: 1 },
      { input: "3\n2 4 8", expectedOutput: "3", hidden: true, points: 1 }
    ],
    difficulty: "MEDIUM",
    cognitiveLevel: "ANALYZE",
    estimatedTime: 6,
    explanation: "The program resets count to 1 for every even number. It should increment count for each even number.",
    tags: ["cpp", "debugging", "arrays", "loops"]
  }
];

async function seedFinalAssessmentQuestions() {
  try {
    const mongoURI =
      process.env.MONGO_URI ||
      "mongodb://127.0.0.1:27017/Skill_Forge";

    await mongoose.connect(mongoURI);
    console.log("MongoDB connected");

    const expectedCounts = {
      MCQ: 3,
      CODING: 3,
      DEBUG: 3
    };

    const actualCounts = questions.reduce((counts, question) => {
      counts[question.type] = (counts[question.type] || 0) + 1;
      return counts;
    }, {});

    for (const type of Object.keys(expectedCounts)) {
      if (actualCounts[type] !== expectedCounts[type]) {
        throw new Error(`Invalid ${type} question count`);
      }
    }

    if (questions.length !== 9) {
      throw new Error("Expected exactly 9 questions");
    }

    let inserted = 0;
    let skipped = 0;

    for (const question of questions) {
      const result = await DailyQuestion.updateOne(
        {
          skill: question.skill,
          topic: question.topic,
          question: question.question
        },
        {
          $setOnInsert: {
            ...question,
            source: "MANUAL",
            status: "PUBLISHED",
            points: 1
          }
        },
        {
          upsert: true,
          runValidators: true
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

    console.log("\n========== FINAL ASSESSMENT SEED SUMMARY ==========");
    console.log("Inserted:", inserted);
    console.log("Skipped:", skipped);
    console.log("Total processed:", questions.length);
    console.log("Question distribution:", actualCounts);
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedFinalAssessmentQuestions();
