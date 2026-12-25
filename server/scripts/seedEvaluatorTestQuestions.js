
// require("dotenv").config({
//   path: require("path").resolve(__dirname, "../.env"),
// });

// const mongoose = require("mongoose");
// const DailyQuestion = require("../models/DailyQuestion");

// const questions = [
//   // MCQ 1
//   {
//     skill: "JavaScript",
//     topic: "Evaluator Integration Test",
//     subtopic: "JavaScript Basics",
//     type: "MCQ",
//     evaluator: "MCQ",
//     question: "What is the output of typeof null in JavaScript?",
//     options: ["null", "object", "undefined", "number"],
//     correctAnswer: 1,
//     explanation: "JavaScript returns object for typeof null.",
//     difficulty: "EASY",
//     points: 1,
//     status: "PUBLISHED",
//     source: "MANUAL",
//   },

//   // MCQ 2
//   {
//     skill: "JavaScript",
//     topic: "Evaluator Integration Test",
//     subtopic: "Array Methods",
//     type: "MCQ",
//     evaluator: "MCQ",
//     question: "Which array method creates a new array by transforming every element?",
//     options: ["forEach()", "map()", "push()", "pop()"],
//     correctAnswer: 1,
//     explanation: "map() returns a new array containing transformed elements.",
//     difficulty: "EASY",
//     points: 1,
//     status: "PUBLISHED",
//     source: "MANUAL",
//   },

//   // CODING 1
//   {
//     skill: "JavaScript",
//     topic: "Evaluator Integration Test",
//     subtopic: "Input Output",
//     type: "CODING",
//     evaluator: "JUDGE0",
//     question: "Write a JavaScript program that reads two integers and prints their sum.",
//     starterCode: `const fs = require("fs");
// const input = fs.readFileSync(0, "utf8").trim().split(/\\s+/);

// // Write your solution here
// `,
//     code: `const fs = require("fs");
// const input = fs.readFileSync(0, "utf8").trim().split(/\\s+/);

// // Write your solution here
// `,
//     supportedLanguages: ["javascript"],
//     testCases: [
//       { input: "3 4", expectedOutput: "7", points: 1 },
//       { input: "8 7", expectedOutput: "15", points: 1 },
//     ],
//     difficulty: "EASY",
//     points: 2,
//     status: "PUBLISHED",
//     source: "MANUAL",
//   },

//   // CODING 2
//   {
//     skill: "JavaScript",
//     topic: "Evaluator Integration Test",
//     subtopic: "Strings",
//     type: "CODING",
//     evaluator: "JUDGE0",
//     question: "Write a JavaScript program that reads a string and prints the number of vowels (a, e, i, o, u).",
//     starterCode: `const fs = require("fs");
// const input = fs.readFileSync(0, "utf8").trim();

// // Write your solution here
// `,
//     code: `const fs = require("fs");
// const input = fs.readFileSync(0, "utf8").trim();

// // Write your solution here
// `,
//     supportedLanguages: ["javascript"],
//     testCases: [
//       { input: "education", expectedOutput: "5", points: 1 },
//       { input: "sky", expectedOutput: "0", points: 1 },
//     ],
//     difficulty: "MEDIUM",
//     points: 2,
//     status: "PUBLISHED",
//     source: "MANUAL",
//   },

//   // DEBUG
//   {
//     skill: "JavaScript",
//     topic: "Evaluator Integration Test",
//     subtopic: "Debugging",
//     type: "DEBUG",
//     evaluator: "JUDGE0",
//     question: "The following program should multiply two integers but produces the wrong output. Find and fix the bug.",
//     starterCode: `const fs = require("fs");
// const input = fs.readFileSync(0, "utf8").trim().split(/\\s+/);

// const a = Number(input[0]);
// const b = Number(input[1]);

// console.log(a + b);
// `,
//     code: `const fs = require("fs");
// const input = fs.readFileSync(0, "utf8").trim().split(/\\s+/);

// const a = Number(input[0]);
// const b = Number(input[1]);

// console.log(a + b);
// `,
//     supportedLanguages: ["javascript"],
//     testCases: [
//       { input: "4 5", expectedOutput: "20", points: 1 },
//       { input: "7 3", expectedOutput: "21", points: 1 },
//     ],
//     difficulty: "MEDIUM",
//     points: 2,
//     status: "PUBLISHED",
//     source: "MANUAL",
//   },
// ];

// async function seedQuestions() {
//   try {
//     await mongoose.connect(process.env.MONGO_URI);

//     console.log("MongoDB connected.");

//     let inserted = 0;
//     let updated = 0;

//     for (const question of questions) {
//       const existing = await DailyQuestion.findOne({
//         skill: question.skill,
//         topic: question.topic,
//         question: question.question,
//       });

//       await DailyQuestion.updateOne(
//         {
//           skill: question.skill,
//           topic: question.topic,
//           question: question.question,
//         },
//         { $set: question },
//         { upsert: true, runValidators: true }
//       );

//       if (existing) {
//         updated++;
//       } else {
//         inserted++;
//       }
//     }

