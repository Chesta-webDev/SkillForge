// // import React, { useEffect, useState } from "react";
// import API_BASE from "../../config/api.js";
// // import { useNavigate } from "react-router-dom";
// // import "./dailyAssessment.css";

// // const API = `${API_BASE}/api/daily-assessment`;
// // export default function DailyAssessment() {
// //   const navigate = useNavigate();
// //   const [data, setData] = useState(null);
// //   const [answers, setAnswers] = useState({});
// //   const [loading, setLoading] = useState(true);
// //   const [submitting, setSubmitting] = useState(false);
// //   const [error, setError] = useState("");
// //   const token = localStorage.getItem("skillforgeToken");

// //   useEffect(() => {
// //     let live = true;
// //     (async () => {
// //       try {
// //         if (!token) { navigate("/login"); return; }
// //         const response = await fetch(`${API}/today`, { headers: { Authorization: `Bearer ${token}` } });
// //         const payload = await response.json();
// //         console.log("DAILY ASSESSMENT DATA:", payload.assessment?.questions);
// //         if (!response.ok) throw new Error(payload.message || "Could not load daily questions.");
// //         if (!payload.assessment) throw new Error(payload.message || "Start your learning journey first.");
// //         if (!live) return;
// //         setData(payload);
// //         const restored = {};
// //         payload.assessment.questions.forEach((q) => { if (q.selectedAnswer !== null && q.selectedAnswer !== undefined) restored[q.questionId] = q.selectedAnswer; });
// //         setAnswers(restored);
// //         // if (payload.assessment.status === "completed") navigate(`/DailyResult?assessmentId=${payload.assessment.id}`, { replace: true });
// //       } catch (e) { if (live) setError(e.message || "Could not load daily questions."); }
// //       finally { if (live) setLoading(false); }
// //     })();
// //     return () => { live = false; };
// //   }, [navigate, token]);

// //   const submit = async () => {
// //     if (!data?.assessment) return;
// //     if (Object.keys(answers).length < data.assessment.questions.length && !window.confirm("Some questions are unanswered. Submit anyway?")) return;
// //     setSubmitting(true); setError("");
// //     try {
// //       const response = await fetch(`${API}/submit`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ assessmentId: data.assessment.id, answers: data.assessment.questions.map((q) => ({ questionId: q.questionId, selectedAnswer: answers[q.questionId] ?? null })) }) });
// //       const payload = await response.json();
// //       if (!response.ok) throw new Error(payload.message || "Could not submit your answers.");
// //       navigate(`/DailyResult?assessmentId=${payload.assessmentId}`);
// //     } catch (e) { setError(e.message || "Could not submit your answers."); }
// //     finally { setSubmitting(false); }
// //   };

// //   if (loading) return <main className="daily-page"><p>Preparing your daily practice…</p></main>;
// //   if (error && !data) return <main className="daily-page"><div className="daily-alert">{error}</div><button onClick={() => navigate("/dashboard")}>Back to dashboard</button></main>;
// //   const assessment = data?.assessment;
// //   const isCompleted = assessment?.status === "completed";
// //   {isCompleted ? (
// //   <button
// //     onClick={() =>
// //       navigate(`/DailyResult?assessmentId=${assessment.id}`)
// //     }
// //   >
// //     View today's result →
// //   </button>
// // ) : (
// //   <button disabled={submitting} onClick={submit}>
// //     {submitting ? "Evaluating…" : "Submit daily practice →"}
// //   </button>
// // )}
// //   return <main className="daily-page">
// //     <header className="daily-header"><span>SKILLFORGE · DAILY PRACTICE</span><h1>Day {assessment?.dayNumber}: {assessment?.skill}</h1><p>New questions selected for your current learning level. Your answers are evaluated when you submit.</p><div className="daily-meta"><span>{assessment?.totalQuestions} questions</span><span>{assessment?.difficulty} level</span></div></header>
// //     {error && <div className="daily-alert">{error}</div>}
// //     <section className="daily-questions">{assessment?.questions.map((q) => <article className="daily-question" key={q.questionId}>
// //       <div className="daily-question-top"><span>QUESTION {q.number}</span><span>{q.topic} · {q.difficulty}</span></div>
// //       <h2>{q.question}</h2>{q.code && <pre>{q.code}</pre>}
// //       <div className="daily-options">{q.options.map((option, index) => <label key={`${q.questionId}-${index}`} className={answers[q.questionId] === index ? "selected" : ""}><input type="radio" name={q.questionId} checked={answers[q.questionId] === index} onChange={() => setAnswers((old) => ({ ...old, [q.questionId]: index }))} /><span>{String.fromCharCode(65 + index)}.</span> 
// // {typeof option === "object" && option !== null
// //   ? option.label ?? option.value ?? "Option"
// //   : option}
// // </label>)}</div>
// //     </article>)}</section>
// //     <footer className="daily-submit">
// //   <span>
// //     {Object.keys(answers).length}/{assessment?.totalQuestions} answered
// //   </span>

