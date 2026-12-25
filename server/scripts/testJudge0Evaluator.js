require("dotenv").config({
  path: require("path").resolve(__dirname, "../.env"),
});
console.log(
  "TEST SCRIPT URL:",
  process.env.CODE_RUNNER_URL
);

const { getEvaluator } = require("../services/evaluators/evaluatorRegistry");
console.log(
  "AFTER REGISTRY URL:",
  process.env.CODE_RUNNER_URL
);
const testJudge0 = async () => {
  try {
    const evaluator = getEvaluator("JUDGE0");

    const result = await evaluator.evaluate({
      sourceCode: `
const input = require("fs").readFileSync(0, "utf8").trim();
console.log(Number(input) * 2);
`,
      language: "javascript",
      testCases: [
        {
          input: "2",
          expectedOutput: "4",
        },
        {
          input: "5",
          expectedOutput: "10",
        },
      ],
    });

    console.log("Judge0 Evaluation Result:");
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error("Judge0 Test Failed:", error.message);
  }
};

testJudge0();