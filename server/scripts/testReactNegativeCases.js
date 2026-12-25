
require("dotenv").config();

const mongoose = require("mongoose");
const DailyQuestion = require("../models/DailyQuestion");
const browserEvaluator = require("../services/evaluators/browserEvaluator");

async function testNegativeCase() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
const question = await DailyQuestion.findOne({
  skill: "React",
  type: "CODING",
  status: "PUBLISHED",
  question: { $regex: "controlled text input" },
});

    if (!question) {
      throw new Error("React Counter question not found.");
    }

    // Intentionally incorrect code:
    // Button does not update the counter.
   
const wrongSourceCode = `
function App() {
  return (
    <div>
      <input defaultValue="" />
      <p>No Name</p>
    </div>
  );
}
`;

    console.log("Testing intentionally incorrect React code...\n");

    const result = await browserEvaluator.evaluate({
      sourceCode: wrongSourceCode,
      question,
    });

    console.log(JSON.stringify(result, null, 2));

    if (result.evaluated && !result.isCorrect) {
      console.log("\nNEGATIVE TEST PASSED");
      console.log("Evaluator correctly rejected incorrect code.");
    } else {
      console.log("\nNEGATIVE TEST FAILED");
      console.log("Evaluator did not reject incorrect code as expected.");
      process.exitCode = 1;
    }
  } catch (error) {
    console.error("Test error:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

testNegativeCase();
