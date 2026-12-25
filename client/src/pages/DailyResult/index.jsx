// import React, { useEffect, useState } from "react";
// import { useNavigate, useSearchParams } from "react-router-dom";
// import "./dailyResult.css";
// import API_BASE from "../../config/api.js";
// const API = `${API_BASE}/api/daily-assessment`;
// export default function DailyResult() {
//   const navigate = useNavigate();
//   const [params] = useSearchParams();
//   const [result, setResult] = useState(null);
//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(true);
//   useEffect(() => {
//     let live = true;
//     (async () => {
//       try {
//         const token = localStorage.getItem("skillforgeToken");
//         const id = params.get("assessmentId");
//         const response = await fetch(`${API}/result${id ? `?assessmentId=${encodeURIComponent(id)}` : ""}`, { headers: { Authorization: `Bearer ${token}` } });
//         const payload = await response.json();
//         if (!response.ok) throw new Error(payload.message || "Could not load result.");
//         if (live) setResult(payload.result);
//       } catch (e) { if (live) setError(e.message || "Could not load result."); }
//       finally { if (live) setLoading(false); }
//     })();
//     return () => { live = false; };
//   }, [params]);
//   if (loading) return <main className="daily-result-page">Loading your daily result…</main>;
//   if (error || !result) return <main className="daily-result-page"><p>{error || "Result not found."}</p><button onClick={() => navigate("/dashboard")}>Back to dashboard</button></main>;
//   const improved = result.scoreChange > 0;
//   return <main className="daily-result-page"><header><span>DAY {result.dayNumber} · DAILY RESULT</span><h1>{improved ? "You're improving!" : result.previousScore == null ? "Your baseline is saved" : result.scoreChange === 0 ? "You're building consistency" : "Let's strengthen your foundation"}</h1><p>{result.message}</p></header>
//     <section className="daily-result-score"><div><span>Today's score</span><strong>{result.score}%</strong><small>{result.correctCount} of {result.totalQuestions} correct</small></div><div><span>Previous daily score</span><strong>{result.previousScore == null ? "—" : `${result.previousScore}%`}</strong><small>{result.scoreChange == null ? "Comparison starts tomorrow" : `${result.scoreChange > 0 ? "+" : ""}${result.scoreChange} percentage points`}</small></div></section>
//     <section className="daily-result-next"><span>NEXT PRACTICE LEVEL</span><h2>{result.nextDifficulty}</h2><p>{result.nextDifficulty === "HARD" ? "Your recent result supports harder questions." : result.nextDifficulty === "MEDIUM" ? "Keep building accuracy with medium-level questions." : "Tomorrow will focus on foundational questions and confidence."}</p></section>
//     <section className="daily-review"><h2>Review your answers</h2>{result.answers.map((a,i)=><article key={`${i}-${a.topic}`}><div><strong>{i+1}. {a.topic}</strong><span className={a.isCorrect ? "correct" : "incorrect"}>{a.isCorrect ? "Correct" : "Review"}</span></div><p>{a.question}</p><small>Your answer: {a.selectedAnswer == null ? "Not answered" : a.options[a.selectedAnswer]}</small>{!a.isCorrect && a.correctAnswer != null && <small>Correct answer: {a.options[a.correctAnswer]}</small>}</article>)}</section>
//     <button className="daily-result-cta" onClick={() => navigate("/dashboard")}>Back to My Dashboard →</button>
//   </main>;
// }

import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import "./dailyResult.css";
import API_BASE from "../../config/api.js";

const API = `${API_BASE}/api/daily-assessment`;

