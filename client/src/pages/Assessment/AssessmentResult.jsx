

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./AssessmentResult.css";
import { getCompanyAssessmentResult } from "../../services/companyService";
import API_BASE from "../../config/api.js";


const normalize = (value) =>
  String(value ?? "").trim().replace(/\s+/g, " ").toLowerCase();

const getQuestionType = (answer) => {
  const type = String(answer?.type || answer?.stage || "").toLowerCase();

  if (type.includes("mcq") || type.includes("multiple")) return "MCQ";
  if (type.includes("modification")) return "Code Modification";
  if (type.includes("debug")) return "Debugging";
  if (type.includes("coding") || type.includes("code")) return "Code";
  if (type.includes("output") || type.includes("variant")) return "Output Prediction";
  return answer?.type || answer?.stage || "Question";
};

const getSelectedOption = (answer) => {
  const selected = answer?.selectedAnswer;
  const options = Array.isArray(answer?.options) ? answer.options : [];

  if (selected === null || selected === undefined || String(selected).trim() === "") {
    return "";
  }

  const match = options.find(
    (option) =>
      normalize(option.value) === normalize(selected) ||
      normalize(option.label) === normalize(selected)
  );

  if (match) {
    const label = match.label || match.value;
    return String(label);
  }

  return String(answer?.selectedAnswerLabel || selected);
};

const getStatus = (answer) => {
  if (answer?.evaluated || answer?.status === "EVALUATED") {
    return "Evaluated";
  }

  const hasSelection =
    answer?.selectedAnswer !== null &&
    answer?.selectedAnswer !== undefined &&
    String(answer.selectedAnswer).trim() !== "";

  const hasText = Boolean(answer?.answerText?.trim());
  const hasCode = Boolean(answer?.submittedCode?.trim());

  if (
    answer?.status === "SUBMITTED" ||
    hasSelection ||
    hasText ||
    hasCode
  ) {
    return "Attempted";
  }

  return "Not attempted";
};

const AssessmentResult = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [result, setResult] = useState(null);
  const [goalDetails, setGoalDetails] = useState(null);
const [goalLoading, setGoalLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openQuestions, setOpenQuestions] = useState({ 0: true });


