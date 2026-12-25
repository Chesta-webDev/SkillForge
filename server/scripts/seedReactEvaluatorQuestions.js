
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

  // DEBUG: React State Management
  {
    skill: "React",
    topic: "React Evaluator Integration",
    subtopic: "Debugging State",
    type: "DEBUG",
    evaluator: "BROWSER",
    question:
      "The counter below does not update correctly because it is missing state management. Fix the component so that clicking Increase updates the displayed count from 0 to 1.",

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

  // CODING 3: Props
  {
    skill: "React",
    topic: "React Fundamentals",
    subtopic: "Props",
    type: "CODING",
    evaluator: "BROWSER",
      question:
    "Create a Greeting component that receives a name through props. Render it inside App with the name 'Alex'. The page should display 'Hello, Alex!'.",
    starterCode: `function App() {
  return (
    <div>
      {/* Create a component that receives name through props */}
    </div>
  );
}`,
    code: `function App() {
  return (
    <div>
      {/* Create a component that receives name through props */}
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
            expected: "Hello, Alex!",
          },
        ],
      },
    },
    difficulty: "EASY",
    points: 2,
    status: "PUBLISHED",
    source: "MANUAL",
  },

  // CODING 4: Conditional Rendering
  {
    skill: "React",
    topic: "React Fundamentals",
    subtopic: "Conditional Rendering",
    type: "CODING",
    evaluator: "BROWSER",
    question:
      "Create a React component that initially displays 'Please Login'. Add a button named 'Login'. When clicked, display 'Welcome User' instead.",
    starterCode: `function App() {
  return (
    <div>
      {/* Implement conditional rendering */}
    </div>
  );
}`,
    code: `function App() {
  return (
    <div>
      {/* Implement conditional rendering */}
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
            expected: "Please Login",
          },
          {
            action: "CLICK",
            selector: "button",
          },
          {
            action: "ASSERT_TEXT",
            selector: "p",
            expected: "Welcome User",
          },
        ],
      },
    },
    difficulty: "MEDIUM",
    points: 2,
    status: "PUBLISHED",
    source: "MANUAL",
  },

  // CODING 5: List Rendering
  {
    skill: "React",
    topic: "React Fundamentals",
    subtopic: "List Rendering",
    type: "CODING",
    evaluator: "BROWSER",
    question:
      "Create a React component that displays a heading 'Student List' and renders the names 'Alex', 'John', and 'Sarah' as separate list items.",
    starterCode: `function App() {
  const students = ["Alex", "John", "Sarah"];

  return (
    <div>
      {/* Render the student list */}
    </div>
  );
}`,
    code: `function App() {
  const students = ["Alex", "John", "Sarah"];

  return (
    <div>
      {/* Render the student list */}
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
            expected: "Student List",
          },
          {
            action: "ASSERT_TEXT",
            selector: "li:nth-child(1)",
            expected: "Alex",
          },
          {
            action: "ASSERT_TEXT",
            selector: "li:nth-child(2)",
            expected: "John",
          },
          {
            action: "ASSERT_TEXT",
            selector: "li:nth-child(3)",
            expected: "Sarah",
          },
        ],
      },
    },
    difficulty: "EASY",
    points: 3,
    status: "PUBLISHED",
    source: "MANUAL",
  },

  // CODING 6: Event Handling
  {
    skill: "React",
    topic: "React Fundamentals",
    subtopic: "Event Handling",
    type: "CODING",
    evaluator: "BROWSER",
    question:
      "Create a React component that initially displays 'Button Not Clicked'. When the user clicks the button named 'Click Me', change the message to 'Button Clicked'.",
    starterCode: `function App() {
  return (
    <div>
      {/* Implement click event handling */}
    </div>
  );
}`,
    code: `function App() {
  return (
    <div>
      {/* Implement click event handling */}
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
            expected: "Button Not Clicked",
          },
          {
            action: "CLICK",
            selector: "button",
          },
          {
            action: "ASSERT_TEXT",
            selector: "p",
            expected: "Button Clicked",
          },
        ],
      },
    },
    difficulty: "MEDIUM",
    points: 2,
    status: "PUBLISHED",
    source: "MANUAL",
  },

  // CODING 7: Multiple State Updates
  {
    skill: "React",
    topic: "React Fundamentals",
    subtopic: "State Management",
    type: "CODING",
    evaluator: "BROWSER",
  question:
  "Create a React component with a counter initialized to 0 using useState. Add an Increase button with id='increase' and a Decrease button with id='decrease'. Clicking Increase should increase the displayed count by 1, and clicking Decrease should decrease it by 1.",
    starterCode: `function App() {
  // Implement counter using useState

  return (
    <div>
      {/* Add Increase and Decrease buttons */}
    </div>
  );
}`,
    code: `function App() {
  // Implement counter using useState

  return (
    <div>
      {/* Add Increase and Decrease buttons */}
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
            selector: "#increase",
          },
          {
            action: "ASSERT_TEXT",
            selector: "h2",
            expected: "1",
          },
          {
            action: "CLICK",
            selector: "#decrease",
          },
          {
            action: "ASSERT_TEXT",
            selector: "h2",
            expected: "0",
          },
        ],
      },
    },
    difficulty: "MEDIUM",
    points: 3,
    status: "PUBLISHED",
    source: "MANUAL",
  },

  // CODING 8: Controlled Input
  {
    skill: "React",
    topic: "React Fundamentals",
    subtopic: "Controlled Components",
    type: "CODING",
    evaluator: "BROWSER",
    question:
      "Create a React component with a controlled text input. Initially display 'No Name'. When the user types a name into the input, display that name inside a paragraph.",
    starterCode: `function App() {
  // Manage input using useState

  return (
    <div>
      {/* Create controlled input */}
    </div>
  );
}`,
    code: `function App() {
  // Manage input using useState

  return (
    <div>
      {/* Create controlled input */}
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
            expected: "No Name",
          },
          {
            action: "FILL",
            selector: "input",
            value: "Chesta",
          },
          {
            action: "ASSERT_TEXT",
            selector: "p",
            expected: "Chesta",
          },
        ],
      },
    },
    difficulty: "MEDIUM",
    points: 3,
    status: "PUBLISHED",
    source: "MANUAL",
  },

  // CODING 9: Reset Counter
  {
    skill: "React",
    topic: "React Fundamentals",
    subtopic: "State Management",
    type: "CODING",
    evaluator: "BROWSER",
    question:
      "Create a React counter initialized to 5. Add a button named 'Reset'. When clicked, the counter should return to 0.",
    starterCode: `function App() {
  // Implement counter and reset functionality

  return (
    <div>
      {/* Add counter and Reset button */}
    </div>
  );
}`,
    code: `function App() {
  // Implement counter and reset functionality

  return (
    <div>
      {/* Add counter and Reset button */}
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
            expected: "5",
          },
          {
            action: "CLICK",
            selector: "button",
          },
          {
            action: "ASSERT_TEXT",
            selector: "h2",
            expected: "0",
          },
        ],
      },
    },
    difficulty: "MEDIUM",
    points: 2,
    status: "PUBLISHED",
    source: "MANUAL",
  },

  // CODING 10: useEffect
  {
    skill: "React",
    topic: "React Fundamentals",
    subtopic: "useEffect",
    type: "CODING",
    evaluator: "BROWSER",
    question:
      "Create a React component that uses useEffect to update the page title to 'SkillForge React' when the component mounts. Also display the same text inside an h1 element.",
    starterCode: `function App() {
  // Implement useEffect

  return (
    <div>
      {/* Display the page title */}
    </div>
  );
}`,
    code: `function App() {
  // Implement useEffect

  return (
    <div>
      {/* Display the page title */}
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
            expected: "SkillForge React",
          },
          {
            action: "ASSERT_TEXT",
            selector: "title",
            expected: "SkillForge React",
          },
        ],
      },
    },
    difficulty: "HARD",
    points: 3,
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
