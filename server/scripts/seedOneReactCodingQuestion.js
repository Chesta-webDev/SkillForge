require("dotenv").config({
  path: require("path").resolve(__dirname, "../.env"),
});

const mongoose = require("mongoose");
const DailyQuestion = require("../models/DailyQuestion");

const question = {
  skill: "React",
  topic: "React State Management",
  subtopic: "List State Updates",
  type: "CODING",
  evaluator: "BROWSER",

  question:
    "Create a React component that displays a heading 'Task List' and a list containing Apple, Banana, and Mango. Add a Remove Banana button. When clicked, Banana must disappear while Apple and Mango remain.",

  starterCode: `function App() {
  // Use React.useState to manage the list

  return (
    <div>
      {/* Create your task list and remove button */}
    </div>
  );
}`,

  code: `function App() {
  // Use React.useState to manage the list

  return (
    <div>
      {/* Create your task list and remove button */}
    </div>
  );
}`,

  correctAnswer: null,
  options: [],
  supportedLanguages: ["javascript"],

  evaluationConfig: {
    browser: {
      mountSelector: "#root",
      componentName: "App",
      tests: [
        {
          action: "ASSERT_TEXT",
          selector: "h1",
          expected: "Task List",
        },
        {
          action: "ASSERT_COUNT",
          selector: "li",
          expected: "3",
        },
        {
          action: "CLICK",
          selector: "#remove-banana",
        },
        {
          action: "ASSERT_COUNT",
          selector: "li",
          expected: "2",
        },
        {
          action: "ASSERT_TEXT",
          selector: "ul",
          expected: "Apple",
        },
        {
          action: "ASSERT_TEXT",
          selector: "ul",
          expected: "Mango",
        },
      ],
    },
  },

  difficulty: "MEDIUM",
  points: 3,
  estimatedTime: 5,
  cognitiveLevel: "APPLY",
  status: "PUBLISHED",
  source: "MANUAL",
  explanation:
    "React state can store arrays. Use the state setter with filter() to remove an item without directly mutating the original array.",
  tags: ["React", "useState", "Array State", "List Rendering"],
};

async function seedQuestion() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected.");

    const existing = await DailyQuestion.findOne({
      skill: question.skill,
      topic: question.topic,
      question: question.question,
    });

    if (existing) {
      console.log("Question already exists. No changes made.");
      return;
    }

    await DailyQuestion.create(question);

    console.log("One React CODING question inserted successfully.");
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedQuestion();
