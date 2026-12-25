require("dotenv").config();

const mongoose = require("mongoose");
const DailyQuestion = require("../models/DailyQuestion");

const questions = [
  {
    skill: "React",
    topic: "React Debugging",
    subtopic: "Controlled Input",
    type: "DEBUG",
    evaluator: "BROWSER",
    question:
      "The input field does not update when the user types. Fix the component so that the typed name is displayed in the paragraph below.",
    starterCode: `function App() {
  const [name, setName] = React.useState("");

  return (
    <div>
      <h1>Name Editor</h1>
      <input value={name} />
      <p></p>
    </div>
  );
}`,
    code: `function App() {
  const [name, setName] = React.useState("");

  return (
    <div>
      <h1>Name Editor</h1>
      <input value={name} />
      <p></p>
    </div>
  );
}`,
    supportedLanguages: ["javascript"],
    evaluationConfig: {
      browser: {
        mountSelector: "#root",
        componentName: "App",
        tests: [
          { action: "ASSERT_TEXT", selector: "h1", expected: "Name Editor" },
          { action: "FILL", selector: "input", value: "Alex" },
          { action: "ASSERT_VALUE", selector: "input", expected: "Alex" },
          { action: "ASSERT_TEXT", selector: "p", expected: "Alex" },
        ],
      },
    },
    difficulty: "MEDIUM",
    points: 2,
    status: "PUBLISHED",
    source: "MANUAL",
  },
  {
    skill: "React",
    topic: "React Debugging",
    subtopic: "Conditional Rendering",
    type: "DEBUG",
    evaluator: "BROWSER",
    question:
      "The Show Details button does not reveal the details. Fix the component so clicking the button displays 'React makes UI interactive'.",
    starterCode: `function App() {
  const [visible, setVisible] = React.useState(false);

  return (
    <div>
      <h1>Details</h1>
      <button onClick={() => setVisible(false)}>Show Details</button>
      {visible && <p>React makes UI interactive</p>}
    </div>
  );
}`,
    code: `function App() {
  const [visible, setVisible] = React.useState(false);

  return (
    <div>
      <h1>Details</h1>
      <button onClick={() => setVisible(false)}>Show Details</button>
      {visible && <p>React makes UI interactive</p>}
    </div>
  );
}`,
    supportedLanguages: ["javascript"],
    evaluationConfig: {
      browser: {
        mountSelector: "#root",
        componentName: "App",
        tests: [
          { action: "ASSERT_COUNT", selector: "p", expected: "0" },
          { action: "CLICK", selector: "button" },
          {
            action: "ASSERT_TEXT",
            selector: "p",
            expected: "React makes UI interactive",
          },
        ],
      },
    },
    difficulty: "MEDIUM",
    points: 2,
    status: "PUBLISHED",
    source: "MANUAL",
  },
  {
    skill: "React",
    topic: "React Debugging",
    subtopic: "List State Updates",
    type: "DEBUG",
    evaluator: "BROWSER",
    question:
      "The Add Item button does not add a new item to the list. Fix the component so clicking it adds 'Mango' and displays all three items.",
    starterCode: `function App() {
  const [items, setItems] = React.useState(["Apple", "Banana"]);

  const addItem = () => {
    items.push("Mango");
  };

  return (
    <div>
      <h1>Fruit List</h1>
      <button onClick={addItem}>Add Item</button>
      <ul>
        {items.map((item) => <li key={item}>{item}</li>)}
      </ul>
    </div>
  );
}`,
    code: `function App() {
  const [items, setItems] = React.useState(["Apple", "Banana"]);

  const addItem = () => {
    items.push("Mango");
  };

  return (
    <div>
      <h1>Fruit List</h1>
      <button onClick={addItem}>Add Item</button>
      <ul>
        {items.map((item) => <li key={item}>{item}</li>)}
      </ul>
    </div>
  );
}`,
    supportedLanguages: ["javascript"],
    evaluationConfig: {
      browser: {
        mountSelector: "#root",
        componentName: "App",
        tests: [
          { action: "ASSERT_COUNT", selector: "li", expected: "2" },
          { action: "CLICK", selector: "button" },
          { action: "ASSERT_COUNT", selector: "li", expected: "3" },
          { action: "ASSERT_TEXT", selector: "li:nth-child(3)", expected: "Mango" },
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
    let skipped = 0;

    for (const question of questions) {
      const existing = await DailyQuestion.findOne({
        skill: question.skill,
        topic: question.topic,
        question: question.question,
      });

      if (existing) {
        console.log(`Skipped existing question: ${question.subtopic}`);
        skipped++;
        continue;
      }

      await DailyQuestion.create(question);
      console.log(`Inserted: ${question.subtopic}`);
      inserted++;
    }

    console.log("\nSeed completed.");
    console.log({ inserted, skipped });
  } catch (error) {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedQuestions();