// //   {isCompleted ? (
// //     <button
// //       onClick={() =>
// //         navigate(`/DailyResult?assessmentId=${assessment.id}`)
// //       }
// //     >
// //       View today's result →
// //     </button>
// //   ) : (
// //     <button disabled={submitting} onClick={submit}>
// //       {submitting ? "Evaluating…" : "Submit daily practice →"}
// //     </button>
// //   )}
// // </footer>
// //   </main>;
// // }

// import React, { useEffect, useState } from "react";
// import API_BASE from "../../config/api.js";
// import { useNavigate } from "react-router-dom";
// import "./dailyAssessment.css";
// import ReactCodeRunner from "../../components/ReactCodeRunner/ReactCodeRunner";
// // import ReactCodeRunner from "../components/ReactCodeRunner";
// const API = `${API_BASE}/api/daily-assessment`;

// export default function DailyAssessment() {
//   const navigate = useNavigate();

//   const [data, setData] = useState(null);
//   const [answers, setAnswers] = useState({});
//   const [loading, setLoading] = useState(true);
//   const [submitting, setSubmitting] = useState(false);
//   const [error, setError] = useState("");

//   const token = localStorage.getItem("skillforgeToken");

//   useEffect(() => {
//     let live = true;

//     async function loadAssessment() {
//       try {
//         if (!token) {
//           navigate("/login");
//           return;
//         }

//         const response = await fetch(`${API}/today`, {
//           headers: {
//             Authorization: `Bearer ${token}`,
//           },
//         });

//         const payload = await response.json();

//         if (!response.ok) {
//           throw new Error(
//             payload.message || "Could not load daily questions."
//           );
//         }

//         if (!payload.assessment) {
//           throw new Error(
//             payload.message || "Start your learning journey first."
//           );
//         }

//         if (!live) return;

//         setData(payload);

//         const restored = {};

//         payload.assessment.questions.forEach((q) => {
//           restored[q.questionId] = {
//             selectedAnswer: q.selectedAnswer ?? null,
//       submittedCode: q.submittedCode || "",
//             language:
//               q.language || q.supportedLanguages?.[0] || "",
//           };
//         });

//         setAnswers(restored);
//       } catch (err) {
//         if (live) {
//           setError(
//             err.message || "Could not load daily questions."
//           );
//         }
//       } finally {
//         if (live) setLoading(false);
//       }
//     }

//     loadAssessment();

//     return () => {
//       live = false;
//     };
//   }, [navigate, token]);

//   const updateAnswer = (questionId, changes) => {
//     setAnswers((previous) => ({
//       ...previous,
//       [questionId]: {
//         ...(previous[questionId] || {}),
//         ...changes,
//       },
//     }));
//   };

//   const getQuestionType = (question) =>
//     question.type === "CONCEPT" ? "MCQ" : question.type || "MCQ";
//   const isReactSkill =
//   /^(react|react\.js)$/i.test(data?.assessment?.skill?.trim() || "");

//  const isAnswered = (question) => {
//   const answer = answers[question.questionId];

//   if (!answer) return false;

//   const type = getQuestionType(question);

//   if (type === "MCQ") {
//     return (
//       answer.selectedAnswer !== null &&
//       answer.selectedAnswer !== undefined
//     );
//   }

//   return Boolean(answer.submittedCode?.trim());
// };

//   const answeredCount =
//     data?.assessment?.questions.filter(isAnswered).length || 0;

//   const submit = async () => {
//     if (!data?.assessment || submitting) return;

//     if (
//       answeredCount < data.assessment.questions.length &&
//       !window.confirm(
//         "Some questions are unanswered. Submit anyway?"
//       )
//     ) {
//       return;
//     }

//     setSubmitting(true);
//     setError("");

