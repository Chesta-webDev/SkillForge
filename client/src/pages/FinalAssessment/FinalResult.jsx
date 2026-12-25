import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  getFinalAssessmentResult,
} from "../../services/finalAssessmentService";
import "../DailyAssessment/dailyAssessment.css";

export default function FinalResult() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const assessmentId = searchParams.get("assessmentId");

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const data = await getFinalAssessmentResult(assessmentId);
        if (active) setResult(data.result);
      } catch (err) {
        if (active) setError(err.message || "Could not load final result.");
      } finally {
        if (active) setLoading(false);
      }
    };

    if (!localStorage.getItem("skillforgeToken")) {
      navigate("/login");
      return;
    }

    load();
    return () => {
      active = false;
    };
  }, [assessmentId, navigate]);

  if (loading) {
    return (
      <main className="daily-page">
        <p>Preparing your final result...</p>
      </main>
    );
  }

  if (error || !result) {
    return (
      <main className="daily-page">
        <div className="daily-alert">
          {error || "Final result not found."}
        </div>
        <button onClick={() => navigate("/dashboard")}>
          Back to Dashboard
        </button>
      </main>
    );
  }

  return (
    <main className="daily-page">
      <header className="daily-header">
        <span>SKILLFORGE · FINAL PERFORMANCE</span>
        <h1>Final Assessment Result</h1>
        <p>
          Your journey assessment for {result.skill} has been evaluated.
        </p>

        <div className="daily-meta">
          <span>Score: {Number(result.score || 0).toFixed(1)}%</span>
          <span>
            Correct: {result.correctCount}/{result.totalQuestions}
          </span>
          <span>
            Points: {result.totalPointsEarned}/{result.totalPointsPossible}
          </span>
        </div>
      </header>

      <section className="daily-questions">
        {(result.questions || []).map((q, index) => (
          <article className="daily-question" key={q.questionId || index}>
            <div className="daily-question-top">
              <span>QUESTION {index + 1}</span>
              <span>{q.topic || q.questionType || "Assessment"}</span>
            </div>

            <h2>{q.question || `Question ${index + 1}`}</h2>

            <div className="daily-question-type">
              {q.isCorrect ? "CORRECT" :
                q.evaluationStatus === "RUNNER_ERROR"
                  ? "EVALUATION ERROR"
                  : "NEEDS IMPROVEMENT"}
            </div>

            {q.code && <pre>{q.code}</pre>}

            {q.selectedAnswer !== null &&
              q.selectedAnswer !== undefined && (
                <p>
                  <strong>Your selected answer:</strong>{" "}
                  {typeof q.selectedAnswer === "number"
                    ? String.fromCharCode(65 + q.selectedAnswer)
                    : q.selectedAnswer}
                </p>
              )}

            {q.submittedCode && (
              <>
                <p><strong>Your submitted code:</strong></p>
                <pre>{q.submittedCode}</pre>
              </>
            )}

            {q.feedback && (
              <p><strong>Feedback:</strong> {q.feedback}</p>
            )}

            {q.explanation && (
              <p><strong>Explanation:</strong> {q.explanation}</p>
            )}

            {q.totalTestCases > 0 && (
              <p>
                Test cases passed: {q.testCasesPassed}/{q.totalTestCases}
              </p>
            )}

            <p>
              Points: {q.pointsEarned || 0}/{q.pointsPossible || 0}
            </p>
          </article>
        ))}
      </section>

      <footer className="daily-submit">
        <button onClick={() => navigate("/dashboard")}>
          Back to Dashboard
        </button>
        <button onClick={() => navigate("/passport")}>
          View Skill Passport
        </button>
      </footer>
    </main>
  );
}
