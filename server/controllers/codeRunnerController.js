// const JSZip = require("jszip");
// const JUDGE0_URL = process.env.CODE_RUNNER_URL;
// const JUDGE0_TOKEN = process.env.CODE_RUNNER_TOKEN;

// const LANGUAGE_IDS = {
//   javascript: 63,
//   nodejs: 63,
//   python: 71,
//   java: 62,
//   cpp: 54,
//   c: 50,
// };

// const sleep = (ms) =>
//   new Promise((resolve) => setTimeout(resolve, ms));

// function getJudge0Config() {
//   const configuredUrl = process.env.CODE_RUNNER_URL;

//   if (!configuredUrl) {
//     throw new Error("CODE_RUNNER_URL is not configured.");
//   }

//   const baseUrl = configuredUrl.replace(/\/+$/, "");
//   const headers = {
//     "Content-Type": "application/json",
//   };

//   if (process.env.CODE_RUNNER_TOKEN) {
//     headers["X-Auth-Token"] = process.env.CODE_RUNNER_TOKEN;
//   }

//   return { baseUrl, headers };
// }

// function normalizeOutput(value) {
//   return String(value ?? "")
//     .replace(/\r\n/g, "\n")
//     .trim();
// }
// async function createAdditionalFiles(files = []) {
//   if (!Array.isArray(files) || files.length > 10) {
//     throw new Error("You can provide a maximum of 10 files.");
//   }

//   if (files.length === 0) return null;

//   const zip = new JSZip();
//   let totalSize = 0;

//   for (const file of files) {
//     if (
//       !file ||
//       typeof file.name !== "string" ||
//       typeof file.content !== "string"
//     ) {
//       throw new Error("Invalid file data.");
//     }

//     const name = file.name.trim();

//     // Only allow simple filenames, not directory paths.
//     if (
//       !name ||
//       name === "." ||
//       name === ".." ||
//       /[\/\\]/.test(name) ||
//       name.length > 100
//     ) {
//       throw new Error("Invalid file name.");
//     }

//     totalSize += Buffer.byteLength(file.content, "utf8");

//     if (totalSize > 100000) {
//       throw new Error("Total file size cannot exceed 100 KB.");
//     }

//     zip.file(name, file.content);
//   }

//   return await zip.generateAsync({
//     type: "base64",
//     compression: "DEFLATE",
//   });
// }
// function validateLanguage(language) {
//   if (typeof language !== "string") {
//     return null;
//   }

//   return LANGUAGE_IDS[language.trim().toLowerCase()]
//     ? language.trim().toLowerCase()
//     : null;
// }

// /**
//  * Submits code to Judge0 and waits for its execution result.
//  * Used by both the editor's Run button and assessment evaluation.
//  */

// async function executeJudge0({
//   sourceCode,
//   language,
//   stdin = "",
//   files = [],
// }) {
//   if (
//     typeof sourceCode !== "string" ||
//     !sourceCode.trim() ||
//     sourceCode.length > 20000
//   ) {
//     throw new Error("Provide code between 1 and 20000 characters.");
//   }

//   const normalizedLanguage = validateLanguage(language);

//   if (!normalizedLanguage) {
//     throw new Error(
//       `Unsupported language. Supported: ${Object.keys(LANGUAGE_IDS).join(", ")}`
//     );
//   }

//   if (typeof stdin !== "string" || stdin.length > 10000) {
//     throw new Error("Invalid program input.");
//   }
// const additionalFiles = await createAdditionalFiles(files);

// console.log("Files received:", files);
// console.log("ZIP created:", Boolean(additionalFiles));
// console.log("ZIP base64 length:", additionalFiles?.length);
//   const { baseUrl, headers } = getJudge0Config();

//   const submitResponse = await fetch(
//     `${baseUrl}/submissions?base64_encoded=false&wait=false`,
//     {
//       method: "POST",
//       headers,
//       body: JSON.stringify({
//   source_code: sourceCode,
//   language_id: LANGUAGE_IDS[normalizedLanguage],
//   stdin,
//   ...(additionalFiles ? { additional_files: additionalFiles } : {}),
//   cpu_time_limit: 5,
//   wall_time_limit: 10,
// }),
//       signal: AbortSignal.timeout(10000),
//     }
//   );

//   const submission = await submitResponse.json();

// if (!submitResponse.ok || !submission.token) {
//   console.error("Judge0 submission failed:", {
//     status: submitResponse.status,
//     response: submission,
//   });

