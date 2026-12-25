
// const judge0Evaluator = require("./judge0Evaluator");

// const evaluators = {
//   JUDGE0: judge0Evaluator,
// };

// const getEvaluator = (evaluatorName) => {
//   const evaluator = evaluators[evaluatorName];

//   if (!evaluator) {
//     throw new Error(
//       `Evaluator "${evaluatorName}" is not registered.`
//     );
//   }

//   return evaluator;
// };

// const registerEvaluator = (evaluator) => {
//   if (!evaluator || !evaluator.name || typeof evaluator.evaluate !== "function") {
//     throw new Error("Invalid evaluator configuration.");
//   }

//   evaluators[evaluator.name] = evaluator;
// };

// module.exports = {
//   getEvaluator,
//   registerEvaluator,
// };

const judge0Evaluator = require("./judge0Evaluator");
const browserEvaluator = require("./browserEvaluator");

const evaluators = {
  JUDGE0: judge0Evaluator,
  BROWSER: browserEvaluator,
};

const getEvaluator = (evaluatorName) => {
  const evaluator = evaluators[evaluatorName];

  if (!evaluator) {
    throw new Error(
      `Evaluator "${evaluatorName}" is not registered.`
    );
  }

  return evaluator;
};

const registerEvaluator = (evaluator) => {
  if (
    !evaluator ||
    !evaluator.name ||
    typeof evaluator.evaluate !== "function"
  ) {
    throw new Error("Invalid evaluator configuration.");
  }

  evaluators[evaluator.name] = evaluator;
};

module.exports = {
  getEvaluator,
  registerEvaluator,
};
