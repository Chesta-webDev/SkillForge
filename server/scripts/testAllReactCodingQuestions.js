
require("dotenv").config();

const mongoose = require("mongoose");
const DailyQuestion = require("../models/DailyQuestion");
const browserEvaluator = require("../services/evaluators/browserEvaluator");

const solutions = [
  {
    match: (q) => q.question.includes("React Counter"),
    name: "React Counter",
    sourceCode: `
function App() {
  const [count, setCount] = React.useState(0);

  return (
    <div>
      <h1>React Counter</h1>
      <h2>{count}</h2>
      <button onClick={() => setCount(count + 1)}>Increase</button>
    </div>
  );
}
`,
  },
  {
    match: (q) => q.question.includes("Student List"),
    name: "List Rendering",
    sourceCode: `
function App() {
  const students = ["Alex", "John", "Sarah"];

  return (
    <div>
      <h1>Student List</h1>
      <ul>
        {students.map((student) => (
          <li key={student}>{student}</li>
        ))}
      </ul>
    </div>
  );
}
`,
  },
  {
    match: (q) => q.question.includes("Greeting component"),
    name: "Props",
    sourceCode: `
function Greeting({ name }) {
  return <h1>Hello, {name}!</h1>;
}

function App() {
  return <Greeting name="Alex" />;
}
`,
  },
  {
    match: (q) => q.question.includes("update the page title"),
    name: "useEffect",
    sourceCode: `
function App() {
  React.useEffect(() => {
    document.title = "SkillForge React";
  }, []);

  return <h1>SkillForge React</h1>;
}
`,
  },
  {
    match: (q) => q.question.includes("Hello Student"),
    name: "Toggle Message",
    sourceCode: `
function App() {
  const [show, setShow] = React.useState(false);

  return (
    <div>
      <p>{show ? "Welcome to SkillForge" : "Hello Student"}</p>
      <button onClick={() => setShow(!show)}>Toggle Message</button>
    </div>
  );
}
`,
  },
  {
    match: (q) => q.question.includes("Please Login"),
    name: "Login Conditional Rendering",
    sourceCode: `
function App() {
  const [loggedIn, setLoggedIn] = React.useState(false);

  return (
    <div>
      <p>{loggedIn ? "Welcome User" : "Please Login"}</p>
      <button onClick={() => setLoggedIn(true)}>Login</button>
    </div>
  );
}
`,
  },
  {
    match: (q) => q.question.includes("Button Not Clicked"),
    name: "Event Handling",
    sourceCode: `
function App() {
  const [clicked, setClicked] = React.useState(false);

  return (
    <div>
      <p>{clicked ? "Button Clicked" : "Button Not Clicked"}</p>
      <button onClick={() => setClicked(true)}>Click Me</button>
    </div>
  );
}
`,
  },
  {
    match: (q) => q.question.includes("id='increase'"),
    name: "Multiple State Updates",
    sourceCode: `
function App() {
  const [count, setCount] = React.useState(0);

  return (
    <div>
      <h2>{count}</h2>
      <button id="increase" onClick={() => setCount(c => c + 1)}>
        Increase
      </button>
      <button id="decrease" onClick={() => setCount(c => c - 1)}>
        Decrease
      </button>
    </div>
  );
}
`,
  },
  {
    match: (q) => q.question.includes("controlled text input"),
    name: "Controlled Components",
    sourceCode: `
function App() {
  const [name, setName] = React.useState("");

  return (
    <div>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <p>{name || "No Name"}</p>
    </div>
  );
}
`,
  },
  {
    match: (q) => q.question.includes("initialized to 5"),
    name: "Reset Counter",
    sourceCode: `
function App() {
  const [count, setCount] = React.useState(5);

  return (
    <div>
      <h2>{count}</h2>
      <button onClick={() => setCount(0)}>Reset</button>
    </div>
  );
}
`,
  },
];

async function runTests() {
  let passed = 0;
  let failed = 0;

  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected.\n");

    const questions = await DailyQuestion.find({
      skill: "React",
      type: "CODING",
      status: "PUBLISHED",
    });

    console.log("Questions found:", questions.length);

    if (questions.length !== 10) {
      throw new Error(
        `Expected 10 React CODING questions, found ${questions.length}`
      );
    }

    for (const solution of solutions) {
      const question = questions.find(solution.match);

      if (!question) {
        failed++;
        console.log(`\nFAIL: ${solution.name} - Question not found`);
        continue;
      }

      console.log(`\nTesting: ${solution.name}`);

      try {
        const result = await browserEvaluator.evaluate({
          sourceCode: solution.sourceCode,
          question,
        });

        console.log(
          `Assertions: ${result.passedCount}/${result.totalTestCases}`
        );

        if (result.evaluated && result.isCorrect) {
          passed++;
          console.log("RESULT: PASS");
        } else {
          failed++;
          console.log("RESULT: FAIL");
          console.log(JSON.stringify(result, null, 2));
        }
      } catch (error) {
        failed++;
        console.log("RESULT: ERROR");
        console.error(error.message);
      }
    }

    console.log("\n========== FINAL REPORT ==========");
    console.log("Total questions:", solutions.length);
    console.log("Passed:", passed);
    console.log("Failed:", failed);

    if (passed === solutions.length && failed === 0) {
      console.log("\nALL REACT CODING TESTS PASSED");
    } else {
      console.log("\nSOME REACT CODING TESTS NEED ATTENTION");
      process.exitCode = 1;
    }
  } catch (error) {
    console.error("Test runner error:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log("\nMongoDB disconnected.");
  }
}

runTests();
