
const mongoose = require("mongoose");

const Journey = require("../models/Journey");
const DailyQuestion = require("../models/DailyQuestion");
const DailyAssessment = require("../models/DailyAssessment");
const FinalAssessment = require("../models/FinalAssessment");
const { createNotification } = require("../services/notificationService");

const {
  getEvaluator,
} = require("../services/evaluators/evaluatorRegistry");

const TOTAL_QUESTIONS = 10;

const QUESTION_DISTRIBUTION = {
  MCQ: 4,
  CODING: 3,
  DEBUG: 3,
};

const normalizeSkill = (skill) => {
  const normalized = String(skill || "")
    .trim()
    .replace(/\.js$/i, "");

  if (/^(cpp|c\+\+)$/i.test(normalized)) {
    return "C++";
  }

  if (/^(express|expressjs)$/i.test(normalized)) {
    return "Express.js";
  }

  return normalized;
};

const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const shuffle = (items) =>
  [...items].sort(() => Math.random() - 0.5);

const isEvaluatorAvailable = (name) => {
  try {
    getEvaluator(name);
    return true;
  } catch {
    return false;
  }
};

const isValidQuestion = (question, type) => {
  if (normalizeQuestionType(question.type) !== type) {
    return false;
  }

  if (type === "MCQ") {
    const correctAnswer = Number(question.correctAnswer);

    return (
      question.correctAnswer !== null &&
      Number.isInteger(correctAnswer) &&
      correctAnswer >= 0 &&
      correctAnswer < (question.options || []).length &&
      (question.options || []).length >= 2
    );
  }

  if (!isEvaluatorAvailable(question.evaluator)) {
    return false;
  }

  if (!Array.isArray(question.supportedLanguages) ||
      question.supportedLanguages.length === 0) {
    return false;
  }

  if (question.evaluator === "JUDGE0") {
    return (
      Array.isArray(question.testCases) &&
      question.testCases.length > 0
    );
  }

  if (question.evaluator === "BROWSER") {
    const tests = question.evaluationConfig?.browser?.tests || [];
    const assertions = tests.filter((test) =>
      ["ASSERT_TEXT", "ASSERT_SELECTOR", "ASSERT_VALUE", "ASSERT_COUNT"]
        .includes(test.action)
    );

    return assertions.length > 0;
  }

  return false;
};

const buildPublicQuestion = (answer, index, question) => ({
  questionId: String(answer.questionId),
  number: index + 1,
  type: answer.questionType,
  topic: answer.topic,
  difficulty: answer.difficulty,
  question: question.question || "",
  code: question.code || "",
  starterCode: question.starterCode || "",
  options:
    answer.questionType === "MCQ"
      ? question.options || []
      : [],
  evaluator: question.evaluator || "MCQ",
  supportedLanguages: question.supportedLanguages || [],
  submittedAnswer: answer.selectedAnswer,
  submittedCode: answer.submittedCode || "",
  language: answer.language || "",
});

const buildResultQuestion = (answer, index, question) => ({
  ...buildPublicQuestion(answer, index, question),
  correctAnswer:
    answer.questionType === "MCQ"
      ? question.correctAnswer
      : null,
  explanation: question.explanation || "",
  isCorrect: answer.isCorrect,
  evaluationStatus: answer.evaluationStatus,
  testCasesPassed: answer.testCasesPassed,
  totalTestCases: answer.totalTestCases,
  feedback: answer.feedback,
  pointsEarned: answer.pointsEarned,
  pointsPossible: answer.pointsPossible,
});