export default function DailyResult() {
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let live = true;

    (async () => {
      try {
        const token = localStorage.getItem("skillforgeToken");
        const id = params.get("assessmentId");

        const response = await fetch(
          `${API}/result${id ? `?assessmentId=${encodeURIComponent(id)}` : ""}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const payload = await response.json();

        if (!response.ok) {
          throw new Error(payload.message || "Could not load result.");
        }

        if (live) setResult(payload.result);
      } catch (e) {
        if (live) setError(e.message || "Could not load result.");
      } finally {
        if (live) setLoading(false);
      }
    })();

    return () => {
      live = false;
    };
  }, [params]);

  if (loading) {
    return (
      <main className="daily-result-page">
        Loading your daily result…
      </main>
    );
  }

  if (error || !result) {
    return (
      <main className="daily-result-page">
        <p>{error || "Result not found."}</p>
        <button onClick={() => navigate("/dashboard")}>
          Back to dashboard
        </button>
      </main>
    );
  }

  const improved = result.scoreChange > 0;
  const answers = result.answers || [];

  // Calculate attempt statistics.
  const isAttempted = (answer) => {
    if (answer.isAttempted !== undefined) {
      return answer.isAttempted;
    }

    const type =
      answer.type === "CONCEPT" ? "MCQ" : answer.type;

    if (type === "MCQ") {
      return (
        answer.selectedAnswer !== null &&
        answer.selectedAnswer !== undefined
      );
    }

    return Boolean(answer.submittedCode?.trim());
  };

  const attemptedCount = answers.filter(isAttempted).length;
  const notAttemptedCount = answers.length - attemptedCount;

  const correctCount = answers.filter(
    (answer) => answer.isCorrect && isAttempted(answer)
  ).length;

  const incorrectCount = attemptedCount - correctCount;

  const accuracy =
    attemptedCount > 0
      ? Math.round((correctCount / attemptedCount) * 100)
      : 0;

  return (
    <main className="daily-result-page">
      <header>
        <span>DAY {result.dayNumber} · DAILY RESULT</span>

        <h1>
          {improved
            ? "You're improving!"
            : result.previousScore == null
              ? "Your baseline is saved"
              : result.scoreChange === 0
                ? "You're building consistency"
                : "Let's strengthen your foundation"}
        </h1>

        <p>{result.message}</p>
      </header>

      <section className="daily-result-score">
        <div>
          <span>Today's score</span>
          <strong>{result.score}%</strong>
          <small>
            {result.correctCount} of {result.totalQuestions} correct
          </small>
        </div>

        <div>
          <span>Previous daily score</span>
          <strong>
            {result.previousScore == null
              ? "—"
              : `${result.previousScore}%`}
          </strong>
          <small>
            {result.scoreChange == null
              ? "Comparison starts tomorrow"
              : `${result.scoreChange > 0 ? "+" : ""}${result.scoreChange} percentage points`}
          </small>
        </div>
      </section>

      <section className="daily-result-next">
        <span>YOUR PERFORMANCE</span>
        <h2>{accuracy}% Accuracy</h2>
        <p>Accuracy is calculated only from attempted questions.</p>

        <div className="daily-performance-stats">
          <div>
            <strong>{attemptedCount}</strong>
            <span>Attempted</span>
          </div>

          <div>
            <strong>{notAttemptedCount}</strong>
            <span>Not Attempted</span>
          </div>

          <div>
            <strong>{correctCount}</strong>
            <span>Correct</span>
          </div>

          <div>
            <strong>{incorrectCount}</strong>
            <span>Incorrect</span>
          </div>
        </div>
      </section>

      <section className="daily-result-next">
        <span>NEXT PRACTICE LEVEL</span>
        <h2>{result.nextDifficulty}</h2>
        <p>
          {result.nextDifficulty === "HARD"
            ? "Your recent result supports harder questions."
            : result.nextDifficulty === "MEDIUM"
              ? "Keep building accuracy with medium-level questions."
              : "Tomorrow will focus on foundational questions and confidence."}
        </p>
      </section>

      <section className="daily-review">
        <h2>Review your answers</h2>

        {answers.map((a, i) => {
          const attempted = isAttempted(a);

          const type =
            a.type === "CONCEPT" ? "MCQ" : a.type;

          return (
            <article key={`${i}-${a.topic}`}>
              <div>
                <strong>
                  {i + 1}. {a.topic}
                </strong>

                <span
                  className={
                    !attempted
                      ? "incorrect"
                      : a.isCorrect
                        ? "correct"
                        : "incorrect"
                  }
                >
                  {!attempted
                    ? "Not Attempted"
                    : a.isCorrect
                      ? "Correct"
                      : "Incorrect"}
                </span>
              </div>

              <p>{a.question}</p>

              {type === "MCQ" ? (
                <>
                  <small>
                    Your answer:{" "}
                    {attempted
                      ? a.options?.[a.selectedAnswer] ?? "Not available"
                      : "Not answered"}
                  </small>

                  {!a.isCorrect && a.correctAnswer != null && (
                    <small>
                      Correct answer: {a.options?.[a.correctAnswer]}
                    </small>
                  )}
                </>
              ) : (
                <>
                  <small>
                    {attempted
                      ? "Code submitted for evaluation."
                      : "No code submitted."}
                  </small>

                  {a.testCasesPassed !== undefined && (
                    <small>
                      Test cases passed: {a.testCasesPassed}/
                      {a.totalTestCases ?? 0}
                    </small>
                  )}
                </>
              )}
            </article>
          );
        })}
      </section>

      <button
        className="daily-result-cta"
        onClick={() => navigate("/dashboard")}
      >
        Back to My Dashboard →
      </button>
    </main>
  );
}


