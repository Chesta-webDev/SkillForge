const {
  evaluateCodeWithTestCases,
  executeJudge0,
} = require("../../controllers/codeRunnerController");

const judge0Evaluator = {
  name: "JUDGE0",
  async evaluate({
    sourceCode,
    language,
    testCases,
    files = [],
  }) {
    return evaluateCodeWithTestCases({
      sourceCode,
      language,
      testCases,
      
      files,
    });
  },

  async run({
    sourceCode,
    language,
    stdin = "",
    files = [],
  }) {
    return executeJudge0({
      sourceCode,
      language,
      stdin,
      files,
    });
  },
};

module.exports = judge0Evaluator;