const getFinalAssessment = async (req, res) => {
  try {
    const userId = req.user._id;
console.log("[FINAL AUTH USER]:", String(userId));
    const journey = await Journey.findOne({
      userId,
      status: "active",
    }).sort({ createdAt: -1 });

    if (!journey) {
      return res.status(404).json({
        success: false,
        message: "No active journey found.",
      });
    }
     console.log(
  "[FINAL ASSESSMENT DEBUG]",
  "Skill:", journey.skill,
  "Journey:", String(journey._id)
);
    const now = new Date();

    if (!journey.endDate || now < new Date(journey.endDate)) {
      return res.status(403).json({
        success: false,
        message: "Final Assessment unlocks after your journey end date.",
        unlockDate: journey.endDate || null,
      });
    }

    let assessment = await FinalAssessment.findOne({
      userId,
      journeyId: journey._id,
    });

    if (assessment) {
      if (assessment.status === "completed") {
        return res.status(409).json({
          success: false,
          message: "Final Assessment is already completed.",
          assessmentId: assessment._id,
        });
      }

      const questionIds = assessment.questions.map(
        (answer) => answer.questionId
      );

      const questionDocs = await DailyQuestion.find({
        _id: { $in: questionIds },
      }).lean();

      const questionMap = new Map(
        questionDocs.map((question) => [
          String(question._id),
          question,
        ])
      );

      return res.json({
        success: true,
        assessment: {
          id: String(assessment._id),
          skill: assessment.skill,
          totalQuestions: assessment.questions.length,
          status: assessment.status,
          startedAt: assessment.startedAt,
          questions: assessment.questions.map((answer, index) =>
            buildPublicQuestion(
              answer,
              index,
              questionMap.get(String(answer.questionId)) || {}
            )
          ),
        },
      });
    }

    const skill = normalizeSkill(journey.skill);

    const skillRegex = new RegExp(
      `^${escapeRegex(skill)}$`,
      "i"
    );

    const [dailyHistory, existingFinals] = await Promise.all([
      DailyAssessment.find({
        userId,
        journeyId: journey._id,
      }).select("questions.questionId").lean(),

      FinalAssessment.find({
        userId,
        journeyId: journey._id,
      }).select("questions.questionId").lean(),
    ]);

    const seenIds = [
      ...dailyHistory.flatMap((item) =>
        (item.questions || []).map((answer) =>
          String(answer.questionId)
        )
      ),
      ...existingFinals.flatMap((item) =>
        (item.questions || []).map((answer) =>
          String(answer.questionId)
        )
      ),
    ];

    const selected = [];

    for (const [type, count] of Object.entries(
      QUESTION_DISTRIBUTION
    )) {
      const typeFilter =
        type === "MCQ"
          ? { type: { $in: ["MCQ", "CONCEPT"] } }
          : { type };

      const candidates = await DailyQuestion.find({
        skill: skillRegex,
        status: "PUBLISHED",
        ...typeFilter,
        _id: {
          $nin: seenIds.map((id) =>
            new mongoose.Types.ObjectId(id)
          ),
        },
      }).lean();

      const validCandidates = shuffle(
        candidates.filter((question) =>
          isValidQuestion(question, type)
        )
      );

      if (validCandidates.length < count) {
        return res.status(400).json({
          success: false,
          message: `Not enough unseen ${type} questions available. Required: ${count}, available: ${validCandidates.length}.`,
        });
      }

      selected.push(...validCandidates.slice(0, count));
    }

    if (selected.length !== TOTAL_QUESTIONS) {
      return res.status(400).json({
        success: false,
        message: "Unable to prepare all 10 Final Assessment questions.",
      });
    }

    const questionDocs = selected.map((question) => ({
      questionId: question._id,
      questionType: normalizeQuestionType(question.type),
      selectedAnswer: null,
      submittedCode: "",
      language: "",
      isCorrect: false,
      evaluationStatus: "PENDING",
      testCasesPassed: 0,
      totalTestCases: 0,
      feedback: "",
      pointsEarned: 0,
      pointsPossible: Math.max(1, Number(question.points || 1)),
      topic: question.topic || "General",
      difficulty: question.difficulty || "MEDIUM",
    }));

    assessment = await FinalAssessment.create({
      userId,
      journeyId: journey._id,
      skill: journey.skill,
      questions: questionDocs,
      totalQuestions: TOTAL_QUESTIONS,
      status: "in-progress",
    });

    const questionMap = new Map(
      selected.map((question) => [
        String(question._id),
        question,
      ])
    );

    return res.status(201).json({
      success: true,
      message: "Final Assessment is ready.",
      assessment: {
        id: String(assessment._id),
        skill: assessment.skill,
        totalQuestions: assessment.questions.length,
        status: assessment.status,
        startedAt: assessment.startedAt,
        questions: assessment.questions.map((answer, index) =>
          buildPublicQuestion(
            answer,
            index,
            questionMap.get(String(answer.questionId)) || {}
          )
        ),
      },
    });
  } catch (error) {
    console.error("Final Assessment load error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Final Assessment is already being prepared. Please reload.",
      });
    }

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Could not load Final Assessment.",
    });
  }
};