//   throw new Error(
//     submission.error ||
//     submission.message ||
//     JSON.stringify(submission) ||
//     "Judge0 rejected the submission."
//   );
// }

//   for (let attempt = 0; attempt < 10; attempt++) {
//     await sleep(700);

//     const resultResponse = await fetch(
//       `${baseUrl}/submissions/${submission.token}` +
//         "?base64_encoded=false" +
//         "&fields=stdout,stderr,compile_output,message,status,time,memory",
//       {
//         headers,
//         signal: AbortSignal.timeout(10000),
//       }
//     );

//     const result = await resultResponse.json();

//     if (!resultResponse.ok) {
//       throw new Error("Could not retrieve the Judge0 result.");
//     }

//     // Judge0 statuses 1 and 2 mean queued/processing.
//     if (result.status && result.status.id > 2) {
//       return {
//         output: result.stdout ?? "",
//         error:
//           result.stderr ||
//           result.compile_output ||
//           result.message ||
//           "",
//         status: result.status.description,
//         statusId: result.status.id,
//         time: result.time ?? null,
//         memory: result.memory ?? null,
//       };
//     }
//   }

//   throw new Error("Execution timed out while waiting for Judge0.");
// }

// /**
//  * Runs the submitted program once per test case.
//  * Test cases are read from trusted server-side question data.
//  *
//  * A test passes only if execution succeeds and stdout matches
//  * expectedOutput after newline normalization and trimming.
//  */
// async function evaluateCodeWithTestCases({
//   sourceCode,
//   language,
//   testCases,
// }) {
//   if (!Array.isArray(testCases) || testCases.length === 0) {
//     return {
//       evaluated: false,
//       isCorrect: false,
//       reason: "TEST_CASES_MISSING",
//       results: [],
//     };
//   }

//   // Bound execution cost per request.
//   if (testCases.length > 20) {
//     return {
//       evaluated: false,
//       isCorrect: false,
//       reason: "TOO_MANY_TEST_CASES",
//       results: [],
//     };
//   }

//   const results = [];

//   for (let index = 0; index < testCases.length; index++) {
//     const testCase = testCases[index];

//   if (
//   !testCase ||
//   typeof testCase.expectedOutput !== "string"
// ) {
//   return {
//     evaluated: false,
//     isCorrect: false,
//     reason: "INVALID_TEST_CASE",
//     results,
//   };
// }
//     try {
//       const execution = await executeJudge0({
//         sourceCode,
//         language,
//         stdin: String(testCase.input ?? ""),
//       });

//       const executionSucceeded = execution.statusId === 3;
//       const passed =
//         executionSucceeded &&
//         normalizeOutput(execution.output) ===
//           normalizeOutput(testCase.expectedOutput);

//       results.push({
//         index,
//         passed,
//         status: execution.status,
//         time: execution.time,
//         memory: execution.memory,
//         // Do not include expected output or hidden input in the response.
//         actualOutput: testCase.hidden
//           ? undefined
//           : execution.output,
//         error: executionSucceeded
//           ? ""
//           : execution.error || execution.status,
//       });
//     } catch (error) {
//       console.error(
//         `Judge0 test case ${index + 1} failed:`,
//         error.message
//       );

//       return {
//         evaluated: false,
//         isCorrect: false,
//         reason: "RUNNER_ERROR",
//         results,
//       };
//     }
//   }

//   return {
//     evaluated: true,
//     isCorrect: results.every((result) => result.passed),
//     reason: null,
//     results,
//     passedCount: results.filter((result) => result.passed).length,
//     totalTestCases: results.length,
//   };
// }

// /**
//  * POST /api/code-runner/run
//  *
//  * Existing editor requests:
//  * { sourceCode, language, stdin }
//  *
//  * Optional multi-test-case request:
//  * { sourceCode, language, testCases: [{ input, expectedOutput }] }
//  */
// const runCode = async (req, res) => {
//   try {
//     console.log("RUN CODE API HIT");
//    const {
//   sourceCode,
//   language,
//   stdin = "",
//   files = [],
// } = req.body;

//     if (
//       typeof sourceCode !== "string" ||
//       !sourceCode.trim() ||
//       sourceCode.length > 20000
//     ) {
//       return res.status(400).json({
//         message: "Provide code between 1 and 20000 characters.",
//       });
//     }

