
import initSqlJs from "sql.js";
import sqlWasm from "sql.js/dist/sql-wasm.wasm?url";
import * as Babel from "@babel/standalone";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Editor from "@monaco-editor/react";
import "./InitialAssessment.css";
import API_BASE from "../../config/api.js";


const DURATION_SECONDS = 30 * 60;
const DRAFT_KEY = "skillforgeInitialAssessmentDraft";
const STARTED_AT_KEY = "skillforgeAssessmentStartedAt";

const STAGES = [
  { type: "CONCEPT", title: "Concept Knowledge", description: "Choose the most accurate answer about this concept." },
  { type: "OUTPUT", title: "Output Prediction", description: "Read the code and predict its output." },
  { type: "CODING", title: "Coding Challenge", description: "Write a working solution in the code editor." },
  { type: "DEBUG", title: "Debugging", description: "Identify the bug or fix the code." },
  { type: "EXPLANATION", title: "Explanation", description: "Explain the concept or reasoning in your own words." },
  { type: "MODIFICATION", title: "Code Modification", description: "Modify the solution according to the requirement." },
];

function normalizeType(value) {
  return String(value || "").trim().toUpperCase();
}

function decodeHtmlEntities(value) {
  return String(value ?? "")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) =>
      String.fromCodePoint(parseInt(hex, 16))
    )
    .replace(/&#(\d+);/g, (_, decimal) =>
      String.fromCodePoint(Number(decimal))
    )
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">");
}

function getOptionText(option) {
  if (option == null) return "";

  if (typeof option !== "object") {
    return decodeHtmlEntities(option);
  }

  return decodeHtmlEntities(
    option.text ??
      option.optionText ??
      option.content ??
      option.description ??
      option.value ??
      option.answer ??
      option.label ??
      option.option ??
      ""
  );
}

function getOptionValue(option) {
  if (option == null) return "";

  if (typeof option !== "object") {
    return decodeHtmlEntities(option);
  }

  return decodeHtmlEntities(
    option.value ??
      option.optionValue ??
      option.id ??
      option.label ??
      option.option ??
      ""
  );
}

function getQuestionId(question) {
  return String(question?._id || question?.id || "");
}

function getCurrentUserId() {
  try {
    const user = JSON.parse(localStorage.getItem("skillforgeUser") || "null");
    return String(user?.id || user?._id || user?.userId || "");
  } catch {
    return "";
  }
}

function getLanguage(skill) {
  const value = String(skill || "").toLowerCase();

  if (value.includes("node")) return "nodejs";
  if (value.includes("python")) return "python";
if (value.includes("c++") || value.includes("cpp")) return "cpp";
if (value.includes("sql")) return "sql";
  if (value.includes("java") && !value.includes("javascript")) {
    return "java";
  }

  return "javascript";
}

async function apiRequest(path, options = {}) {
  const token = localStorage.getItem("skillforgeToken");

  if (!token) {
    throw new Error("Please log in before starting the assessment.");
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.message || data.error || `Request failed (${response.status}).`
    );
  }

  return data;
}

