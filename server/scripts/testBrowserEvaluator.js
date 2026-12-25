
const browserEvaluator = require("../services/evaluators/browserEvaluator");

const question = {
  evaluationConfig: {
    browser: {
      mountSelector: "#root",
      componentName: "App",
      tests: [
        {
          action: "ASSERT_TEXT",
          selector: "h2",
          expected: "React Counter",
        },
        {
          action: "ASSERT_TEXT",
          selector: "h3",
          expected: "Count: 0",
        },
        {
          action: "CLICK",
          selector: "button",
        },
        {
          action: "ASSERT_TEXT",
          selector: "h3",
          expected: "Count: 1",
        },
      ],
    },
  },
};

const sourceCode = `
function App() {
  const [count, setCount] = React.useState(0);

  return (
    <div>
      <h2>React Counter</h2>
      <h3>Count: {count}</h3>
      <button onClick={() => setCount(count + 1)}>
        Increase
      </button>
    </div>
  );
}
`;

async function testBrowserEvaluator() {
  const result = await browserEvaluator.evaluate({
    sourceCode,
    question,
  });

  console.log(
    JSON.stringify(result, null, 2)
  );

  if (
    result.evaluated &&
    result.isCorrect &&
   result.passedCount === 3 &&
result.totalTestCases === 3
  ) {
    console.log("\nBROWSER EVALUATOR TEST PASSED");
  } else {
    console.log("\nBROWSER EVALUATOR TEST FAILED");
    process.exitCode = 1;
  }
}

testBrowserEvaluator().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