//     if (!validateLanguage(language)) {
//       return res.status(400).json({
//         message: "Unsupported language.",
//         supportedLanguages: Object.keys(LANGUAGE_IDS),
//       });
//     }
//     if (!Array.isArray(files)) {
//   return res.status(400).json({
//     message: "Files must be provided as an array.",
//   });
// }

//     if (Array.isArray(req.body.testCases)) {
//       const testCases = req.body.testCases;

//       if (
//         testCases.length === 0 ||
//         testCases.length > 20 ||
//         testCases.some(
//           (item) =>
//             !item ||
//             typeof item.expectedOutput !== "string" ||
//             (item.input !== undefined &&
//               typeof item.input !== "string")
//         )
//       ) {
//         return res.status(400).json({
//           message: "Provide 1 to 20 valid test cases.",
//         });
//       }

//       const result = await evaluateCodeWithTestCases({
//         sourceCode,
//         language,
//         testCases,
//       });

//       return res.status(result.evaluated ? 200 : 502).json(result);
//     }

//     if (typeof stdin !== "string" || stdin.length > 10000) {
//       return res.status(400).json({
//         message: "Invalid input.",
//       });
//     }
// console.log("Received files:", files);
// console.log("File count:", files.length);
//     const result = await executeJudge0({
//   sourceCode,
//   language,
//   stdin,
//   files,
// });

//     return res.status(200).json({
//       output: result.output,
//       error: result.error,
//       status: result.status,
//       time: result.time,
//       memory: result.memory,
//     });
//   } catch (error) {
//     console.error("Code runner error:", error.message);

//     const isInputError =
//   error.message.startsWith("Provide code") ||
//   error.message.startsWith("Unsupported language") ||
//   error.message.startsWith("Invalid program input") ||
//   error.message.startsWith("Invalid input") ||
//   error.message.startsWith("You can provide") ||
//   error.message.startsWith("Invalid file") ||
//   error.message.startsWith("Total file size");

//     return res.status(isInputError ? 400 : 502).json({
//       message: isInputError
//         ? error.message
//         : "Code execution service is unavailable.",
//     });
//   }
// };

// module.exports = {
//   runCode,
//   executeJudge0,
//   evaluateCodeWithTestCases,
// };

const JSZip = require("jszip");

const LANGUAGE_IDS = {
  javascript: 63,
  nodejs: 63,
  python: 71,
  java: 62,
  cpp: 54,
  c: 50,
};

const sleep = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

function getJudge0Config() {
  const configuredUrl = process.env.CODE_RUNNER_URL;

  if (!configuredUrl) {
    throw new Error("CODE_RUNNER_URL is not configured.");
  }

  const baseUrl = configuredUrl.replace(/\/+$/, "");

  const headers = {
    "Content-Type": "application/json",
  };

  if (process.env.CODE_RUNNER_TOKEN) {
    headers["X-Auth-Token"] = process.env.CODE_RUNNER_TOKEN;
  }

  return { baseUrl, headers };
}

function normalizeOutput(value) {
  return String(value ?? "")
    .replace(/\r\n/g, "\n")
    .trim();
}

function validateLanguage(language) {
  if (typeof language !== "string") {
    return null;
  }

  const normalized = language.trim().toLowerCase();

  return Object.prototype.hasOwnProperty.call(
    LANGUAGE_IDS,
    normalized
  )
    ? normalized
    : null;
}

/**
 * Validates user files and creates a Base64 ZIP
 * for Judge0 additional_files.
 */
async function createAdditionalFiles(files = []) {
  if (!Array.isArray(files) || files.length > 10) {
    throw new Error("You can provide a maximum of 10 files.");
  }

  if (files.length === 0) {
    return null;
  }

  const zip = new JSZip();
  const usedNames = new Set();

  let totalSize = 0;

  for (const file of files) {
    if (
      !file ||
      typeof file.name !== "string" ||
      typeof file.content !== "string"
    ) {
      throw new Error("Invalid file data.");
    }

    const name = file.name.trim();

    // Allow only simple filenames.
    if (
      !name ||
      name === "." ||
      name === ".." ||
      /[\/\\]/.test(name) ||
      name.length > 100
    ) {
      throw new Error("Invalid file name.");
    }

    if (usedNames.has(name)) {
      throw new Error("Duplicate file names are not allowed.");
    }

    usedNames.add(name);

    totalSize += Buffer.byteLength(file.content, "utf8");

    if (totalSize > 100000) {
      throw new Error("Total file size cannot exceed 100 KB.");
    }

    zip.file(name, file.content);
  }

  return await zip.generateAsync({
    type: "base64",
    compression: "DEFLATE",
  });
}

