
import { useEffect, useRef, useState } from "react";
import Editor from "@monaco-editor/react";

const DEFAULT_CODE = `function App() {
  const [count, setCount] = React.useState(0);

  return (
    <div style={{ padding: "20px", fontFamily: "Arial" }}>
      <h2>React Counter</h2>
      <h3>Count: {count}</h3>

      <button onClick={() => setCount(count + 1)}>
        Increase
      </button>
    </div>
  );
}`;

const ReactCodeRunner = ({ initialCode = DEFAULT_CODE, onCodeChange }) => {
  const iframeRef = useRef(null);

  const [code, setCode] = useState(initialCode);
  useEffect(() => {
  setCode(initialCode || "");
}, [initialCode]);
  const [output, setOutput] = useState("Click Run Code to execute your React code.");
  const [isRunning, setIsRunning] = useState(false);
  const [runtimeReady, setRuntimeReady] = useState(false);

  useEffect(() => {
    const handleMessage = (event) => {
      if (event.source !== iframeRef.current?.contentWindow) return;

      const data = event.data;

      if (data?.type === "REACT_RUNNER_READY") {
        setRuntimeReady(true);
      }

      if (data?.type === "REACT_RUNNER_RESULT") {
        setOutput(data.message);
        setIsRunning(false);
      }
    };

    window.addEventListener("message", handleMessage);

    return () => window.removeEventListener("message", handleMessage);
  }, []);

  const handleCodeChange = (value) => {
    const updatedCode = value || "";
    setCode(updatedCode);
    onCodeChange?.(updatedCode);
  };

  const runCode = () => {
    if (!runtimeReady) {
      setOutput("React runtime is loading. Please try again.");
      return;
    }

    setIsRunning(true);
    setOutput("Running your React code...");

    iframeRef.current?.contentWindow?.postMessage(
      {
        type: "RUN_REACT_CODE",
        code,
      },
      "*"
    );
  };

  const iframeHTML = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8" />

        <script src="https://unpkg.com/@babel/standalone@7.28.5/babel.min.js"><\/script>

        <style>
          body {
            font-family: Arial, sans-serif;
            padding: 12px;
          }

          #error {
            color: #dc2626;
            white-space: pre-wrap;
          }
        </style>
      </head>

      <body>
        <div id="root"></div>
        <div id="error"></div>

        <script type="module">
          import React from "https://esm.sh/react@19.2.8";
          import { createRoot } from "https://esm.sh/react-dom@19.2.8/client";

          const rootElement = document.getElementById("root");
          const errorElement = document.getElementById("error");

          const root = createRoot(rootElement);

          window.addEventListener("error", (event) => {
            errorElement.textContent = event.message || "Runtime error";
            window.parent.postMessage({
              type: "REACT_RUNNER_RESULT",
              message: event.message || "Runtime error"
            }, "*");
          });

          window.addEventListener("message", (event) => {
            if (event.data?.type !== "RUN_REACT_CODE") return;

            errorElement.textContent = "";

            try {
             let studentCode = event.data.code;

studentCode = studentCode
  .replace(
    /^\\s*import\\s+React\\s*,\\s*\\{([^}]+)\\}\\s+from\\s*["']react["'];?\\s*$/gm,
    "const {$1} = React;"
  )
  .replace(
    /^\\s*import\\s+\\{([^}]+)\\}\\s+from\\s*["']react["'];?\\s*$/gm,
    "const {$1} = React;"
  )
  .replace(
    /^\\s*import\\s+(?:React|\\*\\s+as\\s+React)\\s+from\\s*["']react["'];?\\s*$/gm,
    ""
  )
  .replace(/^\\s*export\\s+default\\s+/gm, "");

const transformed = Babel.transform(studentCode, {
  presets: [["react", { runtime: "classic" }]],
  filename: "StudentCode.jsx"
});

              const execute = new Function(
                "React",
                transformed.code + "\\n; return typeof App !== 'undefined' ? App : null;"
              );

              const App = execute(React);

              if (typeof App !== "function") {
                throw new Error(
                  "Please define your React component as function App() {}"
                );
              }

              root.render(React.createElement(App));

              window.parent.postMessage({
                type: "REACT_RUNNER_RESULT",
                message: "Code executed successfully."
              }, "*");

            } catch (error) {
              root.render(null);
              errorElement.textContent = error.message;

              window.parent.postMessage({
                type: "REACT_RUNNER_RESULT",
                message: error.message
              }, "*");
            }
          });

          window.parent.postMessage({
            type: "REACT_RUNNER_READY"
          }, "*");
        </script>
      </body>
    </html>
  `;

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h3 style={styles.heading}>React Code Editor</h3>

        <button
          onClick={runCode}
          disabled={isRunning || !runtimeReady}
          style={{
            ...styles.runButton,
            opacity: isRunning || !runtimeReady ? 0.6 : 1,
          }}
        >
          {isRunning ? "Running..." : "▶ Run Code"}
        </button>
      </div>

      <Editor
        height="350px"
        language="javascript"
        theme="vs-dark"
        value={code}
        onChange={handleCodeChange}
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          automaticLayout: true,
          wordWrap: "on",
          scrollBeyondLastLine: false,
        }}
      />

      <div style={styles.previewSection}>
        <h4>Live Preview</h4>

        <iframe
          ref={iframeRef}
          title="React Code Preview"
          srcDoc={iframeHTML}
          sandbox="allow-scripts"
          style={styles.iframe}
        />
      </div>

      <div style={styles.outputSection}>
        <h4>Execution Output</h4>
        <pre style={styles.output}>{output}</pre>
      </div>
    </div>
  );
};

const styles = {
  container: {
    background: "#111827",
    borderRadius: "10px",
    padding: "16px",
    color: "#fff",
    marginTop: "20px",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "12px",
    gap: "12px",
  },
  heading: {
    margin: 0,
  },
  runButton: {
    background: "#16a34a",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    padding: "10px 18px",
    cursor: "pointer",
    fontWeight: "bold",
  },
  previewSection: {
    marginTop: "20px",
  },
  iframe: {
    width: "100%",
    height: "250px",
    background: "#fff",
    border: "1px solid #374151",
    borderRadius: "6px",
  },
  outputSection: {
    marginTop: "16px",
  },
  output: {
    background: "#030712",
    color: "#d1d5db",
    padding: "12px",
    borderRadius: "6px",
    whiteSpace: "pre-wrap",
    overflowWrap: "anywhere",
    minHeight: "35px",
  },
};

export default ReactCodeRunner;
