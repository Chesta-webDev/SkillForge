import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ReactCodeRunner from "../../components/ReactCodeRunner/ReactCodeRunner";
import {
  getFinalAssessment,
  submitFinalAssessment,
} from "../../services/finalAssessmentService";
import "../DailyAssessment/dailyAssessment.css";

export default function FinalAssessment() {
  const navigate = useNavigate();
  const [assessment, setAssessment] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const load = async () => {
      if (!localStorage.getItem("skillforgeToken")) {
        navigate("/login");
        return;
      }

      try {
        const data = await getFinalAssessment();
        if (!active) return;

        const current = data.assessment;
        if (!current) throw new Error("Final Assessment could not be loaded.");

        if (current.status === "completed") {
          navigate(`/final-assessment/result?assessmentId=${current.id}`, {
            replace: true,
          });
          return;
        }

        setAssessment(current);

        const restored = {};
        current.questions.forEach((q) => {
          restored[q.questionId] = {
            selectedAnswer: q.submittedAnswer ?? null,
            submittedCode: q.submittedCode || "",
            language: q.language || q.supportedLanguages?.[0] || "",
          };
        });
        setAnswers(restored);
      } catch (err) {
        if (active) setError(err.message || "Unable to load Final Assessment.");
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [navigate]);

  const updateAnswer = (questionId, changes) => {
    setAnswers((previous) => ({
      ...previous,
      [questionId]: {
        ...(previous[questionId] || {}),
        ...changes,
      },
    }));
  };

  const isAnswered = (q) => {
    const answer = answers[q.questionId] || {};
    if (q.type === "MCQ") {
      return answer.selectedAnswer !== null &&
        answer.selectedAnswer !== undefined;
    }
    return Boolean(answer.submittedCode?.trim());
  };

  const answeredCount =
    assessment?.questions.filter(isAnswered).length || 0;

  const submit = async () => {
    if (!assessment || submitting) return;

    if (
      answeredCount < assessment.questions.length &&
      !window.confirm("Some questions are unanswered. Submit anyway?")
    ) return;

    setSubmitting(true);
    setError("");

    try {
      const payload = assessment.questions.map((q) => {
        const answer = answers[q.questionId] || {};
        return {
          questionId: q.questionId,
          selectedAnswer: answer.selectedAnswer ?? null,
          submittedCode: answer.submittedCode || "",
          language: answer.language || "",
        };
      });

      const result = await submitFinalAssessment(assessment.id, payload);

      navigate(
        `/final-assessment/result?assessmentId=${result.result.assessmentId}`
      );
    } catch (err) {
      setError(err.message || "Could not submit Final Assessment.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="daily-page">
        <p>Preparing your Final Assessment...</p>
      </main>
    );
  }

  if (!assessment) {
    return (
      <main className="daily-page">
        <div className="daily-alert">{error}</div>
        <button onClick={() => navigate("/dashboard")}>
          Back to Dashboard
        </button>
      </main>
    );
  }

  const isReactSkill = /react/i.test(assessment.skill || "");

  return (
    <main className="daily-page">
      <header className="daily-header">
        <span>SKILLFORGE · FINAL ASSESSMENT</span>
        <h1>{assessment.skill} — Final Assessment</h1>
        <p>
          Demonstrate your skills through concepts, coding and debugging.
          Your final performance will be evaluated after submission.
        </p>
        <div className="daily-meta">
          <span>{assessment.totalQuestions} questions</span>
          <span>{answeredCount} answered</span>
          <span>Final Evaluation</span>
        </div>
      </header>

      {error && <div className="daily-alert">{error}</div>}

      <section className="daily-questions">
        {assessment.questions.map((q) => {
          const answer = answers[q.questionId] || {};
          const type = q.type === "CONCEPT" ? "MCQ" : q.type;

          return (
            <article className="daily-question" key={q.questionId}>
              <div className="daily-question-top">
                <span>QUESTION {q.number}</span>
                <span>{q.topic} · {q.difficulty}</span>
              </div>

              <div className="daily-question-type">
                {type === "MCQ" ? "MULTIPLE CHOICE" :
                  type === "CODING" ? "CODING CHALLENGE" :
                    "DEBUGGING CHALLENGE"}
              </div>

              <h2>{q.question}</h2>
              {q.code && <pre>{q.code}</pre>}

              {type === "MCQ" && (
                <div className="daily-options">
                  {(q.options || []).map((option, index) => (
                    <label
                      key={`${q.questionId}-${index}`}
                      className={
                        answer.selectedAnswer === index ? "selected" : ""
                      }
                    >
                      <input
                        type="radio"
                        name={q.questionId}
                        checked={answer.selectedAnswer === index}
                        disabled={submitting}
                        onChange={() =>
                          updateAnswer(q.questionId, {
                            selectedAnswer: index,
                          })
                        }
                      />
                      <span>{String.fromCharCode(65 + index)}.</span>
                      {typeof option === "object" && option !== null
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
                        answer.submittedCode || q.starterCode || q.code || ""
                      }
                      disabled={submitting}
                      onCodeChange={(code) =>
                        updateAnswer(q.questionId, {
                          submittedCode: code,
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
                        disabled={submitting}
                        onChange={(event) =>
                          updateAnswer(q.questionId, {
                            language: event.target.value,
                          })
                        }
                      >
                        <option value="">Select language</option>
                        {(q.supportedLanguages || []).map((language) => (
                          <option key={language} value={language}>
                            {language}
                          </option>
                        ))}
                      </select>

                      <textarea
                        className="daily-code-editor"
                        spellCheck={false}
                        value={
                          answer.submittedCode ?? q.starterCode ?? q.code ?? ""
                        }
                        placeholder="Write your code here..."
                        disabled={submitting}
                        onChange={(event) =>
                          updateAnswer(q.questionId, {
                            submittedCode: event.target.value,
                          })
                        }
                      />
                    </>
                  )}
                </div>
              )}

              <div className="daily-question-status">
                {isAnswered(q) ? "Answer saved" : "Not answered"}
              </div>
            </article>
          );
        })}
      </section>

      <footer className="daily-submit">
        <span>{answeredCount}/{assessment.totalQuestions} answered</span>
        <button disabled={submitting} onClick={submit}>
          {submitting ? "Evaluating..." : "Submit Final Assessment"}
        </button>
      </footer>
    </main>
  );
}