const submitFinalAssessment = async (req, res) => {
  try {
    const { assessmentId, answers } = req.body;

    if (!assessmentId || !Array.isArray(answers)) {
      return res.status(400).json({
        success: false,
        message: "assessmentId and answers are required.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(assessmentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid assessmentId.",
      });
    }

    const assessment = await FinalAssessment.findOne({
      _id: assessmentId,
      userId: req.user._id,
    });

    if (!assessment) {
      return res.status(404).json({
        success: false,
        message: "Final Assessment not found.",
      });
    }

    if (assessment.status === "completed") {
      return res.status(409).json({
        success: false,
        message: "Final Assessment is already submitted.",
      });
    }

    const incoming = new Map(
      answers
        .filter((answer) => answer && answer.questionId)
        .map((answer) => [
          String(answer.questionId),
          answer,
        ])
    );

    const questionIds = assessment.questions.map(
      (answer) => answer.questionId
    );

    const questions = await DailyQuestion.find({
      _id: { $in: questionIds },
    }).lean();

    const questionMap = new Map(
      questions.map((question) => [
        String(question._id),
        question,
      ])
    );

    let earned = 0;
    let possible = 0;
    let correctCount = 0;
    let runnerErrors = 0;

    for (const answer of assessment.questions) {
      const question = questionMap.get(
        String(answer.questionId)
      );

      if (!question) {
        answer.evaluationStatus = "RUNNER_ERROR";
        answer.feedback = "Question data could not be loaded.";
        runnerErrors++;
        continue;
      }

      const submitted =
        incoming.get(String(answer.questionId)) || {};

      const type = normalizeQuestionType(question.type);

      answer.pointsPossible = Math.max(
        1,
        Number(question.points || 1)
      );

      answer.isCorrect = false;
      answer.pointsEarned = 0;
      answer.feedback = "";
      answer.evaluationStatus = "EVALUATED";
      answer.testCasesPassed = 0;
      answer.totalTestCases = 0;

      if (type === "MCQ") {
        const selected = Number(submitted.selectedAnswer);

        answer.selectedAnswer =
          Number.isInteger(selected) &&
          selected >= 0 &&
          selected < (question.options || []).length
            ? selected
            : null;

        answer.isCorrect =
          answer.selectedAnswer !== null &&
          answer.selectedAnswer === Number(question.correctAnswer);

        answer.pointsEarned = answer.isCorrect
          ? answer.pointsPossible
          : 0;

        answer.feedback = answer.isCorrect
          ? "Correct answer."
          : "Incorrect or unanswered.";
      } else if (
        type === "CODING" ||
        type === "DEBUG"
      ) {
        const sourceCode = String(
          submitted.submittedCode || ""
        );

        const language = String(
          submitted.language || ""
        ).toLowerCase();

        answer.submittedCode = sourceCode;
        answer.language = language;

        const supportedLanguages = (
          question.supportedLanguages || []
        ).map((item) => String(item).toLowerCase());

        if (!sourceCode.trim()) {
          answer.feedback = "Code submission is empty.";
        } else if (sourceCode.length > 20000) {
          answer.feedback = "Code exceeds the allowed size.";
        } else if (!supportedLanguages.includes(language)) {
          answer.feedback = "Unsupported programming language.";
        } else {
          try {
            const evaluator = getEvaluator(question.evaluator);

            const result = await evaluator.evaluate({
              sourceCode,
              language,
              testCases: (question.testCases || []).map((test) => ({
                input: test.input || "",
                expectedOutput: test.expectedOutput,
              })),
              question,
              submitted,
            });

            if (!result || !result.evaluated) {
              answer.evaluationStatus = "RUNNER_ERROR";
              answer.feedback =
                result?.reason || "Evaluation could not be completed.";
              runnerErrors++;
            } else {
              const results = result.results || [];

              const passed = results.filter(
                (item) => item.passed
              ).length;

              const total =
                Number(result.totalTestCases) ||
                results.length;

              answer.testCasesPassed = passed;
              answer.totalTestCases = total;
              answer.isCorrect =
                total > 0 && passed === total;

              answer.pointsEarned = total
                ? Math.round(
                    (passed / total) * answer.pointsPossible
                  )
                : 0;

              answer.feedback =
                result.reason ||
                `${passed} out of ${total} test cases passed.`;
            }
          } catch (error) {
            answer.evaluationStatus = "RUNNER_ERROR";
            answer.feedback =
              error.message || "Evaluation failed.";
            runnerErrors++;
          }
        }
      } else {
        answer.feedback = "Unsupported question type.";
      }

      earned += answer.pointsEarned;
      possible += answer.pointsPossible;

      if (answer.isCorrect) {
        correctCount++;
      }
    }

    assessment.totalPointsEarned = earned;
    assessment.totalPointsPossible = possible;
    assessment.totalQuestions = assessment.questions.length;
    assessment.correctCount = correctCount;
    assessment.score = possible
      ? Math.round((earned / possible) * 100)
      : 0;

    if (runnerErrors > 0) {
      await assessment.save();

      return res.status(503).json({
        success: false,
        evaluationPending: true,
        message: "Some questions could not be evaluated. Please retry submission.",
        runnerErrors,
      });
    }

    assessment.status = "completed";
    assessment.completedAt = new Date();

    await assessment.save();

    await createNotification({
      userId: req.user._id,
      type: "FINAL_ASSESSMENT_COMPLETED",
      title: "Final Assessment Completed",
      message: `Your final assessment is complete. You scored ${assessment.score}%.`,
      metadata: {
        assessmentId: assessment._id,
        journeyId: assessment.journeyId,
        score: assessment.score,
      },
    });

    const journey = await Journey.findOneAndUpdate(
      {
        _id: assessment.journeyId,
        userId: req.user._id,
        status: "active",
      },
      {
        $set: {
          status: "completed",
          completedAt: assessment.completedAt,
        },
      },
      { new: true }
    );

    return res.json({
      success: true,
      message: "Final Assessment submitted successfully.",
      result: {
        assessmentId: String(assessment._id),
        score: assessment.score,
        correctCount: assessment.correctCount,
        totalQuestions: assessment.totalQuestions,
        status: assessment.status,
        journeyCompleted: Boolean(journey),
      },
    });
  } catch (error) {
    console.error("Final Assessment submit error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Could not submit Final Assessment.",
    });
  }
};

