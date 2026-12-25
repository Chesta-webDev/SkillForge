
const { chromium } = require("playwright");
const path = require("path");
const fs = require("fs");

const browserEvaluator = {
  name: "BROWSER",

  async evaluate({ sourceCode, question }) {
    let browser;

    try {
      // 1. Validate student code
      if (!sourceCode || typeof sourceCode !== "string") {
        return {
          evaluated: false,
          reason: "React source code is missing.",
          results: [],
          passedCount: 0,
          totalTestCases: 0,
        };
      }

      // 2. Read browser evaluation configuration
      const browserConfig = question?.evaluationConfig?.browser || {};
      const tests = browserConfig.tests || [];

      if (!tests.length) {
        return {
          evaluated: false,
          reason: "No browser test cases configured for this question.",
          results: [],
          passedCount: 0,
          totalTestCases: 0,
        };
      }

      // 3. Locate local Babel runtime
      const babelPath = path.resolve(
        __dirname,
        "../../../client/node_modules/@babel/standalone/babel.min.js"
      );

      if (!fs.existsSync(babelPath)) {
        throw new Error("Local Babel runtime not found.");
      }

      // 4. Launch Chromium
      browser = await chromium.launch({
        headless: true,
        args: ["--disable-dev-shm-usage"],
      });

      const context = await browser.newContext({
        viewport: { width: 1280, height: 800 },
      });

      const page = await context.newPage();

      page.setDefaultTimeout(5000);

      await page.setContent(`
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="UTF-8" />
            <title>SkillForge Browser Evaluation</title>
          </head>
          <body>
            <div id="root"></div>
            <div id="error"></div>
          </body>
        </html>
      `);

      // 5. Load Babel
      await page.addScriptTag({ path: babelPath });

      // 6. Load React and ReactDOM
      await page.evaluate(async () => {
        const ReactModule = await import(
          "https://esm.sh/react@19.2.8"
        );

        const ReactDOMModule = await import(
          "https://esm.sh/react-dom@19.2.8/client"
        );

        window.React = ReactModule.default;
        window.ReactDOM = ReactDOMModule;
      });

      // 7. Normalize imports, compile and render student code
      const renderResult = await page.evaluate((code) => {
        try {
          let studentCode = code;

          // Convert React imports into variables available through React.
          studentCode = studentCode
            .replace(
              /^\s*import\s+React\s*,\s*\{([^}]+)\}\s+from\s*["']react["'];?\s*$/gm,
              "const {$1} = React;"
            )
            .replace(
              /^\s*import\s+\{([^}]+)\}\s+from\s*["']react["'];?\s*$/gm,
              "const {$1} = React;"
            )
            .replace(
              /^\s*import\s+(?:React|\*\s+as\s+React)\s+from\s*["']react["'];?\s*$/gm,
              ""
            )
            .replace(
              /^\s*export\s+default\s+/gm,
              ""
            );

          // Transform JSX using Babel classic runtime.
          const transformed = window.Babel.transform(studentCode, {
            presets: [
              ["react", { runtime: "classic" }],
            ],
            filename: "StudentCode.jsx",
          });

          // Execute the transformed code.
          const execute = new Function(
            "React",
            transformed.code +
              "\n; return typeof App !== 'undefined' ? App : null;"
          );

          const App = execute(window.React);

          if (typeof App !== "function") {
            throw new Error(
              "Please define your component as function App() {}"
            );
          }

          // Render React component.
          const root = window.ReactDOM.createRoot(
            document.getElementById("root")
          );

          root.render(window.React.createElement(App));

          return { success: true };
        } catch (error) {
          return {
            success: false,
            error: error.message,
          };
        }
      }, sourceCode);

      if (!renderResult.success) {
        return {
          evaluated: true,
          isCorrect: false,
          reason: renderResult.error,
          results: tests
            .filter((test) =>
              [
                "ASSERT_TEXT",
                "ASSERT_SELECTOR",
                "ASSERT_VALUE",
                "ASSERT_COUNT",
              ].includes(test.action)
            )
            .map(() => ({
              passed: false,
              message: "React component failed to render.",
            })),
          passedCount: 0,
          totalTestCases: tests.filter((test) =>
            [
              "ASSERT_TEXT",
              "ASSERT_SELECTOR",
              "ASSERT_VALUE",
              "ASSERT_COUNT",
            ].includes(test.action)
          ).length,
        };
      }

      // 8. Wait for initial React render
     
      // 8. Wait until React commits content inside the root element.
      const mountSelector = browserConfig.mountSelector || "#root";

      await page.waitForFunction(
        (selector) => {
          const root = document.querySelector(selector);

          return root && root.childNodes.length > 0;
        },
        mountSelector,
        { timeout: 5000 }
      );


      // 9. Define supported browser actions
      const results = [];

      const assertionActions = [
        "ASSERT_TEXT",
        "ASSERT_SELECTOR",
        "ASSERT_VALUE",
        "ASSERT_COUNT",
      ];

      const supportedActions = [
        ...assertionActions,
        "CLICK",
        "FILL",
      ];

      const assertionCount = tests.filter((test) =>
        assertionActions.includes(test.action)
      ).length;

      if (assertionCount === 0) {
        return {
          evaluated: false,
          reason: "At least one assertion test is required.",
          results: [],
          passedCount: 0,
          totalTestCases: 0,
        };
      }

      // 10. Execute browser tests
      for (const test of tests) {
        const selector = test.selector || "";
        const expected = String(test.expected ?? "");
        const value = String(test.value ?? "");

        if (!supportedActions.includes(test.action)) {
          results.push({
            passed: false,
            message: `Unsupported browser action: ${test.action}`,
          });
          continue;
        }

        try {
          switch (test.action) {
           case "ASSERT_TEXT": {
  let passed = false;
  let actual = "";

  try {
    await page.waitForFunction(
      ({ selector, expected }) => {
        const element = document.querySelector(selector);

        return element?.innerText?.includes(expected) || false;
      },
      { selector, expected },
      { timeout: 5000 }
    );

    actual = await page.locator(selector).innerText();
    passed = true;
  } catch (error) {
    actual = await page.locator(selector).count()
      ? await page.locator(selector).innerText()
      : "Element not found";
  }

  results.push({
    passed,
    message: passed
      ? "Expected text found."
      : `Expected "${expected}", but found "${actual}".`,
  });

  break;
}

            case "ASSERT_SELECTOR": {
              const count = await page.locator(selector).count();
              const passed = count > 0;

              results.push({
                passed,
                message: passed
                  ? "Expected element found."
                  : "Expected element was not found.",
              });

              break;
            }

           case "CLICK": {
  await page.locator(selector).click();

  // Wait for React to process the click and update the DOM.
  await page.waitForTimeout(100);

  break;
}

            case "FILL": {
              await page.locator(selector).fill(value);

              // Successful actions do not earn marks.
              break;
            }

            case "ASSERT_VALUE": {
              const actual = await page.locator(selector).inputValue();
              const passed = actual === expected;

              results.push({
                passed,
                message: passed
                  ? "Input value matched."
                  : "Input value did not match.",
              });

              break;
            }

            case "ASSERT_COUNT": {
              const actual = await page.locator(selector).count();
              const passed = actual === Number(expected);

              results.push({
                passed,
                message: passed
                  ? "Element count matched."
                  : "Element count did not match.",
              });

              break;
            }
          }
        } catch (error) {
          results.push({
            passed: false,
            message: error.message || "Browser test failed.",
          });
        }
      }

      // 11. Calculate evaluation result
      const passedCount = results.filter(
        (result) => result.passed
      ).length;

      return {
        evaluated: true,
        isCorrect:
          results.length > 0 && passedCount === results.length,
        reason: "Browser evaluation completed.",
        results,
        passedCount,
        totalTestCases: results.length,
      };
    } catch (error) {
      console.error("BROWSER evaluator error:", error);

      return {
        evaluated: false,
        reason: error.message || "Browser evaluation failed.",
        results: [],
        passedCount: 0,
        totalTestCases: 0,
      };
    } finally {
      if (browser) {
        await browser.close().catch(() => {});
      }
    }
  },
};

module.exports = browserEvaluator;