const assessmentId =
  result?.assessment?._id ||
  result?.assessmentId ||
  location.state?.assessmentId ||
  location.state?.result?.assessment?._id ||
  location.state?.result?.assessmentId ||
  new URLSearchParams(location.search).get("assessmentId") ||
  localStorage.getItem("skillforgeAssessmentId");

  const fetchResult = useCallback(async () => {
    if (!assessmentId) {
      setError("Assessment ID nahi mila. Dashboard se result dobara open karo.");
      setLoading(false);
      return;
    }

    const token = localStorage.getItem("skillforgeToken");

    if (!token) {
      setError("Login session nahi mila. Please login karke result open karo.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
            if (location.state?.companyMode) {
        const invitationId = location.state?.invitationId;

        if (!invitationId) {
          throw new Error("Company invitation ID is missing.");
        }

        const data = await getCompanyAssessmentResult(invitationId);

        if (!data.success) {
          throw new Error("Company assessment result unavailable.");
        }

        setResult({
          companyMode: true,
          companyScore: data.score,
          totalPoints: data.totalPoints,
          assessment: {
            skill: data.skill,
            status: data.status,
            completedAt: data.completedAt,
          },
          answers: [],
        });

        return;
      }
      console.log("Assessment ID:", assessmentId);
       console.log("Token available:", Boolean(token));
       console.log("Authorization header:", token ? "Bearer token attached" : "Token missing");
      const response = await fetch(
        `${API_BASE}/api/assessment/result/${encodeURIComponent(assessmentId)}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Result fetch nahi ho paya.");
      }

      
      const resultQuestions = Array.isArray(data.questions)
        ? data.questions
        : Array.isArray(data.answers)
          ? data.answers
          : [];

      setResult({
        ...data,

        assessment: {
          _id: data.assessment?._id || data.assessmentId,
          skill: data.assessment?.skill || data.skill || "",
          status: data.assessment?.status || data.status || "",
          completedAt:
            data.assessment?.completedAt ||
            data.submittedAt ||
            data.assessment?.submittedAt ||
            null,
        },

        answers: resultQuestions.map((item) => {
          const question = item.question || {};
          const stage = String(item.stage || "").toUpperCase();
          const answerValue = item.answer ?? "";

          const isCodeStage = [
            "CODING",
            "DEBUG",
            "MODIFICATION",
          ].includes(stage);

          const isExplanationStage = stage === "EXPLANATION";

          return {
            ...item,

            questionId: item.questionId,
            stage,
            type: question.type || stage,
            topic: question.category || data.skill || "General",
            skill: data.skill || "",

            question:
              question.question ||
              question.text ||
              question.title ||
              "",

            description:
              question.text ||
              question.title ||
              "",

            options: Array.isArray(question.options)
              ? question.options
              : [],

            selectedAnswer:
              !isCodeStage && !isExplanationStage
                ? answerValue
                : "",

            selectedAnswerLabel: answerValue,

            answerText: isExplanationStage
              ? answerValue
              : "",

            submittedCode: isCodeStage
              ? answerValue
              : "",

            status:
              String(answerValue).trim() !== ""
                ? "SUBMITTED"
                : "NOT_ATTEMPTED",

            evaluated: Boolean(item.evaluated),
            pointsEarned: Number(item.pointsEarned) || 0,
            maxPoints: Number(item.maxPoints) || 1,
            isCorrect: Boolean(item.isCorrect),
            feedback: item.feedback || "",
            timeTaken: Number(item.timeTaken) || 0,
          };
        }),
      });

    } catch (err) {
      setError(err.message || "Result load karte waqt error aaya.");
    } finally {
      setLoading(false);
    }
    }, [
    assessmentId,
    location.state?.companyMode,
    location.state?.invitationId,
  ]);

  useEffect(() => {
    fetchResult();
  }, [fetchResult]);
  useEffect(() => {
  const fetchGoalDetails = async () => {
    const token = localStorage.getItem("skillforgeToken");

    if (!token) {
      setGoalLoading(false);
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/api/goals`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to fetch goal.");
      }

      setGoalDetails(data.goal || null);
    } catch (error) {
      console.error("Goal Fetch Error:", error);
      setGoalDetails(null);
    } finally {
      setGoalLoading(false);
    }
  };

  fetchGoalDetails();
}, []);
  const isCompanyResult = Boolean(
    location.state?.companyMode || result?.companyMode
  );
  const answers = useMemo(
    () => (Array.isArray(result?.answers) ? result.answers : []),
    [result]
  );

  const assessment = result?.assessment || {};
const skill = assessment.skill || location.state?.skill || "";
  const attemptedCount = answers.filter(
    (answer) => getStatus(answer) !== "Not attempted"
  ).length;

  const evaluatedAnswers = answers.filter((answer) => answer.evaluated);
  const evaluatedCount = evaluatedAnswers.length;

  const earnedPoints = evaluatedAnswers.reduce(
    (sum, answer) => sum + (Number(answer.pointsEarned) || 0),
    0
  );

  const possiblePoints = evaluatedAnswers.reduce(
    (sum, answer) => sum + (Number(answer.maxPoints) || 0),
    0
  );

  const percentage =
    possiblePoints > 0
      ? Math.round((earnedPoints / possiblePoints) * 100)
      : null;