/**
 * Submits code to Judge0 and waits for execution.
 *
 * Supports:
 * - JavaScript / Node.js
 * - Python
 * - Java
 * - C++
 * - C
 * - Additional files
 */
async function executeJudge0({
  sourceCode,
  language,
  stdin = "",
  files = [],
}) {
  if (
    typeof sourceCode !== "string" ||
    !sourceCode.trim() ||
    sourceCode.length > 20000
  ) {
    throw new Error(
      "Provide code between 1 and 20000 characters."
    );
  }

  const normalizedLanguage = validateLanguage(language);

  if (!normalizedLanguage) {
    throw new Error(
      `Unsupported language. Supported: ${Object.keys(
        LANGUAGE_IDS
      ).join(", ")}`
    );
  }

  if (typeof stdin !== "string" || stdin.length > 10000) {
    throw new Error("Invalid program input.");
  }

  if (!Array.isArray(files)) {
    throw new Error("Files must be provided as an array.");
  }

  // Create ZIP containing user files.
  const additionalFiles = await createAdditionalFiles(files);

  console.log("\n========== CODE RUNNER DEBUG ==========");
  console.log("Language:", normalizedLanguage);
  console.log("Files received:", files);
  console.log("File count:", files.length);
  console.log("ZIP created:", Boolean(additionalFiles));

  if (additionalFiles) {
    console.log(
      "ZIP decoded size:",
      Buffer.from(additionalFiles, "base64").length,
      "bytes"
    );
  }

  console.log("=======================================\n");

  const { baseUrl, headers } = getJudge0Config();

  const payload = {
    source_code: sourceCode,
    language_id: LANGUAGE_IDS[normalizedLanguage],
    stdin,
    cpu_time_limit: 5,
    wall_time_limit: 10,
  };

  if (additionalFiles) {
    payload.additional_files = additionalFiles;
  }

  // Submit code to Judge0.
  const submitResponse = await fetch(
    `${baseUrl}/submissions?base64_encoded=false&wait=false`,
    {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10000),
    }
  );

  const submission = await submitResponse.json();

  console.log("Judge0 HTTP status:", submitResponse.status);
  console.log("Judge0 submission response:", submission);

  if (!submitResponse.ok || !submission.token) {
    throw new Error(
      submission.error ||
      submission.message ||
      JSON.stringify(submission) ||
      "Judge0 rejected the submission."
    );
  }

  // Poll for execution result.
  for (let attempt = 0; attempt < 10; attempt++) {
    await sleep(700);

    const resultResponse = await fetch(
      `${baseUrl}/submissions/${submission.token}` +
        "?base64_encoded=false" +
        "&fields=stdout,stderr,compile_output,message,status,time,memory",
      {
        headers,
        signal: AbortSignal.timeout(10000),
      }
    );

    const result = await resultResponse.json();

    if (!resultResponse.ok) {
      console.error("Judge0 result error:", result);

      throw new Error(
        result.error ||
        result.message ||
        "Could not retrieve the Judge0 result."
      );
    }

    // Status 1 = In Queue
    // Status 2 = Processing
    // Status > 2 = Execution completed or terminated.
    if (result.status && result.status.id > 2) {
      return {
        output: result.stdout ?? "",
        error:
          result.stderr ||
          result.compile_output ||
          result.message ||
          "",
        status: result.status.description,
        statusId: result.status.id,
        time: result.time ?? null,
        memory: result.memory ?? null,
      };
    }
  }

  throw new Error(
    "Execution timed out while waiting for Judge0."
  );
}

/**
 * Executes code against multiple test cases.
 *
 * Files are also forwarded to every Judge0 execution.
 * Hidden test inputs and expected outputs are not returned.
 */