//     console.log("\nEvaluator Test Questions Seeded.");
//     console.log("Inserted:", inserted);
//     console.log("Updated:", updated);
//     console.log("Total test questions:", questions.length);
//   } catch (error) {
//     console.error("Seeding failed:", error);
//   } finally {
//     await mongoose.disconnect();
//   }
// }

// seedQuestions();

require("dotenv").config({
  path: require("path").resolve(__dirname, "../.env"),
});

const mongoose = require("mongoose");
const DailyQuestion = require("../models/DailyQuestion");

const questions = [
  // CODING 1: React Counter
  {
    skill: "React",
    topic: "React Evaluator Integration",
    subtopic: "State Management",
    type: "CODING",
    evaluator: "BROWSER",
    question:
      "Create a React counter component. Display the heading 'React Counter', show the initial count as 0, and add an Increase button that increments the count by 1 whenever clicked.",
    starterCode: `function App() {
  // Create your counter using useState

  return (
    <div>
      {/* Write your component here */}
    </div>
  );
}`,
    code: `function App() {
  // Create your counter using useState

  return (
    <div>
      {/* Write your component here */}
    </div>
  );
}`,
    supportedLanguages: ["javascript"],
    evaluationConfig: {
      browser: {
        mountSelector: "#root",
        componentName: "App",
        tests: [
          {
            action: "ASSERT_TEXT",
            selector: "h1",
            expected: "React Counter",
          },
          {
            action: "ASSERT_TEXT",
            selector: "h2",
            expected: "0",
          },
          {
            action: "CLICK",
            selector: "button",
          },
          {
            action: "ASSERT_TEXT",
            selector: "h2",
            expected: "1",
          },
        ],
      },
    },
    difficulty: "EASY",
    points: 3,
    status: "PUBLISHED",
    source: "MANUAL",
  },

  // CODING 2: Toggle Message
  {
    skill: "React",
    topic: "React Evaluator Integration",
    subtopic: "Conditional Rendering",
    type: "CODING",
    evaluator: "BROWSER",
    question:
      "Create a React component that initially displays 'Hello Student'. Add a button named 'Toggle Message'. On clicking the button, display 'Welcome to SkillForge' instead.",
    starterCode: `function App() {
  // Implement toggle functionality

  return (
    <div>
      {/* Write your component here */}
    </div>
  );
}`,
    code: `function App() {
  // Implement toggle functionality

  return (
    <div>
      {/* Write your component here */}
    </div>
  );
}`,
    supportedLanguages: ["javascript"],
    evaluationConfig: {
      browser: {
        mountSelector: "#root",
        componentName: "App",
        tests: [
          {
            action: "ASSERT_TEXT",
            selector: "p",
            expected: "Hello Student",
          },
          {
            action: "CLICK",
            selector: "button",
          },
          {
            action: "ASSERT_TEXT",
            selector: "p",
            expected: "Welcome to SkillForge",
          },
        ],
      },
    },
    difficulty: "MEDIUM",
    points: 2,
    status: "PUBLISHED",
    source: "MANUAL",
  },

  // DEBUG: Missing React state update
  {
    skill: "React",
    topic: "React Evaluator Integration",
    subtopic: "Debugging State",
    type: "DEBUG",
    evaluator: "BROWSER",
    question:
      "The counter below does not update correctly because the component is missing state management. Fix the component so that clicking Increase updates the displayed count from 0 to 1.",
    starterCode: `function App() {
  let count = 0;

  return (
    <div>
      <h1>Counter</h1>
      <h2>{count}</h2>
      <button onClick={() => count++}>Increase</button>
    </div>
  );
}`,
    code: `function App() {
  let count = 0;

  return (
    <div>
      <h1>Counter</h1>
      <h2>{count}</h2>
      <button onClick={() => count++}>Increase</button>
    </div>
  );
}`,
    supportedLanguages: ["javascript"],
    evaluationConfig: {
      browser: {
        mountSelector: "#root",
        componentName: "App",
        tests: [
          {
            action: "ASSERT_TEXT",
            selector: "h2",
            expected: "0",
          },
          {
            action: "CLICK",
            selector: "button",
          },
          {
            action: "ASSERT_TEXT",
            selector: "h2",
            expected: "1",
          },
        ],
      },
    },
    difficulty: "MEDIUM",
    points: 2,
    status: "PUBLISHED",
    source: "MANUAL",
  },
];

async function seedQuestions() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected.");

    let inserted = 0;
    let updated = 0;

    for (const question of questions) {
      const existing = await DailyQuestion.findOne({
        skill: question.skill,
        topic: question.topic,
        question: question.question,
      });

      await DailyQuestion.updateOne(
        {
          skill: question.skill,
          topic: question.topic,
          question: question.question,
        },
        { $set: question },
        { upsert: true, runValidators: true }
      );

      if (existing) {
        updated++;
      } else {
        inserted++;
      }
    }

    console.log("\nReact Evaluator Questions Seeded.");
    console.log("Inserted:", inserted);
    console.log("Updated:", updated);
    console.log("Total React questions:", questions.length);
  } catch (error) {
    console.error("Seeding failed:", error);
  } finally {
    await mongoose.disconnect();
  }
}

seedQuestions();