const isFullyEvaluated =
  answers.length > 0 && evaluatedCount === answers.length;
  const toggleQuestion = (index) => {
    setOpenQuestions((previous) => ({
      ...previous,
      [index]: !previous[index],
    }));
  };

  const getEvaluationText = (answer) => {
    if (!answer.evaluated) {
      return "Pending â€” this response has not been evaluated yet.";
    }

    const max = Number(answer.maxPoints) || 0;
    const earned = Number(answer.pointsEarned) || 0;

    return `${earned >= max ? "Correct" : "Incorrect"} Â· ${earned}/${max} points`;
  };

  if (loading) {
    return (
      <main className="ar-page">
        <div className="ar-message">
          <div className="ar-spinner" />
          <h2>Loading your assessment result...</h2>
          <p>Please wait while we fetch your saved responses.</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="ar-page">
        <div className="ar-message">
          <h1>Unable to load result</h1>
          <p>{error}</p>
          <div className="ar-actions">
            <button onClick={fetchResult} className="ar-primary">
              Try Again
            </button>
            <button
              onClick={() => navigate("/dashboard")}
              className="ar-secondary"
            >
              Open Dashboard
            </button>
          </div>
        </div>
      </main>
    );
  }
  if (isCompanyResult) {
    return (
      <main className="ar-page">
        <div className="ar-container">
          <section className="ar-hero">
            <span className="ar-eyebrow">
              COMPANY SKILL ASSESSMENT
            </span>

            <h1>Assessment Completed!</h1>

            <p className="ar-description">
              Your company assessment has been successfully submitted.
            </p>

            <div className="ar-score-banner">
              <strong>Your Assessment Score</strong>

              <h2>
                {result?.companyScore !== null &&
                result?.companyScore !== undefined
                  ? `${result.companyScore}%`
                  : "Not available"}
              </h2>

              <p>
                Skill assessed:{" "}
                {result?.assessment?.skill || "Not available"}
              </p>

              <p>
                Total points: {result?.totalPoints ?? "Not available"}
              </p>
            </div>

            <div className="ar-actions">
              <button
                className="ar-primary"
                onClick={() => navigate("/dashboard")}
              >
                Back to Dashboard
              </button>
            </div>
          </section>
        </div>
      </main>
    );
  }
  return (
    <main className="ar-page">
      <div className="ar-container">
        <section className="ar-hero">
          <span className="ar-eyebrow">YOUR INITIAL SKILL ASSESSMENT</span>
          <h1>Your assessment result</h1>
          <p className="ar-description">
            Review your answers, see how many points you earned, and identify
            the areas where you may need more practice.
          </p>

          <span className="ar-status">
            <span className="ar-status-dot" />
            {evaluatedCount === answers.length && answers.length > 0
              ? "Fully evaluated"
              : evaluatedCount > 0
              ? "Partially evaluated"
              : "Awaiting evaluation"}
          </span>

          <div className="ar-score-banner">
            <strong>
              {percentage === null
                ? "Your score is awaiting evaluation"
                : `Your evaluated score: ${percentage}%`}
            </strong>
            <p>
              {possiblePoints > 0
                ? `You earned ${earnedPoints} out of ${possiblePoints} evaluated points.`
                : "No questions have been evaluated yet, so a score is not available."}
            </p>
            <p>
              Evaluation progress: {evaluatedCount}/{answers.length} questions
              {answers.length > 0
                ? ` (${Math.round((evaluatedCount / answers.length) * 100)}%)`
                : ""}
              .
            </p>
          </div>
        </section>

        <section className="ar-stats">
          <div className="ar-stat-card">
            <span>Selected skill</span>
            <strong>{assessment.skill || "Not available"}</strong>
          </div>

          <div className="ar-stat-card">
            <span>Evaluated score</span>
            <strong>{percentage === null ? "Pending" : `${percentage}%`}</strong>
          </div>

          <div className="ar-stat-card">
            <span>Attempted</span>
            <strong>{attemptedCount}/{answers.length}</strong>
          </div>

          <div className="ar-stat-card">
            <span>Not attempted</span>
            <strong>{answers.length - attemptedCount}</strong>
          </div>
        </section>
<section className="ar-panel">
  <div className="ar-section-heading">
    <div>
      <span className="ar-eyebrow">
        EXPECTATION VS ACTUAL PERFORMANCE
      </span>

      <h2>Your Skill Reality Check</h2>

      <p>
        Compare what you wanted to achieve with what your
        initial assessment measured.
      </p>
    </div>
  </div>

  {goalLoading ? (
    <div className="ar-score-banner ar-score-banner-small">
      <strong>Loading your original goal...</strong>
      <p>Please wait while we retrieve your saved expectation.</p>
    </div>
  ) : goalDetails?.target ? (
    <div className="ar-score-banner ar-score-banner-small">
      <span className="ar-eyebrow">
        WHAT YOU SAID SUCCESS WOULD LOOK LIKE
      </span>

      <h3>{goalDetails.target}</h3>

      <p>
        Your original success target from Goal Setup.
      </p>
    </div>
  ) : (
    <div className="ar-score-banner ar-score-banner-small">
      <strong>Your success target is unavailable.</strong>
      <p>
        We could not retrieve a saved target from Goal Setup.
        Your assessment result is still available below.
      </p>
    </div>
  )}

  <div className="ar-score-banner ar-score-banner-small">
    <span className="ar-eyebrow">
      WHAT YOUR INITIAL ASSESSMENT REVEALED
    </span>

    {isFullyEvaluated && percentage !== null ? (
      <>
        <h3>
          Your current demonstrated score: {percentage}%
        </h3>

        <p>
          You earned {earnedPoints} out of {possiblePoints} points
          in your initial assessment.
        </p>
      </>
    ) : (
      <>
        <h3>Final assessment score is pending.</h3>

        <p>
          {evaluatedCount} out of {answers.length} questions
          have been evaluated. We will show your final
          percentage once all questions are evaluated.
        </p>
      </>
    )}
  </div>

  {goalDetails?.target && isFullyEvaluated && percentage !== null && (
    <p>
      <strong>What this means:</strong> Your saved target describes
      the outcome you want to achieve. Your {percentage}% assessment
      score gives you a measured starting point. Use this result
      to identify the skills you need to strengthen before
      reaching your target.
    </p>
  )}
</section>
        <section className="ar-panel">
          <div className="ar-section-heading">
            <div>
              <span className="ar-eyebrow">EVALUATION</span>
              <h2>Performance summary</h2>
            </div>
            <span className="ar-count-badge">
              {evaluatedCount === answers.length && answers.length > 0
                ? "Evaluated"
                : "Partially evaluated"}
            </span>
          </div>

          <div className="ar-score-banner ar-score-banner-small">
            <strong>Use this result to guide your next practice session.</strong>
            <p>
              Score is calculated only from questions that have actually been
              evaluated. Pending coding or written answers are not treated as
              correct.
            </p>
            <p>
              Evaluated points: {earnedPoints}/{possiblePoints}
            </p>
          </div>
        </section>

        <section className="ar-panel">
          <div className="ar-section-heading">
            <div>
              <span className="ar-eyebrow">SKILL ANALYSIS</span>
              <h2>Strengths and areas to improve</h2>
            </div>
          </div>

          {answers.length === 0 ? (
            <p>No question responses were returned by the server.</p>
          ) : (
            <div className="ar-analysis-list">
              {[
                ...new Set(answers.map((answer) => getQuestionType(answer))),
              ].map((type) => {
                const group = answers.filter(
                  (answer) => getQuestionType(answer) === type
                );
                const checked = group.filter((answer) => answer.evaluated);
                const groupEarned = checked.reduce(
                  (sum, answer) => sum + (Number(answer.pointsEarned) || 0),
                  0
                );
                const groupPossible = checked.reduce(
                  (sum, answer) => sum + (Number(answer.maxPoints) || 0),
                  0
                );
                const score =
                  groupPossible > 0
                    ? Math.round((groupEarned / groupPossible) * 100)
                    : null;

                return (
                  <div className="ar-analysis-item" key={type}>
                    <div className="ar-analysis-top">
                      <strong>{type}</strong>
                      <span>
                        {score === null ? "Not evaluated" : `${score}%`}
                      </span>
                    </div>
                    <p>
                      {checked.length} of {group.length} questions evaluated
                    </p>
                    <div className="ar-progress">
                      <div
                        style={{ width: `${score ?? 0}%` }}
                        className="ar-progress-fill"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="ar-panel">
          <div className="ar-section-heading">
            <div>
              <span className="ar-eyebrow">YOUR RESPONSES</span>
              <h2>Review submitted work</h2>
              <p>Open any stage to review the question and your response.</p>
            </div>
            <span className="ar-count-badge">{answers.length} stages</span>
          </div>

          <div className="ar-question-list">
            {answers.map((answer, index) => {
              const status = getStatus(answer);
              const selectedText = getSelectedOption(answer);
              const options = Array.isArray(answer.options)
                ? answer.options
                : [];

              return (
                <article className="ar-question-card" key={answer.questionId || index}>
                  <button
                    type="button"
                    className="ar-question-toggle"
                    onClick={() => toggleQuestion(index)}
                    aria-expanded={Boolean(openQuestions[index])}
                  >
                    <span className="ar-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <span className="ar-question-title">
                      <strong>{getQuestionType(answer)}</strong>
                      <small>
                        {answer.topic || answer.skill || assessment.skill || "General"}
                      </small>
                    </span>

                    <span
                      className={`ar-pill ${
                        status === "Evaluated"
                          ? "is-evaluated"
                          : status === "Attempted"
                          ? "is-attempted"
                          : "is-pending"
                      }`}
                    >
                      {status}
                    </span>

                    <span className="ar-expand-icon">
                      {openQuestions[index] ? "âˆ’" : "+"}
                    </span>
                  </button>

                  {openQuestions[index] && (
                    <div className="ar-question-body">
                      <span className="ar-eyebrow">QUESTION</span>
                      <p className="ar-question-text">
                        {answer.question || answer.description || "Question text is unavailable."}
                      </p>

                      {options.length > 0 && (
                        <div className="ar-options">
                          <span className="ar-eyebrow">OPTIONS</span>
                          <ul>
                            {options.map((option, optionIndex) => {
                              const optionLabel = String(
                                option.label || option.value || ""
                              );
                              const chosen =
                                normalize(option.value) ===
                                  normalize(answer.selectedAnswer) ||
                                normalize(option.label) ===
                                  normalize(answer.selectedAnswer);

                              return (
                                <li
                                  key={`${optionIndex}-${optionLabel}`}
                                  className={chosen ? "ar-option-selected" : ""}
                                >
                                  <span className="ar-option-letter">
                                    {String.fromCharCode(65 + optionIndex)}.
                                  </span>
                                  <span>{optionLabel}</span>
                                  {chosen && (
                                    <span className="ar-your-choice">
                                      Your choice
                                    </span>
                                  )}
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      )}

                      <span className="ar-eyebrow">YOUR RESPONSE</span>

                      {selectedText !== "" ? (
                        <div className="ar-response-box">
                          <strong>Selected option:</strong> {selectedText}
                        </div>
                      ) : null}

                      {answer.answerText?.trim() ? (
                        <div className="ar-response-box">
                          <strong>Your answer:</strong>
                          <p>{answer.answerText}</p>
                        </div>
                      ) : null}

                      {answer.submittedCode?.trim() ? (
                        <div className="ar-code-block">
                          <strong>Your submitted code</strong>
                          <pre>
                            <code>{answer.submittedCode}</code>
                          </pre>
                        </div>
                      ) : null}

                      {!selectedText &&
                        !answer.answerText?.trim() &&
                        !answer.submittedCode?.trim() && (
                          <div className="ar-response-box">
                            No response was saved for this question.
                          </div>
                        )}
                      <div
                        className={`ar-evaluation-box ${
                          answer.evaluated
                            ? Number(answer.pointsEarned) >= Number(answer.maxPoints)
                              ? "is-correct"
                              : "is-incorrect"
                            : "is-awaiting"
                        }`}
                      >
                        <strong>Evaluation: </strong>
                        {getEvaluationText(answer)}
                      </div>

                      {answer.evaluated && (
                        <div className="ar-result-box">
                          <strong>Result: </strong>
                          {Number(answer.pointsEarned) >= Number(answer.maxPoints)
                            ? "Correct"
                            : "Incorrect"}
                        </div>
                      )}

                      <p className="ar-time">
                        Time recorded: {Number(answer.timeTaken) || 0}s
                      </p>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
        <section className="ar-learning-panel">
          <h2>Continue your learning journey</h2>
          <p>
            Review your submitted work, practise topics that need improvement,
            and return to your dashboard to continue learning.
          </p>
          <div className="ar-actions">
           <button
  type="button"
  className="ar-primary"
  disabled={!assessmentId || !skill}

onClick={() => {
  const currentAssessmentId =
    result?.assessment?._id ||
    result?.assessmentId ||
    assessmentId;

  const currentSkill =
    result?.assessment?.skill ||
    result?.skill ||
    assessment.skill ||
    location.state?.skill ||
    localStorage.getItem("skillforgeSelectedSkill") ||
    "";

  if (!currentAssessmentId || !currentSkill) {
    setError("Assessment ID or skill is missing. Please reload the result.");
    return;
  }

  localStorage.setItem(
    "skillforgeAssessmentId",
    String(currentAssessmentId)
  );
  localStorage.setItem("skillforgeSelectedSkill", currentSkill);

  navigate("/JourneyDuration", {
    state: {
      assessmentId: String(currentAssessmentId),
      skill: currentSkill,
    },
  });
}}
>
  Choose Journey Duration
</button>
          </div>
        </section>

        <footer className="ar-footer">
          <strong>SkillForge</strong>
          <span>We measure progress through evidence.</span>
          {assessment.completedAt && (
            <small>
              Submitted: {new Date(assessment.completedAt).toLocaleString()}
            </small>
          )}
        </footer>
      </div>
    </main>
  );
};

export default AssessmentResult;