async function evaluateCodeWithTestCases({
  sourceCode,
  language,
  testCases,
  files = [],
}) {
  if (!Array.isArray(testCases) || testCases.length === 0) {
    return {
      evaluated: false,
      isCorrect: false,
      reason: "TEST_CASES_MISSING",
      results: [],
    };
  }

  if (testCases.length > 20) {
    return {
      evaluated: false,
      isCorrect: false,
      reason: "TOO_MANY_TEST_CASES",
      results: [],
    };
  }

  if (!Array.isArray(files)) {
    return {
      evaluated: false,
      isCorrect: false,
      reason: "INVALID_FILES",
      results: [],
    };
  }

  const results = [];

  for (let index = 0; index < testCases.length; index++) {
    const testCase = testCases[index];

    if (
      !testCase ||
      typeof testCase.expectedOutput !== "string" ||
      (testCase.input !== undefined &&
        typeof testCase.input !== "string")
    ) {
      return {
        evaluated: false,
        isCorrect: false,
        reason: "INVALID_TEST_CASE",
        results,
      };
    }

    try {
      const execution = await executeJudge0({
        sourceCode,
        language,
        stdin: String(testCase.input ?? ""),
        files,
      });

      const executionSucceeded = execution.statusId === 3;

      const passed =
        executionSucceeded &&
        normalizeOutput(execution.output) ===
          normalizeOutput(testCase.expectedOutput);

      results.push({
        index,
        passed,
        status: execution.status,
        time: execution.time,
        memory: execution.memory,

        // Do not expose hidden test-case output.
        actualOutput: testCase.hidden
          ? undefined
          : execution.output,

        error: executionSucceeded
          ? ""
          : execution.error || execution.status,
      });
    } catch (error) {
      console.error(
        `Judge0 test case ${index + 1} failed:`,
        error.message
      );

      return {
        evaluated: false,
        isCorrect: false,
        reason: "RUNNER_ERROR",
        results,
      };
    }
  }

  return {
    evaluated: true,
    isCorrect: results.every((result) => result.passed),
    reason: null,
    results,
    passedCount: results.filter(
      (result) => result.passed
    ).length,
    totalTestCases: results.length,
  };
}

/**
 * POST /api/code-runner/run
 *
 * Request:
 * {
 *   sourceCode,
 *   language,
 *   stdin,
 *   files,
 *   testCases
 * }
 */
const runCode = async (req, res) => {
  try {
    console.log("\n========== RUN CODE API HIT ==========");

    const {
      sourceCode,
      language,
      stdin = "",
      files = [],
    } = req.body;

    if (
      typeof sourceCode !== "string" ||
      !sourceCode.trim() ||
      sourceCode.length > 20000
    ) {
      return res.status(400).json({
        message:
          "Provide code between 1 and 20000 characters.",
      });
    }

    if (!validateLanguage(language)) {
      return res.status(400).json({
        message: "Unsupported language.",
        supportedLanguages: Object.keys(LANGUAGE_IDS),
      });
    }

    if (!Array.isArray(files)) {
      return res.status(400).json({
        message: "Files must be provided as an array.",
      });
    }

    if (typeof stdin !== "string" || stdin.length > 10000) {
      return res.status(400).json({
        message: "Invalid input.",
      });
    }

    // Test-case execution.
    if (Array.isArray(req.body.testCases)) {
      const testCases = req.body.testCases;

      if (
        testCases.length === 0 ||
        testCases.length > 20 ||
        testCases.some(
          (item) =>
            !item ||
            typeof item.expectedOutput !== "string" ||
            (item.input !== undefined &&
              typeof item.input !== "string")
        )
      ) {
        return res.status(400).json({
          message: "Provide 1 to 20 valid test cases.",
        });
      }

      const result = await evaluateCodeWithTestCases({
        sourceCode,
        language,
        testCases,
        files,
      });

      return res
        .status(result.evaluated ? 200 : 502)
        .json(result);
    }

    console.log("Received files:", files);
    console.log("File count:", files.length);

    // Normal code execution.
    const result = await executeJudge0({
      sourceCode,
      language,
      stdin,
      files,
    });

    console.log("Execution status:", result.status);
    console.log("======================================\n");

    return res.status(200).json({
      output: result.output,
      error: result.error,
      status: result.status,
      time: result.time,
      memory: result.memory,
    });
  } catch (error) {
    console.error("Code runner error:", error.message);

    const inputErrorPrefixes = [
      "Provide code",
      "Unsupported language",
      "Invalid program input",
      "Invalid input",
      "You can provide",
      "Invalid file",
      "Total file size",
      "Duplicate file names",
      "Files must be provided",
    ];

    const isInputError = inputErrorPrefixes.some(
      (prefix) => error.message.startsWith(prefix)
    );

    return res.status(isInputError ? 400 : 502).json({
      message: isInputError
        ? error.message
        : "Code execution service is unavailable.",
    });
  }
};

module.exports = {
  runCode,
  executeJudge0,
  evaluateCodeWithTestCases,
};
