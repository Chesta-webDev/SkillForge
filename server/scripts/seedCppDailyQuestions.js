require("dotenv").config({
  path: require("path").resolve(__dirname, "../.env"),
});

const mongoose = require("mongoose");
const DailyQuestion = require("../models/DailyQuestion");

const questions = [
  {
    sourceQuestionId: "cpp_daily_coding_001",
    skill: "C++",
    topic: "C++ Fundamentals",
    subtopic: "Input and Output",
    type: "CODING",
    evaluator: "JUDGE0",
    question:
      "Write a C++ program that reads two integers and prints their sum.",
    starterCode: `#include <iostream>
using namespace std;

int main() {
    int a, b;
    cin >> a >> b;

    // TODO: Print the sum of a and b

    return 0;
}`,
    supportedLanguages: ["cpp"],
    testCases: [
      { input: "3 4", expectedOutput: "7" },
      { input: "-5 8", expectedOutput: "3", hidden: true },
      { input: "0 0", expectedOutput: "0", hidden: true },
    ],
    difficulty: "EASY",
    cognitiveLevel: "APPLY",
    estimatedTime: 5,
    explanation: "Read two integers using cin and print their sum using cout.",
    tags: ["cpp", "input-output", "arithmetic"],
  },
  {
    sourceQuestionId: "cpp_daily_coding_002",
    skill: "C++",
    topic: "Arrays and Strings",
    subtopic: "Arrays",
    type: "CODING",
    evaluator: "JUDGE0",
    question:
      "Write a C++ program that reads an integer n followed by n integers and prints the maximum element.",
    starterCode: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;

    vector<int> arr(n);

    for (int i = 0; i < n; i++) {
        cin >> arr[i];
    }

    // TODO: Find and print the maximum element

    return 0;
}`,
    supportedLanguages: ["cpp"],
    testCases: [
      { input: "5\n2 9 4 7 1", expectedOutput: "9" },
      { input: "4\n-8 -3 -10 -5", expectedOutput: "-3", hidden: true },
      { input: "1\n42", expectedOutput: "42", hidden: true },
    ],
    difficulty: "MEDIUM",
    cognitiveLevel: "APPLY",
    estimatedTime: 7,
    explanation: "Traverse the array and maintain the maximum value found so far.",
    tags: ["cpp", "arrays", "loops"],
  },
  {
    sourceQuestionId: "cpp_daily_debug_001",
    skill: "C++",
    topic: "Functions",
    subtopic: "Debugging Arithmetic Logic",
    type: "DEBUG",
    evaluator: "JUDGE0",
    question:
      "The following program should multiply two integers, but it currently produces the wrong result. Debug the program so that it prints the product.",
    starterCode: `#include <iostream>
using namespace std;

int main() {
    int a, b;
    cin >> a >> b;

    cout << a + b;

    return 0;
}`,
    supportedLanguages: ["cpp"],
    testCases: [
      { input: "3 4", expectedOutput: "12" },
      { input: "5 6", expectedOutput: "30", hidden: true },
      { input: "-2 4", expectedOutput: "-8", hidden: true },
    ],
    difficulty: "EASY",
    cognitiveLevel: "ANALYZE",
    estimatedTime: 5,
    explanation: "The program uses addition instead of multiplication. Replace the incorrect operator with the multiplication operator.",
    tags: ["cpp", "debugging", "operators"],
  },
  {
    sourceQuestionId: "cpp_daily_coding_003",
    skill: "C++",
    topic: "Arrays and Strings",
    subtopic: "String Processing",
    type: "CODING",
    evaluator: "JUDGE0",
    question:
      "Write a C++ program that reads a word and prints the number of vowels (a, e, i, o, u) in it. Count both uppercase and lowercase vowels.",
    starterCode: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string word;
    cin >> word;

    int count = 0;

    // TODO: Count vowels

    cout << count;
    return 0;
}`,
    supportedLanguages: ["cpp"],
    testCases: [
      { input: "education", expectedOutput: "5" },
      { input: "SKILLFORGE", expectedOutput: "3", hidden: true },
      { input: "rhythm", expectedOutput: "0", hidden: true },
    ],
    difficulty: "MEDIUM",
    cognitiveLevel: "APPLY",
    estimatedTime: 7,
    explanation: "Traverse the word and count characters that match the five vowels, ignoring case.",
    tags: ["cpp", "strings", "loops"],
  },
  {
    sourceQuestionId: "cpp_daily_coding_004",
    skill: "C++",
    topic: "Arrays and Strings",
    subtopic: "Array Traversal",
    type: "CODING",
    evaluator: "JUDGE0",
    question: "Read n integers and print the sum of all positive elements.",
    starterCode: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;

    int sum = 0;
    for (int i = 0; i < n; i++) {
        int x;
        cin >> x;
        // TODO: Add positive values
    }

    cout << sum;
    return 0;
}`,
    supportedLanguages: ["cpp"],
    testCases: [
      { input: "5\n1 -2 3 0 4", expectedOutput: "8" },
      { input: "4\n-1 -5 0 2", expectedOutput: "2", hidden: true },
      { input: "3\n-2 -3 -4", expectedOutput: "0", hidden: true },
    ],
    difficulty: "MEDIUM",
    cognitiveLevel: "APPLY",
    estimatedTime: 7,
    explanation: "Traverse the input values and add only values greater than zero.",
    tags: ["cpp", "arrays", "loops"],
  },
  {
    sourceQuestionId: "cpp_daily_coding_005",
    skill: "C++",
    topic: "Functions",
    subtopic: "Number Logic",
    type: "CODING",
    evaluator: "JUDGE0",
    question: "Write a C++ program to check whether a number is prime. Print YES if prime, otherwise NO.",
    starterCode: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    // TODO: Check whether n is prime

    return 0;
}`,
    supportedLanguages: ["cpp"],
    testCases: [
      { input: "7", expectedOutput: "YES" },
      { input: "12", expectedOutput: "NO", hidden: true },
      { input: "1", expectedOutput: "NO", hidden: true },
    ],
    difficulty: "MEDIUM",
    cognitiveLevel: "APPLY",
    estimatedTime: 8,
    explanation: "A prime number is greater than 1 and has exactly two positive divisors.",
    tags: ["cpp", "functions", "number-theory"],
  },
  {
    sourceQuestionId: "cpp_daily_coding_006",
    skill: "C++",
    topic: "Arrays and Strings",
    subtopic: "Array Searching",
    type: "CODING",
    evaluator: "JUDGE0",
    question: "Read n integers and a target value. Print the zero-based index of its first occurrence, or -1 if it is not found.",
    starterCode: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n, target;
    cin >> n;

    vector<int> arr(n);
    for (int i = 0; i < n; i++) cin >> arr[i];

    cin >> target;

    // TODO: Find the first occurrence

    return 0;
}`,
    supportedLanguages: ["cpp"],
    testCases: [
      { input: "5\n4 8 2 8 9\n8", expectedOutput: "1" },
      { input: "4\n1 3 5 7\n6", expectedOutput: "-1", hidden: true },
      { input: "3\n9 9 9\n9", expectedOutput: "0", hidden: true },
    ],
    difficulty: "MEDIUM",
    cognitiveLevel: "APPLY",
    estimatedTime: 7,
    explanation: "Traverse the array from left to right and stop at the first matching index.",
    tags: ["cpp", "arrays", "searching"],
  },

];

async function seedCppDailyQuestions() {
  try {
    const mongoURI =
      process.env.MONGO_URI ||
      "mongodb://127.0.0.1:27017/Skill_Forge";

    await mongoose.connect(mongoURI);
    console.log("MongoDB connected");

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

    console.log("\n========== SEED SUMMARY ==========");
    console.log("Inserted:", inserted);
    console.log("Skipped:", skipped);
    console.log("Total processed:", questions.length);
  } catch (error) {
    console.error("Seeding failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

seedCppDailyQuestions();