function InitialAssessment() {
  const navigate = useNavigate();
  const location = useLocation();
  const runFrameRef = useRef(null);
  const submittingRef = useRef(false);
const assessmentContainerRef = useRef(null);

const [isLocked, setIsLocked] = useState(false);
const [lockReason, setLockReason] = useState("");
  const [skill, setSkill] = useState("");
  const [questions, setQuestions] = useState({});
  const [stageIndex, setStageIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(DURATION_SECONDS);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [started, setStarted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [assessmentId, setAssessmentId] = useState("");
const [nodeFiles, setNodeFiles] = useState([
  {
    name: "notes.txt",
    content: "hello skillforge",
  },
]);
  const [runOutput, setRunOutput] = useState("");
  const [running, setRunning] = useState(false);
  const [previewHtml, setPreviewHtml] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const previewFrameRef = useRef(null);
  const [previewSandbox, setPreviewSandbox] = useState("");
const [sqlResults, setSqlResults] = useState([]);
const [sqlError, setSqlError] = useState("");
const [sqlReady, setSqlReady] = useState(false);
const lockAssessment = useCallback((reason) => {
  if (!started || submittingRef.current) return;

  setIsLocked(true);
  setLockReason(reason);

  if (assessmentId) {
    localStorage.setItem(
      `skillforgeAssessmentLocked:${assessmentId}`,
      "true"
    );
  }
}, [started, assessmentId]);
const sqlDbRef = useRef(null);
  const currentStage = STAGES[stageIndex];
  const currentQuestion = questions[currentStage?.type] || {};
  const currentAnswer = answers[currentStage?.type] || {};
  const language = getLanguage(skill);

  const attemptedCount = useMemo(() => {
    return STAGES.filter((stage) => {
      const answer = answers[stage.type] || {};

      return (
        answer.selectedOption !== undefined ||
        Boolean(String(answer.text || "").trim()) ||
        Boolean(String(answer.code || "").trim())
      );
    }).length;
  }, [answers]);

  const updateAnswer = useCallback((type, field, value) => {
    setAnswers((previous) => ({
      ...previous,
      [type]: {
        ...(previous[type] || {}),
        [field]: value,
      },
    }));
  }, []);
useEffect(() => {
  if (!started || submitting || isLocked) return undefined;

  // Detect tab switching
  const handleVisibilityChange = () => {
    if (document.hidden) {
      lockAssessment(
        "You switched away from the assessment tab."
      );
    }
  };

  // Detect leaving browser window
  const handleBlur = () => {
    lockAssessment(
      "You left the assessment window."
    );
  };

  // Block common keyboard shortcuts where possible
  const handleKeyDown = (event) => {
    const key = event.key.toLowerCase();

    const blocked =
      (event.ctrlKey &&
        ["t", "n", "w", "tab"].includes(key)) ||
      (event.ctrlKey && event.shiftKey && key === "n") ||
      (event.altKey && key === "tab");

    if (blocked) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  };

  // Detect fullscreen exit
  const handleFullscreenChange = () => {
    if (!document.fullscreenElement) {
      lockAssessment(
        "You exited fullscreen mode."
      );
    }
  };

  document.addEventListener(
    "visibilitychange",
    handleVisibilityChange
  );

  window.addEventListener("blur", handleBlur);

  window.addEventListener(
    "keydown",
    handleKeyDown,
    true
  );

  document.addEventListener(
    "fullscreenchange",
    handleFullscreenChange
  );

  return () => {
    document.removeEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    window.removeEventListener("blur", handleBlur);

    window.removeEventListener(
      "keydown",
      handleKeyDown,
      true
    );

    document.removeEventListener(
      "fullscreenchange",
      handleFullscreenChange
    );
  };

}, [started, submitting, isLocked, lockAssessment]);
  useEffect(() => {
    let active = true;

    async function loadQuestions() {
      setLoading(true);
      setError("");

      try {
                if (location.state?.companyMode) {
          const companyData = location.state;

          if (
            !companyData.assessmentId ||
            !companyData.invitationId ||
            !Array.isArray(companyData.questions) ||
            !companyData.questions.length
          ) {
            throw new Error("Invalid company assessment data.");
          }

          const companyQuestions = Object.fromEntries(
            companyData.questions.map((question) => [
              normalizeType(
                question.stage || question.type || question.category
              ),
              question,
            ])
          );

          const missingStages = STAGES.filter(
            (stage) => !companyQuestions[stage.type]
          );

          if (missingStages.length) {
            throw new Error(
              `Company assessment is missing stages: ${missingStages
                .map((stage) => stage.type)
                .join(", ")}`
            );
          }

          if (!active) return;

          const duration = Number(
            companyData.durationSeconds || DURATION_SECONDS
          );

          const elapsed = companyData.startedAt
            ? Math.floor(
                (Date.now() - new Date(companyData.startedAt).getTime()) /
                  1000
              )
            : 0;
const companyAssessmentId = String(companyData.assessmentId);
const companyDraftKey =
  `skillforgeCompanyAssessmentDraft:${companyAssessmentId}`;

let restoredAnswers = {};
let restoredStageIndex = 0;

try {
  const savedRaw = localStorage.getItem(companyDraftKey);

  if (savedRaw) {
    const saved = JSON.parse(savedRaw);

    if (
      String(saved.assessmentId) === companyAssessmentId &&
      String(saved.userId) === getCurrentUserId()
    ) {
      restoredAnswers = saved.answers || {};
      restoredStageIndex = Math.min(
        Math.max(Number(saved.stageIndex) || 0, 0),
        STAGES.length - 1
      );
    }
  }
} catch {
  localStorage.removeItem(companyDraftKey);
}

setSkill(companyData.skill);
setQuestions(companyQuestions);
setAssessmentId(companyAssessmentId);
setAnswers(restoredAnswers);
setStageIndex(restoredStageIndex);
setTimeLeft(Math.max(0, duration - elapsed));
setStarted(true);

          return;
        }
        const skillData = await apiRequest("/api/skills");
        const selectedSkill = skillData?.skill?.skill;

        if (!selectedSkill) {
          throw new Error(
            "No selected skill found. Complete Skill Selection first."
          );
        }

        const questionData = await apiRequest(
          `/api/assessment/questions?skill=${encodeURIComponent(selectedSkill)}`
        );

        const pool = Array.isArray(questionData?.questions)
          ? questionData.questions
          : [];

        if (!pool.length) {
          throw new Error(
            `No questions were returned for ${selectedSkill}. Check the MongoDB question records.`
          );
        }

        const selectedQuestions = {};

        const isCodeQuestion = (question) => {
          const options = Array.isArray(question.options) ? question.options : [];
          const testCases = Array.isArray(question.testCases) ? question.testCases : [];

          return (
            options.length === 0 &&
            (testCases.length > 0 ||
              Boolean(question.starterCode) ||
              Boolean(question.code) ||
              Boolean(question.description) ||
              Boolean(question.modificationPrompt))
          );
        };

        const isMcqQuestion = (question) =>
          Array.isArray(question.options) && question.options.length > 0;

        for (const stage of STAGES) {
          const candidates = pool.filter(
            (question) =>
              normalizeType(question.stage || question.type || question.category) ===
              stage.type
          );

          if (stage.type === "CODING") {
            selectedQuestions[stage.type] =
              candidates.find(isCodeQuestion) || null;
          } else if (["DEBUG", "MODIFICATION"].includes(stage.type)) {
            selectedQuestions[stage.type] =
              candidates.find(isCodeQuestion) ||
              candidates.find(isMcqQuestion) ||
              null;
          } else if (stage.type === "EXPLANATION") {
            selectedQuestions[stage.type] = candidates[0] || null;
          } else {
            selectedQuestions[stage.type] =
              candidates.find(isMcqQuestion) || null;
          }
        }

        const missingStages = STAGES.filter(
          (stage) => !selectedQuestions[stage.type]
        );

        if (missingStages.length) {
          throw new Error(
            `No existing database question was found for: ${missingStages
              .map((stage) => stage.title)
              .join(", ")}.`
          );
        }

        const ids = STAGES.map((stage) =>
          getQuestionId(selectedQuestions[stage.type])
        );

        if (ids.some((id) => !id) || new Set(ids).size !== ids.length) {
          throw new Error(
            "Each assessment stage must have a distinct question with a valid ID."
          );
        }

        if (!active) return;

        setSkill(selectedSkill);
        setQuestions(selectedQuestions);
       if (location.state?.companyMode) {
  return;
}
        const savedRaw = localStorage.getItem(DRAFT_KEY);
        const currentUserId = getCurrentUserId();

        if (!savedRaw) return;

        try {
          const saved = JSON.parse(savedRaw);

          const validDraft =
            Boolean(currentUserId) &&
            Boolean(saved.userId) &&
            String(saved.userId) === currentUserId &&
            saved.skill === selectedSkill &&
            saved.mode === "six-stage-v1" &&
            Boolean(saved.assessmentId) &&
            Number(saved.startedAt) > 0;

          if (!validDraft) {
            clearAssessmentDraft();
            return;
          }

          const elapsed = Math.floor(
            (Date.now() - Number(saved.startedAt)) / 1000
          );

          if (elapsed >= DURATION_SECONDS) {
            clearAssessmentDraft();
            return;
          }

          setAnswers(saved.answers || {});
          setStageIndex(
            Math.min(
              Math.max(Number(saved.stageIndex) || 0, 0),
              STAGES.length - 1
            )
          );
          setAssessmentId(String(saved.assessmentId));
          setTimeLeft(Math.max(0, DURATION_SECONDS - elapsed));
const wasLocked =
  localStorage.getItem(
    `skillforgeAssessmentLocked:${saved.assessmentId}`
  ) === "true";

if (wasLocked) {
  setIsLocked(true);
  setLockReason(
    "Your previous assessment session was locked due to a security violation."
  );
}
          localStorage.setItem(STARTED_AT_KEY, String(saved.startedAt));
          localStorage.setItem("skillforgeAssessmentId", String(saved.assessmentId));
          localStorage.setItem("skillforgeAssessmentOwnerId", currentUserId);

          setStarted(true);
        } catch {
          clearAssessmentDraft();
        }
      } catch (err) {
        if (active) setError(err.message || "Unable to load the assessment.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadQuestions();

    return () => {
      active = false;
    };
  }, []);

  function clearAssessmentDraft() {
    localStorage.removeItem(DRAFT_KEY);
    localStorage.removeItem(STARTED_AT_KEY);
    localStorage.removeItem("skillforgeAssessmentId");
    localStorage.removeItem("skillforgeAssessmentOwnerId");
  }
useEffect(() => {
  if (!started || !skill || !assessmentId) return;

  const timer = setInterval(() => {
    setTimeLeft((previous) => Math.max(0, previous - 1));
  }, 1000);

  return () => clearInterval(timer);
}, [started, submitting]);


  useEffect(() => {
    if (!started || !skill || !assessmentId) return;

    const userId = getCurrentUserId();
    if (!userId) return;

    const startedAt =
      Number(localStorage.getItem(STARTED_AT_KEY)) || Date.now();

    localStorage.setItem(STARTED_AT_KEY, String(startedAt));
    localStorage.setItem("skillforgeAssessmentId", String(assessmentId));
    localStorage.setItem("skillforgeAssessmentOwnerId", userId);

    localStorage.setItem(
      DRAFT_KEY,
      JSON.stringify({
        mode: "six-stage-v1",
        userId,
        skill,
        answers,
        stageIndex,
        startedAt,
        assessmentId: String(assessmentId),
      })
    );
  }, [started, skill, answers, stageIndex, assessmentId]);



useEffect(() => {
  if (!location.state?.companyMode) return;
  if (!started || submitting || !assessmentId) return;

  const userId = getCurrentUserId();
  if (!userId) return;

  const companyDraftKey =
    `skillforgeCompanyAssessmentDraft:${assessmentId}`;

  localStorage.setItem(
    companyDraftKey,
    JSON.stringify({
      assessmentId: String(assessmentId),
      userId,
      answers,
      stageIndex,
      savedAt: Date.now(),
    })
  );
}, [
  location.state?.companyMode,
  started,
  submitting,
  assessmentId,
  answers,
  stageIndex,
]);

  useEffect(() => {
  function handleRunnerMessage(event) {
    if (event.source !== runFrameRef.current?.contentWindow) return;

    if (event.data?.source !== "skillforge-runner") return;

    setRunOutput(event.data.output || "Program executed without output.");

    if (event.data.done) {
      setRunning(false);
    }
  }

  window.addEventListener("message", handleRunnerMessage);

  return () => {
    window.removeEventListener("message", handleRunnerMessage);
  };
}, []);

  const formatTime = (seconds) =>
    `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(
      seconds % 60
    ).padStart(2, "0")}`;

  async function startAssessment() {
   setError("");
console.log("Browser:", navigator.userAgent);
console.log("Document fullscreen enabled:", document.fullscreenEnabled);
console.log(
  "Container:",
  document.querySelector(".assessment-page")
);
console.log(
  "Fullscreen function:",
  typeof document.querySelector(".assessment-page")?.requestFullscreen
);
if (submittingRef.current) return;

try {
  const assessmentElement = document.querySelector(
    ".assessment-page"
  );

  if (!assessmentElement) {
    throw new Error("Assessment container not found.");
  }

  if (typeof assessmentElement.requestFullscreen !== "function") {
    throw new Error("Fullscreen API is unavailable.");
  }

  await assessmentElement.requestFullscreen();

  console.log("Fullscreen activated:", document.fullscreenElement);

} catch (error) {
  console.error("Fullscreen Error:", error);

  setError(
    `Fullscreen failed: ${error.name} - ${error.message}`
  );
  return;
}

    const userId = getCurrentUserId();

    if (!userId) {
      setError("Your login session is missing. Please log in again.");
      navigate("/login");
      return;
    }

    try {
      setStarted(false);
      setAssessmentId("");
      setAnswers({});
      setStageIndex(0);
      setTimeLeft(DURATION_SECONDS);

     if (!location.state?.companyMode) {
if (location.state?.companyMode) {
  localStorage.removeItem(
    `skillforgeCompanyAssessmentDraft:${assessmentId}`
  );
} else {
  clearAssessmentDraft();
  localStorage.removeItem("skillforgeInitialAssessmentSubmission");
}
}

      const questionIds = STAGES.map((stage) =>
        getQuestionId(questions[stage.type])
      );

      if (
        questionIds.some((id) => !id) ||
        new Set(questionIds).size !== questionIds.length
      ) {
        throw new Error(
          "Assessment questions are incomplete or contain duplicate IDs. Please reload and try again."
        );
      }

      const data = await apiRequest("/api/assessment/start", {
        method: "POST",
        body: JSON.stringify({ skill, questionIds }),
      });

      const id = String(
        data.assessmentId || data.assessment?._id || data._id || ""
      );

      if (!id) throw new Error("The backend did not return an assessment ID.");

      const startedAt = Date.now();

      setAssessmentId(id);
      setAnswers({});
      setStageIndex(0);
      setTimeLeft(DURATION_SECONDS);

      localStorage.setItem(STARTED_AT_KEY, String(startedAt));
      localStorage.setItem("skillforgeAssessmentId", id);
      localStorage.setItem("skillforgeAssessmentOwnerId", userId);

      localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({
          mode: "six-stage-v1",
          userId,
          skill,
          answers: {},
          stageIndex: 0,
          startedAt,
          assessmentId: id,
        })
      );

      setStarted(true);
    } catch (err) {
      setError(err.message || "Could not start the assessment.");
    }
  }

  async function finishAssessment(timedOut = false) {
    if (submittingRef.current || !assessmentId) return;

    if (!timedOut && !window.confirm("Submit your initial assessment?")) {
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    setError("");

    try {
      const submittedQuestions = STAGES.map((stage) => {
        const question = questions[stage.type] || {};
        const answer = answers[stage.type] || {};
        const questionId = getQuestionId(question);

        let selectedAnswer = "";
        let selectedOption = null;

        if (Number.isInteger(answer.selectedOption)) {
          const options = Array.isArray(question.options) ? question.options : [];
          selectedOption = answer.selectedOption;

          const option = options[selectedOption];

          if (option !== undefined && option !== null) {
            selectedAnswer = getOptionValue(option) || getOptionText(option);
          }
        }

        const submittedCode =
          stage.type === "MODIFICATION"
            ? answer.modifiedCode ?? answer.code ?? ""
            : answer.code ?? "";

        return {
          questionId,
          stage: stage.type,
          selectedOption,
          selectedAnswer,
          answerText: String(answer.text ?? ""),
          submittedCode: String(submittedCode),
          timeTaken: 0,
        };
      });

      const result = await apiRequest("/api/assessment/submit", {
        method: "POST",
        body: JSON.stringify({
          assessmentId,
          skill,
          timedOut,
          answers: submittedQuestions,
        }),
      });

      clearAssessmentDraft();
      localStorage.removeItem("skillforgeInitialAssessmentSubmission");

   navigate("/AssessmentResult", {
  state: {
    assessmentId,
    skill,
    result,
    companyMode: Boolean(location.state?.companyMode),
    invitationId: location.state?.invitationId || null,
  },
});
    } catch (err) {
      setError(err.message || "Could not submit your assessment.");
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  useEffect(() => {
    if (started && timeLeft === 0 && !submitting) {
      finishAssessment(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, started, submitting]);

  function runJavaScript() {
    if (running) return;

    if (language !== "javascript") {
      setRunOutput(
        `Browser execution is enabled only for JavaScript here. ${language} requires a secure backend code runner.`
      );
      return;
    }

    setRunOutput("");
    setRunning(true);

    const code = String(currentAnswer.code || "");
    const escapedCode = JSON.stringify(code);

    const srcDoc = `
      <!doctype html>
      <html>
        <body>
          <script>
            (() => {
              const send = (output, done = false) => {
                parent.postMessage({
                  source: "skillforge-runner",
                  output: String(output),
                  done
                }, "*");
              };

              console.log = (...args) => {
                send(args.map(value => {
                  try {
                    return typeof value === "object"
                      ? JSON.stringify(value)
                      : String(value);
                  } catch {
                    return String(value);
                  }
                }).join(" "));
              };

              console.error = (...args) => {
                send("Error: " + args.map(String).join(" "));
              };

              try {
                const userCode = ${escapedCode};
                const run = new Function(userCode);
                const result = run();

                if (result !== undefined) {
                  send("Result: " + String(result));
                }

                send("Execution finished.", true);
              } catch (error) {
                send(error.name + ": " + error.message, true);
              }
            })();
          <\/script>
        </body>
      </html>
    `;

    if (runFrameRef.current) {
      runFrameRef.current.srcdoc = srcDoc;
    } else {
      setRunning(false);
      setRunOutput("Unable to start the code runner.");
    }
  }


async function runNodeJS() {
  if (running) return;

  const code = String(currentAnswer.code || "");

  if (!code.trim()) {
    setRunOutput("Write your Node.js code before running.");
    return;
  }

  const isHttpServer =
    /require\s*\(\s*["']http["']\s*\)/.test(code) &&
    /createServer\s*\(/.test(code) &&
    /\.listen\s*\(/.test(code);

  if (isHttpServer) {
    setShowPreview(false);
    runNodeHttpPreview();
    return;
  }

  setRunning(true);
  setShowPreview(false);
  setRunOutput("Executing Node.js code...");
console.log("Node files being sent:", nodeFiles);
  try {
    const result = await apiRequest("/api/code-runner/run", {
      method: "POST",
      body: JSON.stringify({
        sourceCode: code,
        language: "nodejs",
        stdin: "",
        files: nodeFiles,
      }),
    });

    const output = String(result.output || "").trim();
    const executionError = String(result.error || "").trim();

    setRunOutput(
      [
        `Status: ${result.status || "Completed"}`,
        output ? `Output:\n${output}` : "",
        executionError ? `Error:\n${executionError}` : "",
        result.time != null ? `Execution Time: ${result.time}s` : "",
        result.memory != null ? `Memory: ${result.memory} KB` : "",
      ]
        .filter(Boolean)
        .join("\n\n") || "Program executed without output."
    );
  } catch (error) {
    setRunOutput(`Node.js execution failed: ${error.message}`);
  } finally {
    setRunning(false);
  }
}

async function runPython() {
  if (running) return;

  const code = String(currentAnswer.code || "");

  if (!code.trim()) {
    setRunOutput("Write your Python code before running.");
    return;
  }

  setRunning(true);
  setRunOutput("Executing Python code...");

  try {
    const result = await apiRequest("/api/code-runner/run", {
      method: "POST",
      body: JSON.stringify({
        sourceCode: code,
        language: "python",
        stdin: "",
        files: [],
      }),
    });

    const output =
      result.output ||
      result.stderr ||
      result.compileOutput ||
      "Program executed with no output.";

    setRunOutput(
      `${result.status?.description || "Execution completed"}\n\n${output}` +
      (result.time ? `\n\nExecution Time: ${result.time}s` : "") +
      (result.memory ? `\nMemory: ${result.memory} KB` : "")
    );
  } catch (error) {
    setRunOutput(`Python execution failed: ${error.message}`);
  } finally {
    setRunning(false);
  }
}

async function runJava() {
  if (running) return;

  const code = String(currentAnswer.code || "");

  if (!code.trim()) {
    setRunOutput("Write your Java code before running.");
    return;
  }

  setRunning(true);
  setRunOutput("Compiling and executing Java code...");

  try {
    const result = await apiRequest("/api/code-runner/run", {
      method: "POST",
      body: JSON.stringify({
        sourceCode: code,
        language: "java",
        stdin: "",
        files: [],
      }),
    });

    const output =
      result.output ||
      result.stderr ||
      result.compileOutput ||
      "Program executed with no output.";

    setRunOutput(
      `${result.status?.description || "Execution completed"}\n\n${output}` +
      (result.time ? `\n\nExecution Time: ${result.time}s` : "") +
      (result.memory ? `\nMemory: ${result.memory} KB` : "")
    );
  } catch (error) {
    setRunOutput(`Java execution failed: ${error.message}`);
  } finally {
    setRunning(false);
  }
}
async function runCpp() {
  if (running) return;

  const code = String(currentAnswer.code || "");

  if (!code.trim()) {
    setRunOutput("Write your C++ code before running.");
    return;
  }

  setRunning(true);
  setShowPreview(false);
  setRunOutput("Compiling and executing C++ code...");

  try {
    const result = await apiRequest("/api/code-runner/run", {
      method: "POST",
      body: JSON.stringify({
        sourceCode: code,
        language: "cpp",
        stdin: "",
        files: [],
      }),
    });

    const output = String(result.output || "").trim();
    const executionError = String(result.error || "").trim();

    setRunOutput(
      [
        `Status: ${result.status || "Completed"}`,
        output ? `Output:\n${output}` : "",
        executionError ? `Error:\n${executionError}` : "",
        result.time != null
          ? `Execution Time: ${result.time}s`
          : "",
        result.memory != null
          ? `Memory: ${result.memory} KB`
          : "",
      ]
        .filter(Boolean)
        .join("\n\n") || "Program executed without output."
    );
  } catch (error) {
    setRunOutput(`C++ execution failed: ${error.message}`);
  } finally {
    setRunning(false);
  }
}

async function runSqlCode() {
    if (running) return;

    const code = String(currentAnswer.code || "");

    if (!code.trim()) {
      setRunOutput("Write your SQL query before running.");
      setSqlResults([]);
      setSqlError("");
      return;
    }

    setRunning(true);
    setSqlResults([]);
    setSqlError("");
    setRunOutput("Executing SQLite query...");

    try {
      const db = await initializeSqlDatabase();
      const results = db.exec(code);

      if (results.length > 0) {
        setSqlResults(results);
        setRunOutput(
          `${results.length} SQL result set(s) returned successfully.`
        );
      } else {
        setRunOutput("SQL query executed successfully. No rows returned.");
      }
    } catch (error) {
      setSqlError(error.message);
      setRunOutput("SQL execution failed.");
    } finally {
      setRunning(false);
    }
  }

async function initializeSqlDatabase() {
  if (sqlDbRef.current) return sqlDbRef.current;

  setRunOutput("Initializing SQLite database...");

  const SQL = await initSqlJs({
    locateFile: () => sqlWasm,
  });

  const db = new SQL.Database();

  db.run(`
    CREATE TABLE employees (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      department TEXT,
      salary INTEGER
    );
  `);

  db.run(`
    INSERT INTO employees (name, department, salary)
    VALUES
      ('Aarav', 'IT', 60000),
      ('Priya', 'HR', 45000),
      ('Rahul', 'IT', 80000),
      ('Neha', 'Finance', 55000),
      ('Karan', 'HR', 70000),
      ('Simran', 'Finance', 80000),
      ('Rohit', 'IT', 60000);
  `);

  sqlDbRef.current = db;
  return db;
}
function runMongoShellPreview() {
  if (running) return;

  const code = String(currentAnswer.code || "");

  if (!code.trim()) {
    setRunOutput("Write your MongoDB commands before running.");
    return;
  }

  setRunning(true);
  setShowPreview(false);
setRunOutput("Preparing MongoDB / Mongoose simulator...");

  const escapedCode = JSON.stringify(code);

  const srcDoc = `
    <!doctype html>
    <html>
    <body>
      <script>
        (async () => {
          window.onerror = function (message, source, line, column, error) {
  parent.postMessage({
    source: "skillforge-runner",
    output: "Simulator Error: " + message +
      " | Line: " + line,
    done: true
  }, "*");

  return true;
};

window.onunhandledrejection = function (event) {
  parent.postMessage({
    source: "skillforge-runner",
    output: "Promise Error: " +
      (event.reason?.message || String(event.reason)),
    done: true
  }, "*");
};
          const userCode = ${escapedCode};
          const output = [];
          const collections = {};
          let idCounter = 1;

          const clone = (value) =>
            value === undefined
              ? undefined
              : JSON.parse(JSON.stringify(value));

          const print = (value) => {
            output.push(
              typeof value === "string"
                ? value
                : JSON.stringify(value, null, 2)
            );
          };

          const matches = (document, query = {}) => {
            return Object.entries(query).every(([key, expected]) => {
              const actual = document[key];

              if (
                expected &&
                typeof expected === "object" &&
                !Array.isArray(expected)
              ) {
                return Object.entries(expected).every(([operator, value]) => {
                  if (operator === "$gt") return actual > value;
                  if (operator === "$gte") return actual >= value;
                  if (operator === "$lt") return actual < value;
                  if (operator === "$lte") return actual <= value;
                  if (operator === "$ne") return actual !== value;
                  if (operator === "$in") return value.includes(actual);
                  return actual === value;
                });
              }

              return actual === expected;
            });
          };

          // -------------------------------
          // MONGODB SHELL SIMULATOR
          // -------------------------------

          function getCollection(name) {
            if (!collections[name]) collections[name] = [];

            const documents = collections[name];

            function makeCursor(query = {}) {
              let results = documents.filter(doc => matches(doc, query));
              let maxItems = Infinity;

              const cursor = {
                sort(order = {}) {
                  const entries = Object.entries(order);

                  results.sort((a, b) => {
                    for (const [key, direction] of entries) {
                      if (a[key] < b[key]) return -1 * direction;
                      if (a[key] > b[key]) return 1 * direction;
                    }
                    return 0;
                  });

                  return cursor;
                },

                limit(count) {
                  maxItems = count;
                  return cursor;
                },

                skip(count) {
                  results = results.slice(count);
                  return cursor;
                },

                toArray() {
                  return clone(results.slice(0, maxItems));
                },

                forEach(callback) {
                  results.slice(0, maxItems).forEach(callback);
                },

                count() {
                  return results.length;
                }
              };

              return cursor;
            }

            return {
              insertOne(document) {
                const inserted = clone(document);
                inserted._id = inserted._id || "doc_" + idCounter++;
                documents.push(inserted);

                return {
                  acknowledged: true,
                  insertedId: inserted._id
                };
              },

              insertMany(items) {
                const insertedIds = {};

                items.forEach((item, index) => {
                  const inserted = clone(item);
                  inserted._id = inserted._id || "doc_" + idCounter++;
                  documents.push(inserted);
                  insertedIds[index] = inserted._id;
                });

                return {
                  acknowledged: true,
                  insertedCount: items.length,
                  insertedIds
                };
              },

              find(query = {}) {
                return makeCursor(query);
              },

              findOne(query = {}) {
                const result = documents.find(doc => matches(doc, query));
                return clone(result || null);
              },

              updateOne(query, update) {
                const document = documents.find(doc => matches(doc, query));

                if (!document) {
                  return {
                    acknowledged: true,
                    matchedCount: 0,
                    modifiedCount: 0
                  };
                }

                const changes = update.$set || update;

                Object.entries(changes).forEach(([key, value]) => {
                  if (key.startsWith("$")) return;
                  document[key] = clone(value);
                });

                if (update.$inc) {
                  Object.entries(update.$inc).forEach(([key, value]) => {
                    document[key] = (document[key] || 0) + value;
                  });
                }

                if (update.$unset) {
                  Object.keys(update.$unset).forEach(key => {
                    delete document[key];
                  });
                }

                return {
                  acknowledged: true,
                  matchedCount: 1,
                  modifiedCount: 1
                };
              },

              deleteOne(query = {}) {
                const index = documents.findIndex(doc => matches(doc, query));

                if (index === -1) {
                  return { acknowledged: true, deletedCount: 0 };
                }

                documents.splice(index, 1);
                return { acknowledged: true, deletedCount: 1 };
              },

              deleteMany(query = {}) {
                const before = documents.length;
                const remaining = documents.filter(
                  doc => !matches(doc, query)
                );

                documents.splice(0, documents.length, ...remaining);

                return {
                  acknowledged: true,
                  deletedCount: before - documents.length
                };
              },

              countDocuments(query = {}) {
                return documents.filter(doc => matches(doc, query)).length;
              },

              drop() {
                const existed = Boolean(collections[name]);
                delete collections[name];
                return existed;
              }
            };
          }

          const db = new Proxy(
            { getCollection },
            {
              get(target, property) {
                if (property in target) return target[property];
                if (typeof property === "symbol") return undefined;
                return getCollection(String(property));
              }
            }
          );

          // -------------------------------
          // MONGOOSE SIMULATOR
          // -------------------------------

          function createQuery(executor) {
            let sortOptions = {};
            let limitValue = Infinity;
            let skipValue = 0;
            let selectedFields = "";

            const query = {
              sort(options = {}) {
                sortOptions = options;
                return query;
              },

              limit(value) {
                limitValue = value;
                return query;
              },

              skip(value) {
                skipValue = value;
                return query;
              },

              select(fields) {
                selectedFields = fields;
                return query;
              },

              lean() {
                return query;
              },

              async exec() {
                let result = await executor();

                if (Array.isArray(result)) {
                  if (Object.keys(sortOptions).length) {
                    result.sort((a, b) => {
                      for (const [key, direction] of Object.entries(sortOptions)) {
                        if (a[key] < b[key]) return -1 * direction;
                        if (a[key] > b[key]) return 1 * direction;
                      }
                      return 0;
                    });
                  }

                  result = result.slice(skipValue, skipValue + limitValue);

                  if (selectedFields) {
                    const fields = selectedFields
                      .split(/\\s+/)
                      .filter(Boolean);

                    result = result.map(item => {
                      const selected = {};

                      fields.forEach(field => {
                        if (field.startsWith("-")) {
                          return;
                        }

                        if (item[field] !== undefined) {
                          selected[field] = item[field];
                        }
                      });

                      return selected;
                    });
                  }
                }

                return clone(result);
              },

              then(resolve, reject) {
                return query.exec().then(resolve, reject);
              },

              catch(reject) {
                return query.exec().catch(reject);
              }
            };

            return query;
          }

          const mongooseData = {
            users: [
              { _id: "user_1", name: "Aarav", email: "aarav@example.com", age:22, isActive: true },
              { _id: "user_2", name: "Priya", email: "priya@example.com", age:17, isActive: false },
              { _id: "user_3", name: "Rahul", email: "rahul@example.com", age:25, isActive: true },
              { _id: "user_4", name: "Neha", email: "neha@example.com", age:19, isActive: true }
            ]
          };

          function createModel(modelName) {
            const key = modelName.toLowerCase() === "user"
              ? "users"
              : modelName.toLowerCase() + "s";

            if (!mongooseData[key]) mongooseData[key] = [];

            const data = mongooseData[key];

            return {
              find(filter = {}) {
                return createQuery(() =>
                  data.filter(item => matches(item, filter))
                );
              },

              findOne(filter = {}) {
                return createQuery(() =>
                  data.find(item => matches(item, filter)) || null
                );
              },

              findById(id) {
                return createQuery(() =>
                  data.find(item => item._id === id) || null
                );
              },

              async create(document) {
                const item = {
                  _id: "mongoose_" + idCounter++,
                  ...clone(document)
                };

                data.push(item);
                return clone(item);
              },

              async insertMany(items) {
                const inserted = items.map(item => ({
                  _id: "mongoose_" + idCounter++,
                  ...clone(item)
                }));

                data.push(...inserted);
                return clone(inserted);
              },

              async countDocuments(filter = {}) {
                return data.filter(item => matches(item, filter)).length;
              },

              async updateOne(filter, update) {
                const item = data.find(doc => matches(doc, filter));

                if (!item) {
                  return { acknowledged: true, matchedCount: 0, modifiedCount: 0 };
                }

                const changes = update.$set || update;

                Object.entries(changes).forEach(([key, value]) => {
                  if (!key.startsWith("$")) item[key] = clone(value);
                });

                if (update.$inc) {
                  Object.entries(update.$inc).forEach(([key, value]) => {
                    item[key] = (item[key] || 0) + value;
                  });
                }

                return { acknowledged: true, matchedCount: 1, modifiedCount: 1 };
              },

              async deleteOne(filter = {}) {
                const index = data.findIndex(item => matches(item, filter));

                if (index === -1) {
                  return { acknowledged: true, deletedCount: 0 };
                }

                data.splice(index, 1);
                return { acknowledged: true, deletedCount: 1 };
              }
            };
          }

          const User = createModel("User");

          const mongoose = {
            Schema: class Schema {
              constructor(definition, options) {
                this.definition = definition;
                this.options = options;
              }
            },

            model(name) {
              return createModel(name);
            }
          };

          const fakeConsole = {
            log: (...args) => print(args),
            error: (...args) => print("Error: " + args.join(" ")),
            warn: (...args) => print("Warning: " + args.join(" "))
          };

try {
 const functionMatch = userCode.match(
  /(?:async\\s+)?function\\s+([A-Za-z_$][\\w$]*)\\s*\\(/
);

  let result;

  if (functionMatch) {
    // Named function execution
    const functionName = functionMatch[1];

    const execute = new Function(
      "db",
      "User",
      "mongoose",
      "print",
      "console",
      "JSON",
   userCode +
  "\\n; return typeof " +
  functionName +
  " === 'function' ? " +
  functionName +
  "(User) : undefined;"
    );

    result = await execute(
      db,
      User,
      mongoose,
      print,
      fakeConsole,
      JSON
    );
  } else {
    // Execute multiple statements and async queries
    const execute = new Function(
      "db",
      "User",
      "mongoose",
      "print",
      "console",
      "JSON",
    "return (async () => {\\n" +
  userCode +
  "\\n})();"
    );

    result = await execute(
      db,
      User,
      mongoose,
      print,
      fakeConsole,
      JSON
    );
  }

 // Allow pending .then() and .catch() callbacks to complete
await new Promise(resolve => setTimeout(resolve, 0));

if (result !== undefined) {
  print(result);
}

if (output.length === 0) {
  print("MongoDB commands executed successfully.");
}
  parent.postMessage(
    {
      source: "skillforge-runner",
      output: output.join("\\n\\n"),
      done: true,
    },
    "*"
  );

} catch (error) {
  parent.postMessage(
    {
      source: "skillforge-runner",
      output: error.name + ": " + error.message,
      done: true,
    },
    "*"
  );
}

        })();
      <\/script>
    </body>
    </html>
  `;

  if (runFrameRef.current) {
    runFrameRef.current.srcdoc = srcDoc;
  } else {
    setRunning(false);
    setRunOutput("Unable to start MongoDB / Mongoose simulation.");
  }
}


function runExpressPreview() {
  if (running) return;

  const code = String(currentAnswer.code || "");

  if (!code.trim()) {
    setRunOutput("Write your Express.js code before running.");
    return;
  }

  if (!/require\s*\(\s*["']express["']\s*\)/.test(code)) {
    setRunOutput('Express preview requires: const express = require("express");');
    return;
  }

  setRunning(true);
  setShowPreview(false);
  setRunOutput("Starting Express route simulation...");

  const escapedCode = JSON.stringify(code);

  const srcDoc = `
    <!doctype html>
    <html>
    <body>
      <script>
        (async () => {
          const userCode = ${escapedCode};
          const output = [];

          const send = (done = false) => {
            parent.postMessage({
              source: "skillforge-runner",
              output: output.join("\\n\\n"),
              done
            }, "*");
          };

          const fakeConsole = {
            log: (...args) => output.push(
              "Console: " + args.map(String).join(" ")
            ),
            error: (...args) => output.push(
              "Error: " + args.map(String).join(" ")
            ),
            warn: (...args) => output.push(
              "Warning: " + args.map(String).join(" ")
            )
          };

          const routes = [];

          function express() {
            return {
              get(path, handler) {
                routes.push({ method: "GET", path, handler });
              },
              post(path, handler) {
                routes.push({ method: "POST", path, handler });
              },
              put(path, handler) {
                routes.push({ method: "PUT", path, handler });
              },
              delete(path, handler) {
                routes.push({ method: "DELETE", path, handler });
              },
              patch(path, handler) {
                routes.push({ method: "PATCH", path, handler });
              },
              use() {
                // Middleware registration placeholder.
              },
              listen(port, callback) {
                output.push("Express app listening on port " + port);

                if (typeof callback === "function") callback();

                Promise.resolve().then(async () => {
                  if (routes.length === 0) {
                    output.push("No routes registered.");
                    send(true);
                    return;
                  }

                  for (const route of routes) {
                    let statusCode = 200;
                    let responseBody = null;
                    let responseSent = false;

                    const req = {
                      method: route.method,
                      url: route.path,
                      path: route.path,
                      params: {},
                      query: {},
                     body: route.method === "POST" ? { name: "Chesta" } : {},
                      headers: {}
                    };

                    const res = {
                      status(code) {
                        statusCode = code;
                        return this;
                      },
                      json(data) {
                        responseBody = data;
                        responseSent = true;
                        return this;
                      },
                      send(data) {
                        responseBody = data;
                        responseSent = true;
                        return this;
                      },
                      end(data) {
                        responseBody = data ?? "";
                        responseSent = true;
                        return this;
                      },
                      set() {
                        return this;
                      },
                      setHeader() {
                        return this;
                      }
                    };

                    try {
                      await route.handler(req, res);

                      output.push(
                        route.method + " " + route.path +
                        "\\nStatus: " + statusCode +
                        "\\nResponse: " +
                        (responseSent
                          ? JSON.stringify(responseBody, null, 2)
                          : "(No response sent)")
                      );
                    } catch (error) {
                      output.push(
                        route.method + " " + route.path +
                        "\\nStatus: 500" +
                        "\\nError: " + error.message
                      );
                    }
                  }

                  send(true);
                });

                return this;
              }
            };
          }

          express.json = () => function jsonMiddleware(req, res, next) {
            if (typeof next === "function") next();
          };

          express.urlencoded = () => function urlencodedMiddleware(req, res, next) {
            if (typeof next === "function") next();
          };

          const fakeRequire = (name) => {
            if (name === "express") return express;

            throw new Error(
              "Module '" + name + "' is not supported in Express preview."
            );
          };

          try {
            const execute = new Function(
              "require",
              "console",
              "process",
              userCode
            );

            execute(
              fakeRequire,
              fakeConsole,
              { env: {}, argv: [] }
            );

            if (routes.length === 0) {
              output.push("No Express routes were registered.");
              send(true);
            }
          } catch (error) {
            output.push(error.name + ": " + error.message);
            send(true);
          }
        })();
      <\/script>
    </body>
    </html>
  `;

  if (runFrameRef.current) {
    runFrameRef.current.srcdoc = srcDoc;
  } else {
    setRunning(false);
    setRunOutput("Unable to start Express preview.");
  }
}
function runNodeHttpPreview() {
  const code = String(
    currentAnswer.code ??
    currentQuestion.starterCode ??
    currentQuestion.code ??
    ""
  );

  if (!code.trim()) {
    setRunOutput("Write your Node.js HTTP server code first.");
    setShowPreview(false);
    return;
  }

  const escapedCode = JSON.stringify(code);

  setPreviewSandbox("allow-scripts");

  setPreviewHtml(`<!doctype html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>SkillForge Node HTTP Preview</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      padding: 20px;
      color: #222;
    }
    pre {
      white-space: pre-wrap;
      overflow-wrap: anywhere;
      background: #f3f4f6;
      padding: 14px;
      border-radius: 8px;
    }
    h3 { margin-bottom: 8px; }
  </style>
</head>
<body>
  <h2>Node.js HTTP Server Test</h2>
  <div id="results">Starting server simulation...</div>

  <script>
    (() => {
      const userCode = ${escapedCode};
      const results = document.getElementById("results");

      const log = [];
      let serverStarted = false;

      const fakeConsole = {
        log: (...args) => log.push(args.map(String).join(" ")),
        error: (...args) => log.push("Error: " + args.map(String).join(" ")),
        warn: (...args) => log.push("Warning: " + args.map(String).join(" "))
      };

      async function simulateRequest(handler, path) {
        let statusCode = 200;
        let headers = {};
        let body = "";
        let resolveEnd;

        const finished = new Promise(resolve => {
          resolveEnd = resolve;
        });

        const response = {
          writeHead(status, responseHeaders = {}) {
            statusCode = status;
            headers = { ...headers, ...responseHeaders };
            return this;
          },

          setHeader(name, value) {
            headers[name] = value;
          },

          write(chunk) {
            body += String(chunk);
            return true;
          },

          end(chunk) {
            if (chunk !== undefined) body += String(chunk);
            resolveEnd();
          }
        };

        try {
          const request = {
            url: path,
            method: "GET",
            headers: {}
          };

          const returned = handler(request, response);

          if (returned && typeof returned.then === "function") {
            await returned;
          }

          await Promise.race([
            finished,
            new Promise(resolve => setTimeout(resolve, 1000))
          ]);

          return {
            path,
            statusCode,
            headers,
            body: body || "(Empty response)"
          };
        } catch (error) {
          return {
            path,
            statusCode: 500,
            headers,
            body: error.name + ": " + error.message
          };
        }
      }

      const fakeHttp = {
        createServer(handler) {
          if (typeof handler !== "function") {
            throw new Error("createServer requires a request handler.");
          }

          return {
            listen(port, callback) {
              serverStarted = true;
              fakeConsole.log("Server running on port " + port);

              if (typeof callback === "function") callback();

              Promise.resolve().then(async () => {
                const root = await simulateRequest(handler, "/");
                const unknown = await simulateRequest(handler, "/unknown");

                results.innerHTML = "";

                const heading = document.createElement("h3");
                heading.textContent = "Server simulation successful";
                results.appendChild(heading);

                for (const item of [root, unknown]) {
                  const title = document.createElement("h3");
                  title.textContent =
                    "GET " + item.path + " â€” Status " + item.statusCode;

                  const output = document.createElement("pre");
                  output.textContent =
                    "Headers: " + JSON.stringify(item.headers) +
                    "\\nResponse: " + item.body;

                  results.appendChild(title);
                  results.appendChild(output);
                }

                const logs = document.createElement("pre");
                logs.textContent = "Console Output:\\n" + log.join("\\n");
                results.appendChild(logs);
              });

              return this;
            }
          };
        }
      };

      try {
        const fakeRequire = (name) => {
          if (name === "http") return fakeHttp;

          throw new Error(
            "Module '" + name + "' is not supported in HTTP preview."
          );
        };

        const fakeProcess = {
          env: {},
          argv: [],
          exit() {
            throw new Error("process.exit() is disabled in preview.");
          }
        };

        const execute = new Function(
          "require",
          "console",
          "process",
          userCode
        );

        execute(fakeRequire, fakeConsole, fakeProcess);

        if (!serverStarted) {
          throw new Error(
            "No HTTP server was started. Use server.listen()."
          );
        }
      } catch (error) {
        results.textContent =
          error.name + ": " + error.message;
      }
    })();
  <\/script>
</body>
</html>`);

  setRunOutput(
    "Node.js HTTP server simulation started. Testing GET / and GET /unknown below."
  );
  setShowPreview(true);
}

  function runHtmlCssPreview() {
    const code = String(
      currentAnswer.code ??
      currentQuestion.starterCode ??
      currentQuestion.code ??
      ""
    );

    const skillName = String(skill || "").toLowerCase();

    if (!code.trim()) {
      setRunOutput("Write some HTML or CSS code before running the preview.");
      setShowPreview(false);
      return;
    }

    if (skillName.includes("css") && !skillName.includes("javascript")) {
      setPreviewSandbox("");
      setPreviewHtml(`<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>SkillForge CSS Preview</title>
  <style>${code}</style>
</head>
<body>
  <main class="preview-demo">
    <h1>CSS Preview</h1>
    <p>Edit your CSS to style this sample page.</p>
    <button type="button">Sample Button</button>
    <div class="card">Sample card</div>
  </main>
</body>
</html>`);
   } else {
  setPreviewSandbox("");
  setPreviewHtml(code);
}

    setRunOutput("Preview updated below. JavaScript is disabled in this preview for safety.");
    setShowPreview(true);
  }

function runReactPreview() {
  if (running) return;

  const code = String(
    currentAnswer.code ??
    currentQuestion.starterCode ??
    currentQuestion.code ??
    ""
  );

  if (!code.trim()) {
    setRunOutput("Write your React component before running the preview.");
    setShowPreview(false);
    return;
  }

  try {
    let componentName = "App";
    let source = code;

    // Remove React imports because React is provided by the preview runtime.
   
    // Remove all import statements from the React preview code.
   
// Remove import statements from the preview code,
// including multiline imports.
source = source.replace(
  /^[ \t]*import\b[\s\S]*?\bfrom\s*["'][^"']+["'];?[ \t]*(?:\r?\n|$)/gm,
  ""
);



    // Support: export default function Counter() { ... }
    source = source.replace(
      /export\s+default\s+function\s+([A-Za-z_$][\w$]*)/g,
      (_, name) => {
        componentName = name;
        return `function ${name}`;
      }
    );

    // Support: export default App;
    source = source.replace(
      /export\s+default\s+([A-Za-z_$][\w$]*)\s*;?/g,
      (_, name) => {
        componentName = name;
        return "";
      }
    );

    // Support: export default () => ... or export default function () ...
  // Remove React imports, including named and default imports.
source = source.replace(
  /^[ \t]*import[ \t]+(?:[\s\S]*?[ \t]+from[ \t]+)?["']react["'];?[ \t]*;?[ \t]*$/gm,
  ""
);

    // Support other named component declarations.
    if (componentName === "App") {
      const declaration = source.match(
        /(?:function|const|let|var)\s+([A-Z][A-Za-z0-9_$]*)\s*(?:=|\()/
      );

      if (declaration) componentName = declaration[1];
    }

   
const transformed = Babel.transform(source, {
  presets: [
    ["react", { runtime: "classic" }]
  ],
  filename: "SkillForgePreview.jsx",
}).code;

//     console.log("Original source:", code);
// console.log("Cleaned source:", source);
// console.log("Transformed code:", transformed);
//  if (/^\s*import\s/m.test(transformed)) {
//   throw new Error(
//     "Preview does not support remaining import statements. Use only React hooks and a single component."
//   );
// }
    const payload = JSON.stringify({
      code: transformed,
      componentName,
    });
  setPreviewSandbox("allow-scripts");
    setPreviewHtml(`<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>SkillForge React Preview</title>
  <style>
    body { font-family: Arial, sans-serif; padding: 20px; margin: 0; }
    #root { min-height: 100px; }
    #error { color: #b91c1c; white-space: pre-wrap; }
  </style>
  <script crossorigin src="https://unpkg.com/react@18.3.1/umd/react.development.js"><\/script>
  <script crossorigin src="https://unpkg.com/react-dom@18.3.1/umd/react-dom.development.js"><\/script>
</head>
<body>
  <div id="root"></div>
  <pre id="error"></pre>
  <script>
    (() => {
      const payload = ${payload};

      try {
        if (!window.React || !window.ReactDOM) {
          throw new Error("React runtime failed to load. Check your internet connection.");
        }


const execute = new Function(
  "React",
  "ReactDOM",
  "useState",
  "useEffect",
  "useMemo",
  "useRef",
  "useCallback",
 payload.code +
  "\\nreturn typeof " +
  payload.componentName +
  " !== 'undefined' ? " +
  payload.componentName +
  " : null;"
);

const Component = execute(
  React,
  ReactDOM,
  React.useState,
  React.useEffect,
  React.useMemo,
  React.useRef,
  React.useCallback
);


        if (typeof Component !== "function") {
          throw new Error("Could not find a React component. Use a named component such as App or Counter.");
        }

        ReactDOM.createRoot(document.getElementById("root"))
          .render(React.createElement(Component));
      } catch (error) {
        document.getElementById("error").textContent =
          error.name + ": " + error.message;
      }
    })();
  <\/script>
</body>
</html>`);

    setRunOutput(
      "React preview prepared. If the preview is blank, check the error shown inside it."
    );
    setShowPreview(true);
  } catch (error) {
    setRunOutput(`React compilation error: ${error.message}`);
    setShowPreview(false);
  }
}

  function selectOption(type, index) {
    updateAnswer(type, "selectedOption", index);
  }

  function renderOptions(question, type) {
    const options = Array.isArray(question?.options) ? question.options : [];

    if (!options.length) {
      return (
        <p className="assessment-editor-note" role="alert">
          No MCQ options were returned for this database question. Check the
          options field in MongoDB.
        </p>
      );
    }

    return (
      <div className="answer-section">
        <div className="answer-heading">
          <span>SELECT ONE ANSWER</span>
          <strong>
            {answers[type]?.selectedOption !== undefined
              ? "Answer selected"
              : "Not answered"}
          </strong>
        </div>

        <div className="answer-list">
          {options.map((option, index) => {
            const text = getOptionText(option);
            const selected = answers[type]?.selectedOption === index;

            return (
              <button
                type="button"
                key={option?._id || `${getQuestionId(question)}-option-${index}`}
                className={`answer-option ${selected ? "selected" : ""}`}
                onClick={() => selectOption(type, index)}
              >
                <span className="option-letter">
                  {String.fromCharCode(65 + index)}
                </span>
                <span className="option-text">{text}</span>
                <span className="option-radio">{selected && <span />}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  function renderEditor(type, placeholder) {
    const answer = answers[type] || {};
    const question = questions[type] || {};

    return (
      <div className="answer-section editor-section">
        <div className="answer-heading">
          <span>YOUR CODE</span>
        <strong>
  {language === "nodejs" ? "NODE.JS" : language.toUpperCase()}
</strong>
        </div>

<Editor
  height="360px"
  language={language === "nodejs" ? "javascript" : language}
  theme="vs-dark"
  value={answer.code ?? question.starterCode ?? question.code ?? ""}
  onChange={(value) => updateAnswer(type, "code", value ?? "")}
  options={{
    minimap: { enabled: false },
    fontSize: 14,
    automaticLayout: true,
    scrollBeyondLastLine: false,
    wordWrap: "on",
    tabSize: 2,
    readOnly: false,
  }}
/>

        <p className="assessment-editor-note">{placeholder}</p>
      </div>
    );
  }

  function renderRunControls() {
    return (
      <>
        <div className="run-controls">
          <button
            className="next-button"
            type="button"
            disabled={running}
           
onClick={() => {
  const skillName = String(skill || "").toLowerCase();

  if (skillName.includes("sql")) {
    runSqlCode();
  }else if(
    skillName.includes("c++") ||
  skillName.includes("cpp")
  ) {
  runCpp();
  } else if (skillName.includes("python")) {
  runPython();
  } else if (
  skillName.includes("java") &&
  !skillName.includes("javascript")
) {
  runJava();
  } else if (skillName.includes("react")) {
    runReactPreview();
  } else if (
    skillName.includes("mongodb") ||
    skillName.includes("mongo")
  ) {
    runMongoShellPreview();
  } else if (skillName.includes("express")) {
    runExpressPreview();
  } else if (skillName.includes("node")) {
    runNodeJS();
  } else if (
    skillName.includes("html") ||
    skillName.includes("css")
  ) {
    runHtmlCssPreview();
  } else {
    runJavaScript();
  }
}}

          >
            {running ? "Running..." : "â–¶ Run Code"}
          </button>

          <button
            className="previous-button"
            type="button"
            disabled={running}
            onClick={() => {
              setRunOutput("");
              setShowPreview(false);
              setPreviewHtml("");
            }}
          >
            Clear Output
          </button>
        </div>
 

 
        <div className="assessment-code">
          <div className="code-header">
            <small>
              {String(skill || "").toLowerCase().includes("html") ||
              String(skill || "").toLowerCase().includes("css")
                ? "PREVIEW STATUS"
                : "PROGRAM OUTPUT"}
            </small>
            <small>{running ? "RUNNING" : "READY"}</small>
          </div>
       <pre>
  <code>
    {runOutput ||
      `Click Run Code to execute your ${
        language === "nodejs" ? "Node.js" : language
      } code.`}
  </code>
</pre>
{sqlError && (
  <div className="sql-error">
    <strong>SQL Error</strong>
    <p>{sqlError}</p>
  </div>
)}

{sqlResults.map((result, resultIndex) => (
  <div className="sql-result-table" key={resultIndex}>
    <h4>Query Result {resultIndex + 1}</h4>

    <div className="sql-table-wrapper">
      <table>
        <thead>
          <tr>
            {result.columns.map((column, index) => (
              <th key={index}>{column}</th>
            ))}
          </tr>
        </thead>

        <tbody>
          {result.values.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((value, columnIndex) => (
                <td key={columnIndex}>
                  {value === null ? "NULL" : String(value)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>

    <small>{result.values.length} row(s) returned</small>
  </div>
))}
        </div>

        {showPreview && (
          <section className="assessment-preview">
            <div className="assessment-preview-header">
              <h3>Live Preview</h3>
              <button
                className="previous-button"
                type="button"
                onClick={() => setShowPreview(false)}
              >
                Hide Preview
              </button>
            </div>

          <iframe
  ref={previewFrameRef}
  title="SkillForge code preview"
 sandbox={previewSandbox}
  srcDoc={previewHtml}
  className="assessment-preview-frame"
/>
          </section>
        )}
      </>
    );
  }

  if (loading) {
    return (
     <div
  className="assessment-page"
  ref={assessmentContainerRef}
>
        <div style={{ padding: 40, textAlign: "center" }}>
          Loading your SkillForge assessment...
        </div>
      </div>
    );
  }

  if (error && !skill) {
    return (
      <div className="assessment-page">
        <div style={{ padding: 40, maxWidth: 700, margin: "auto" }}>
          <h2>Unable to load assessment</h2>
          <p role="alert">{error}</p>
          <button className="previous-button" onClick={() => navigate(-1)}>
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const question = currentQuestion;
  const options = Array.isArray(question.options) ? question.options : [];
  const debugHasMCQ = options.length > 0;
  const codeForOutput = question.code || "";

  return (
    <div className="assessment-page">
      <div className="assessment-grid" />

      <header className="assessment-header">
        <div className="assessment-brand">
          <span className="assessment-logo">SF</span>
          <span>SkillForge</span>
        </div>

        <div className="assessment-title">
          <span>INITIAL SKILL ASSESSMENT</span>
          <strong>{skill} Diagnostic</strong>
        </div>

        <div className="assessment-timer">
          <span>{started ? "TIME LEFT" : "ASSESSMENT"}</span>
          <strong>{started ? formatTime(timeLeft) : "6 STAGES"}</strong>
        </div>
      </header>

      <div className="assessment-progress-bar">
        <div
          className="assessment-progress-fill"
          style={{
            width: `${((stageIndex + (started ? 1 : 0)) / STAGES.length) * 100}%`,
          }}
        />
      </div>

      <main className="assessment-main">
        <aside className="assessment-sidebar">
          <div className="sidebar-heading">
            <span>ASSESSMENT FLOW</span>
            <strong>{attemptedCount}/6</strong>
          </div>

          <div className="question-map">
            {STAGES.map((stage, index) => {
              const answer = answers[stage.type] || {};
              const answered =
                answer.selectedOption !== undefined ||
                Boolean(String(answer.text || "").trim()) ||
                Boolean(String(answer.code || "").trim());

              return (
                <button
                  key={stage.type}
                  type="button"
                  className={`question-map-item ${
                    index === stageIndex ? "current" : ""
                  } ${answered ? "answered" : ""}`}
                  onClick={() => {
                    if (started && index <= stageIndex) {
                      setStageIndex(index);
                      setRunOutput("");
                      setShowPreview(false);
                    }
                  }}
                  disabled={!started || index > stageIndex || submitting}
                >
                  <span className="map-number">
                    {answered && index !== stageIndex
                      ? "âœ“"
                      : String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="map-info">
                    <strong>{stage.title}</strong>
                    <small>{stage.type}</small>
                  </div>
                  {answered && index !== stageIndex && (
                    <span className="map-check">Saved</span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="sidebar-legend">
            <div>Six-stage diagnostic</div>
            <div>Your progress is saved locally</div>
          </div>
        </aside>

<section
  className={`assessment-workspace ${
    started ? "assessment-active-workspace" : ""
  }`}
>
          {!started ? (
            <div className="question-card start-card">
              <div className="question-label">BASELINE ASSESSMENT</div>
              <h1>Let's measure what you can actually do.</h1>
              <p>
                This diagnostic evaluates your selected skill: <strong>{skill}</strong>.
              </p>
              <p>
                You will complete concept MCQ, output prediction, a coding
                challenge, debugging, explanation, and code modification.
              </p>
              <p>
                You have 30 minutes. Your responses will be submitted through
                the SkillForge assessment API.
              </p>

              {error && <p role="alert" className="assessment-error">{error}</p>}

              <button className="submit-button" type="button" onClick={startAssessment}>
                Start Initial Assessment
              </button>
            </div>
          ) : (
            <>
              <div className="question-top">
                <div className="question-meta">
                  <span className="question-number">STAGE {stageIndex + 1} OF {STAGES.length}</span>
                  <span className="question-type">{currentStage.title}</span>
                  <span className="question-topic">{skill}</span>
                </div>
              </div>

              <div className="question-card">
                <div className="question-label">
                  {currentStage.type} Â· SKILL DIAGNOSTIC
                </div>
                <h1>{currentStage.description}</h1>
                <p>{question.question}</p>

                {["OUTPUT", "DEBUG", "CODING"].includes(currentStage.type) &&
                  question.code && (
                    <div className="assessment-code">
                      <div className="code-header">
                        <small>
                          {currentStage.type === "DEBUG"
                            ? "CODE TO DEBUG"
                            : currentStage.type === "OUTPUT"
                              ? "OUTPUT PREDICTION"
                              : "STARTER CODE"}
                        </small>
                        <small>{skill}</small>
                      </div>
                     


                      <pre><code>{codeForOutput}</code></pre>
                    </div>
                  )}

                {["CONCEPT", "OUTPUT"].includes(currentStage.type) &&
                  renderOptions(question, currentStage.type)}

                {currentStage.type === "CODING" && (
                  <>
                    {renderEditor("CODING", "Write your solution and use Run Code to execute supported code or preview HTML/CSS.")}
                    {renderRunControls()}
                  </>
                )}

              {currentStage.type === "DEBUG" &&
  (debugHasMCQ ? (
    <>
      <p>
        Select the option that best identifies or fixes the bug in this question.
      </p>
      {renderOptions(question, "DEBUG")}
    </>
  ) : (
    <>
      {renderEditor(
        "DEBUG",
        "Fix the bug and click Run Code to check supported code output or preview HTML/CSS."
      )}

      {renderRunControls()}

      <textarea
        className="practical-answer-input"
        value={currentAnswer.text || ""}
        onChange={(event) =>
          updateAnswer("DEBUG", "text", event.target.value)
        }
        placeholder="Explain what was wrong and how you fixed it..."
        rows={4}
      />
    </>
  ))}

                {currentStage.type === "EXPLANATION" && (
                  <div className="answer-section">
                    <div className="answer-heading">
                      <span>YOUR EXPLANATION</span>
                      <strong>
                        {String(currentAnswer.text || "").trim()
                          ? "Answer entered"
                          : "Not answered"}
                      </strong>
                    </div>
                    <textarea
                      className="practical-answer-input"
                      value={currentAnswer.text || ""}
                      onChange={(event) => updateAnswer("EXPLANATION", "text", event.target.value)}
                      placeholder="Explain your reasoning in your own words..."
                      rows={6}
                    />
                  </div>
                )}

                {currentStage.type === "MODIFICATION" &&
                  (options.length > 0 ? (
                    renderOptions(question, "MODIFICATION")
                  ) : (
                    <>
                      <p>
                        {question.modificationPrompt ||
                          "Modify the existing solution according to the new requirement."}
                      </p>
                      {renderEditor("MODIFICATION", "Update the starter code and click Run Code to test supported code or preview HTML/CSS.")}
                      {renderRunControls()}
                      <textarea
                        className="practical-answer-input"
                        value={currentAnswer.text || ""}
                        onChange={(event) => updateAnswer("MODIFICATION", "text", event.target.value)}
                        placeholder="Explain the changes you made..."
                        rows={4}
                      />
                    </>
                  ))}

                {error && <p role="alert" className="assessment-error">{error}</p>}
              </div>

              <div className="question-navigation">
                <button
                  className="previous-button"
                  type="button"
                  disabled={stageIndex === 0 || submitting}
                  onClick={() => {
                    setStageIndex((value) => Math.max(value - 1, 0));
                    setRunOutput("");
                    setShowPreview(false);
                  }}
                >
                  â† Previous
                </button>

                <div className="navigation-center">
                  <span>{stageIndex + 1}</span>
                  <small> / {STAGES.length} stages</small>
                </div>

                {stageIndex < STAGES.length - 1 ? (
                  <button
                    className="next-button"
                    type="button"
                    disabled={submitting}
                    onClick={() => {
                      setStageIndex((value) => Math.min(value + 1, STAGES.length - 1));
                      setRunOutput("");
                      setShowPreview(false);
                    }}
                  >
                    Next â†’
                  </button>
                ) : (
                  <button
                    className="next-button"
                    type="button"
                    disabled={submitting || !started}
                    onClick={() => finishAssessment(false)}
                  >
                    {submitting ? "Submitting..." : "Submit Assessment"}
                  </button>
                )}
              </div>
            </>
          )}
        </section>
      </main>
    {isLocked && (
  <div
    style={{
      position: "fixed",
      inset: 0,
      zIndex: 999999,
      background: "#080d19",
      color: "white",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "24px",
    }}
  >
    <div
      style={{
        maxWidth: "500px",
        textAlign: "center",
        padding: "35px",
        background: "#151e30",
        borderRadius: "16px",
        border: "1px solid #334155",
      }}
    >
      <h1>Assessment Locked</h1>

      <p>
        Security violation detected.
      </p>

      <p style={{ color: "#f87171" }}>
        {lockReason}
      </p>

      <p>
        Your assessment session has been locked.
        Please contact the SkillForge administrator.
      </p>
    </div>
  </div>
)}
      <iframe
        ref={runFrameRef}
        title="Sandboxed JavaScript runner"
        sandbox="allow-scripts"
        aria-hidden="true"
        tabIndex={-1}
        style={{
          position: "absolute",
          width: 0,
          height: 0,
          border: 0,
          visibility: "hidden",
        }}
      />
    </div>
  );
}

export default InitialAssessment;