const getFinalResult = async (req, res) => {
  try {
    const filter = {
      userId: req.user._id,
      status: "completed",
    };

    if (req.query.assessmentId) {
      filter._id = req.query.assessmentId;
    }

    const assessment = await FinalAssessment.findOne(filter)
      .sort({ completedAt: -1 });

    if (!assessment) {
      return res.status(404).json({
        success: false,
        message: "No completed Final Assessment found.",
      });
    }

    const questionIds = assessment.questions.map(
      (answer) => answer.questionId
    );

    const questions = await DailyQuestion.find({
      _id: { $in: questionIds },
    }).lean();

    const questionMap = new Map(
      questions.map((question) => [
        String(question._id),
        question,
      ])
    );

    return res.json({
      success: true,
      result: {
        id: String(assessment._id),
        skill: assessment.skill,
        score: assessment.score,
        correctCount: assessment.correctCount,
        totalQuestions: assessment.totalQuestions,
        totalPointsEarned: assessment.totalPointsEarned,
        totalPointsPossible: assessment.totalPointsPossible,
        status: assessment.status,
        startedAt: assessment.startedAt,
        completedAt: assessment.completedAt,
        questions: assessment.questions.map((answer, index) =>
          buildResultQuestion(
            answer,
            index,
            questionMap.get(String(answer.questionId)) || {}
          )
        ),
      },
    });
  } catch (error) {
    console.error("Final Assessment result error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Could not load Final Assessment result.",
    });
  }
};

module.exports = {
  getFinalAssessment,
  submitFinalAssessment,
  getFinalResult,
};