//     try {
//       const response = await fetch(`${API}/submit`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${token}`,
//         },
//         body: JSON.stringify({
//           assessmentId: data.assessment.id,

//           answers: data.assessment.questions.map((q) => {
//             const answer = answers[q.questionId] || {};
//             const type = getQuestionType(q);

//             if (type === "MCQ") {
//               return {
//                 questionId: q.questionId,
//                 selectedAnswer: answer.selectedAnswer ?? null,
//               };
//             }

//             return {
//               questionId: q.questionId,
//               submittedCode: answer.submittedCode || "",
//               language: answer.language || "",
//             };
//           }),
//         }),
//       });

//       const payload = await response.json();

//       if (!response.ok) {
//         throw new Error(
//           payload.message || "Could not submit your answers."
//         );
//       }

//       navigate(
//         `/DailyResult?assessmentId=${payload.assessmentId}`
//       );
//     } catch (err) {
//       setError(
//         err.message || "Could not submit your answers."
//       );
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   if (loading) {
//     return (
//       <main className="daily-page">
//         <p>Preparing your daily practice...</p>
//       </main>
//     );
//   }

//   if (error && !data) {
//     return (
//       <main className="daily-page">
//         <div className="daily-alert">{error}</div>
//         <button onClick={() => navigate("/dashboard")}>
//           Back to dashboard
//         </button>
//       </main>
//     );
//   }

//   const assessment = data?.assessment;
//   const isCompleted = assessment?.status === "completed";

//   return (
//     <main className="daily-page">
//       <header className="daily-header">
//         <span>SKILLFORGE · DAILY PRACTICE</span>

//         <h1>
//           Day {assessment?.dayNumber}: {assessment?.skill}
//         </h1>

//         <p>
//           Test your understanding through MCQs, coding and
//           debugging challenges.
//         </p>

//         <div className="daily-meta">
//           <span>{assessment?.totalQuestions} questions</span>
//           <span>{assessment?.difficulty} level</span>
//         </div>
//       </header>

//       {error && (
//         <div className="daily-alert">{error}</div>
//       )}

//       <section className="daily-questions">
//         {assessment?.questions.map((q) => {
//           const type = getQuestionType(q);
//           const answer = answers[q.questionId] || {};
//           const questionCompleted = isAnswered(q);

//           return (
//             <article
//               className="daily-question"
//               key={q.questionId}
//             >
//               <div className="daily-question-top">
//                 <span>QUESTION {q.number}</span>

//                 <span>
//                   {q.topic} · {q.difficulty}
//                 </span>
//               </div>

//               <div className="daily-question-type">
//                 {type === "MCQ"
//                   ? "MULTIPLE CHOICE"
//                   : type === "CODING"
//                     ? "CODING CHALLENGE"
//                     : "DEBUGGING CHALLENGE"}
//               </div>

//               <h2>{q.question}</h2>

//               {type === "MCQ" && (
//                 <div className="daily-options">
//                   {(q.options || []).map((option, index) => (
//                     <label
//                       key={`${q.questionId}-${index}`}
//                       className={
//                         answer.selectedAnswer === index
//                           ? "selected"
//                           : ""
//                       }
//                     >
//                       <input
//                         type="radio"
//                         name={q.questionId}
//                         checked={
//                           answer.selectedAnswer === index
//                         }
//                         disabled={isCompleted || submitting}
//                         onChange={() =>
//                           updateAnswer(q.questionId, {
//                             selectedAnswer: index,
//                           })
//                         }
//                       />

//                       <span>
//                         {String.fromCharCode(65 + index)}.
//                       </span>

//                       {typeof option === "object" &&
//                       option !== null
//                         ? option.label ?? option.value ?? "Option"
//                         : option}
//                     </label>
//                   ))}
//                 </div>
//               )}
// {(type === "CODING" || type === "DEBUG") && (
//   <div className="daily-code-section">

//     {isReactSkill && q.evaluator === "BROWSER" ? (
//       <ReactCodeRunner
//         key={q.questionId}
//         initialCode={
//           answer.submittedCode ||
//           q.starterCode ||
//           q.code ||
//           undefined
//         }
//         onCodeChange={(updatedCode) =>
//           updateAnswer(q.questionId, {
//             submittedCode: updatedCode,
//             language: "javascript",
//           })
//         }
//       />
//     ) : (
//       <>
//         <label className="daily-field-label">
//           Programming language
//         </label>

//         <select
//           className="daily-language-select"
//           value={answer.language || ""}
//           disabled={isCompleted || submitting}
//           onChange={(event) =>
//             updateAnswer(q.questionId, {
//               language: event.target.value,
//             })
//           }
//         >
//           <option value="">Select language</option>

//           {(q.supportedLanguages || []).map((language) => (
//             <option key={language} value={language}>
//               {language}
//             </option>
//           ))}
//         </select>

//         <label className="daily-field-label">
//           {type === "DEBUG"
//             ? "Correct the code below"
//             : "Write your solution"}
//         </label>

//         <textarea
//           className="daily-code-editor"
//           spellCheck={false}
//           value={
//             answer.submittedCode ??
//             q.starterCode ??
//             q.code ??
//             ""
//           }
//           placeholder="Write your code here..."
//           disabled={isCompleted || submitting}
//           onChange={(event) =>
//             updateAnswer(q.questionId, {
//               submittedCode: event.target.value,
//             })
//           }
//         />

//         <div className="daily-code-hint">
//           Your code will be checked against test cases.
//         </div>
//       </>
//     )}
//   </div>
// )}

//               {isCompleted && (
//                 <div className="daily-answer-feedback">
//                   <strong>
//                     {q.isCorrect ? "Correct" : "Incorrect"}
//                   </strong>

//                   {q.feedback && <p>{q.feedback}</p>}

//                   {type !== "MCQ" && (
//                     <p>
//                       Test cases passed: {q.testCasesPassed ?? 0}/
//                       {q.totalTestCases ?? 0}
//                     </p>
//                   )}
//                 </div>
//               )}

//               <div className="daily-question-status">
//                 {questionCompleted
//                   ? "Answer saved"
//                   : "Not answered"}
//               </div>
//             </article>
//           );
//         })}
//       </section>

//       <footer className="daily-submit">
//         <span>
//           {answeredCount}/{assessment?.totalQuestions} answered
//         </span>

//         {isCompleted ? (
//           <button
//             onClick={() =>
//               navigate(
//                 `/DailyResult?assessmentId=${assessment.id}`
//               )
//             }
//           >
//             View today's result →
//           </button>
//         ) : (
//           <button
//             disabled={submitting}
//             onClick={submit}
//           >
//             {submitting
//               ? "Evaluating..."
//               : "Submit daily practice →"}
//           </button>
//         )}
//       </footer>
//     </main>
//   );
// }

import React, { useEffect, useState } from "react";
import API_BASE from "../../config/api.js";
import { useNavigate } from "react-router-dom";
import "./dailyAssessment.css";
import ReactCodeRunner from "../../components/ReactCodeRunner/ReactCodeRunner";

const API = `${API_BASE}/api/daily-assessment`;

export default function DailyAssessment() {
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
const [runStates, setRunStates] = useState({});
  const token = localStorage.getItem("skillforgeToken");

  useEffect(() => {
    let live = true;

    async function loadAssessment() {
      try {
        if (!token) {
          navigate("/login");
          return;
        }

        const response = await fetch(`${API}/today`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const payload = await response.json();

        if (!response.ok) {
          throw new Error(
            payload.message || "Could not load daily questions."
          );
        }

        if (!payload.assessment) {
          throw new Error(
            payload.message || "Start your learning journey first."
          );
        }

        if (!live) return;

        setData(payload);

        const restored = {};

        payload.assessment.questions.forEach((q) => {
          restored[q.questionId] = {
            selectedAnswer: q.selectedAnswer ?? null,
            submittedCode: q.submittedCode || "",
            language:
              q.language || q.supportedLanguages?.[0] || "",
          };
        });

        setAnswers(restored);
      } catch (err) {
        if (live) {
          setError(
            err.message || "Could not load daily questions."
          );
        }
      } finally {
        if (live) setLoading(false);
      }
    }

    loadAssessment();

    return () => {
      live = false;
    };
  }, [navigate, token]);

  const updateAnswer = (questionId, changes) => {
    setAnswers((previous) => ({
      ...previous,
      [questionId]: {
        ...(previous[questionId] || {}),
        ...changes,
      },
    }));
  };
const runDailyCode = async (q) => {
  const answer = answers[q.questionId] || {};

  const code = String(
    answer.submittedCode || q.starterCode || q.code || ""
  );

  const language =
    answer.language || q.supportedLanguages?.[0] || "";

  if (!code.trim()) {
    setRunStates((previous) => ({
      ...previous,
      [q.questionId]: {
        running: false,
        output: "Write your code before running.",
      },
    }));
    return;
  }

  setRunStates((previous) => ({
    ...previous,
    [q.questionId]: {
      running: true,
      output: "Compiling and executing code...",
    },
  }));

  try {
    const response = await fetch(
      `${API_BASE}/api/code-runner/run`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          sourceCode: code,
          language,
          stdin: "",
          files: [],
        }),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.message || "Code execution failed."
      );
    }

    const output = String(result.output || "").trim();
    const executionError = String(result.error || "").trim();

    const formattedOutput = [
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
      .join("\n\n") || "Program executed without output.";

    setRunStates((previous) => ({
      ...previous,
      [q.questionId]: {
        running: false,
        output: formattedOutput,
      },
    }));
  } catch (err) {
    setRunStates((previous) => ({
      ...previous,
      [q.questionId]: {
        running: false,
        output: `Code execution failed: ${err.message}`,
      },
    }));
  }
};
  const getQuestionType = (question) =>
    question.type === "CONCEPT"
      ? "MCQ"
      : question.type || "MCQ";

  const isReactSkill = /^(react|react\.js)$/i.test(
    data?.assessment?.skill?.trim() || ""
  );

  const isAnswered = (question) => {
    const answer = answers[question.questionId];

    if (!answer) return false;

    const type = getQuestionType(question);

    if (type === "MCQ") {
      return (
        answer.selectedAnswer !== null &&
        answer.selectedAnswer !== undefined
      );
    }

    return Boolean(answer.submittedCode?.trim());
  };

  const answeredCount =
    data?.assessment?.questions.filter(isAnswered).length || 0;

  const submit = async () => {
    if (!data?.assessment || submitting) return;

    if (
      answeredCount < data.assessment.questions.length &&
      !window.confirm(
        "Some questions are unanswered. Submit anyway?"
      )
    ) {
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const response = await fetch(`${API}/submit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          assessmentId: data.assessment.id,

          answers: data.assessment.questions.map((q) => {
            const answer = answers[q.questionId] || {};
            const type = getQuestionType(q);

            if (type === "MCQ") {
              return {
                questionId: q.questionId,
                selectedAnswer: answer.selectedAnswer ?? null,
              };
            }

            return {
              questionId: q.questionId,
              submittedCode: answer.submittedCode || "",
              language: answer.language || "",
            };
          }),
        }),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(
          payload.message || "Could not submit your answers."
        );
      }

      navigate(
        `/DailyResult?assessmentId=${payload.assessmentId}`
      );
    } catch (err) {
      setError(
        err.message || "Could not submit your answers."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="daily-page">
        <p>Preparing your daily practice...</p>
      </main>
    );
  }

  if (error && !data) {
    return (
      <main className="daily-page">
        <div className="daily-alert">{error}</div>

        <button onClick={() => navigate("/dashboard")}>
          Back to dashboard
        </button>
      </main>
    );
  }

  const assessment = data?.assessment;
  const isCompleted = assessment?.status === "completed";

  return (
    <main className="daily-page">
      <header className="daily-header">
        <span>SKILLFORGE · DAILY PRACTICE</span>

        <h1>
          Day {assessment?.dayNumber}: {assessment?.skill}
        </h1>

        <p>
          Test your understanding through MCQs, coding and
          debugging challenges.
        </p>

        <div className="daily-meta">
          <span>{assessment?.totalQuestions} questions</span>
          <span>{assessment?.difficulty} level</span>
        </div>
      </header>

      {error && (
        <div className="daily-alert">{error}</div>
      )}

      <section className="daily-questions">
        {assessment?.questions.map((q) => {
          const type = getQuestionType(q);
          const answer = answers[q.questionId] || {};
          const questionCompleted = isAnswered(q);

          return (
            <article
              className="daily-question"
              key={q.questionId}
            >
              <div className="daily-question-top">
                <span>QUESTION {q.number}</span>

                <span>
                  {q.topic} · {q.difficulty}
                </span>
              </div>

              <div className="daily-question-type">
                {type === "MCQ"
                  ? "MULTIPLE CHOICE"
                  : type === "CODING"
                    ? "CODING CHALLENGE"
                    : "DEBUGGING CHALLENGE"}
              </div>

              <h2>{q.question}</h2>

              {type === "MCQ" && (
                <div className="daily-options">
                  {(q.options || []).map((option, index) => (
                    <label
                      key={`${q.questionId}-${index}`}
                      className={
                        answer.selectedAnswer === index
                          ? "selected"
                          : ""
                      }
                    >
                      <input
                        type="radio"
                        name={q.questionId}
                        checked={
                          answer.selectedAnswer === index
                        }
                        disabled={isCompleted || submitting}
                        onChange={() =>
                          updateAnswer(q.questionId, {
                            selectedAnswer: index,
                          })
                        }
                      />

                      <span>
                        {String.fromCharCode(65 + index)}.
                      </span>

                      {typeof option === "object" &&
                      option !== null
                        ? option.label ?? option.value ?? "Option"
                        : option}
                    </label>
                  ))}
                </div>
              )}

              {(type === "CODING" || type === "DEBUG") && (
                <div className="daily-code-section">
                  {isReactSkill && q.evaluator === "BROWSER" ? (
                    <ReactCodeRunner
                      key={q.questionId}
                      initialCode={
                        answer.submittedCode ||
                        q.starterCode ||
                        q.code ||
                        undefined
                      }
                      disabled={isCompleted || submitting}
                      onCodeChange={(updatedCode) =>
                        updateAnswer(q.questionId, {
                          submittedCode: updatedCode,
                          language: "javascript",
                        })
                      }
                    />
                  ) : (
                    <>
                      <label className="daily-field-label">
                        Programming language
                      </label>

                      <select
                        className="daily-language-select"
                        value={answer.language || ""}
                        disabled={isCompleted || submitting}
                        onChange={(event) =>
                          updateAnswer(q.questionId, {
                            language: event.target.value,
                          })
                        }
                      >
                        <option value="">Select language</option>

                        {(q.supportedLanguages || []).map(
                          (language) => (
                            <option
                              key={language}
                              value={language}
                            >
                              {language}
                            </option>
                          )
                        )}
                      </select>

                      <label className="daily-field-label">
                        {type === "DEBUG"
                          ? "Correct the code below"
                          : "Write your solution"}
                      </label>

                      <textarea
                        className="daily-code-editor"
                        spellCheck={false}
                       value={
  answer.submittedCode ||
  q.starterCode ||
  q.code ||
  ""
}
                        placeholder="Write your code here..."
                        disabled={isCompleted || submitting}
                        onChange={(event) =>
                          updateAnswer(q.questionId, {
                            submittedCode: event.target.value,
                          })
                        }
                      />

                      <div className="daily-code-hint">
  Your code will be checked against test cases.
</div>

<div className="daily-run-controls">
  <button
    type="button"
    className="daily-run-button"
    onClick={() => runDailyCode(q)}
    disabled={
      isCompleted ||
      submitting ||
      runStates[q.questionId]?.running
    }
  >
    {runStates[q.questionId]?.running
      ? "Running..."
      : "▶ Run Code"}
  </button>
</div>

{runStates[q.questionId]?.output && (
  <div className="daily-run-output">
    <div className="daily-run-output-title">
      Execution Output
    </div>
    <pre>{runStates[q.questionId].output}</pre>
  </div>
)}
                    </>
                  )}
                </div>
              )}

              {isCompleted && (
                <div className="daily-answer-feedback">
                  <strong>
                    {q.isCorrect ? "Correct" : "Incorrect"}
                  </strong>

                  {q.feedback && <p>{q.feedback}</p>}

                  {type !== "MCQ" && (
                    <p>
                      Test cases passed: {q.testCasesPassed ?? 0}/
                      {q.totalTestCases ?? 0}
                    </p>
                  )}
                </div>
              )}

              <div className="daily-question-status">
                {questionCompleted
                  ? "Answer saved"
                  : "Not answered"}
              </div>
            </article>
          );
        })}
      </section>

      <footer className="daily-submit">
        <span>
          {answeredCount}/{assessment?.totalQuestions} answered
        </span>

        {isCompleted ? (
          <button
            onClick={() =>
              navigate(
                `/DailyResult?assessmentId=${assessment.id}`
              )
            }
          >
            View today's result →
          </button>
        ) : (
          <button
            disabled={submitting}
            onClick={submit}
          >
            {submitting
              ? "Evaluating..."
              : "Submit daily practice →"}
          </button>
        )}
      </footer>
    </main>
  );
}







