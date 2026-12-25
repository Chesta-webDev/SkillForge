require("dotenv").config();

const mongoose = require("mongoose");
const Journey = require("../models/Journey");
const DailyQuestion = require("../models/DailyQuestion");
const DailyAssessment = require("../models/DailyAssessment");
const FinalAssessment = require("../models/FinalAssessment");

const QUESTION_DISTRIBUTION = {
  MCQ: 4,
  CODING: 3,
  DEBUG: 3,
};

const normalizeSkill = (skill) => {
  const normalized = String(skill || "").trim().replace(/\.js$/i, "");

  if (/^(cpp|c\+\+)$/i.test(normalized)) {
    return "C++";
  }

  return normalized;
};

const normalizeQuestionType = (type) =>
  type === "CONCEPT" ? "MCQ" : type;

const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const isEvaluatorAvailable = (name) => {
  try {
    require("../services/evaluators/evaluatorRegistry").getEvaluator(name);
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
    const answer = Number(question.correctAnswer);

    return (
      question.correctAnswer !== null &&
      Number.isInteger(answer) &&
      answer >= 0 &&
      answer < (question.options || []).length &&
      (question.options || []).length >= 2
    );
  }

  if (!isEvaluatorAvailable(question.evaluator)) {
    return false;
  }

  if (
    !Array.isArray(question.supportedLanguages) ||
    question.supportedLanguages.length === 0
  ) {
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

    return tests.some((test) =>
      ["ASSERT_TEXT", "ASSERT_SELECTOR", "ASSERT_VALUE", "ASSERT_COUNT"]
        .includes(test.action)
    );
  }

  return false;
};

async function checkAvailability() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected.");

    const journeys = await Journey.find({
      status: "active",
    }).sort({ createdAt: -1 }).lean();

    if (!journeys.length) {
      console.log("No active journeys found.");
      return;
    }

    console.log(`\nActive journeys found: ${journeys.length}`);

    for (const journey of journeys) {
      const userId = journey.userId;
      const journeyId = journey._id;
      const skill = normalizeSkill(journey.skill);

      const skillRegex = new RegExp(
        `^${escapeRegex(skill)}$`,
        "i"
      );

      const [dailyHistory, existingFinals] = await Promise.all([
        DailyAssessment.find({ userId, journeyId })
          .select("questions.questionId")
          .lean(),

        FinalAssessment.find({ userId, journeyId })
          .select("questions.questionId")
          .lean(),
      ]);

      const seenIds = new Set([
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
      ]);

      const questions = await DailyQuestion.find({
        skill: skillRegex,
        status: "PUBLISHED",
      }).lean();

      console.log("\n==================================");
      console.log("USER:", String(userId));
      console.log("JOURNEY:", String(journeyId));
      console.log("SKILL:", skill);
      console.log("==================================");

      for (const [type, required] of Object.entries(
        QUESTION_DISTRIBUTION
      )) {
        const candidates = questions.filter((question) =>
          isValidQuestion(question, type)
        );

        const unseen = candidates.filter(
          (question) => !seenIds.has(String(question._id))
        );

        console.log(`\n${type}`);
        console.log("Valid published:", candidates.length);
        console.log("Already seen:", candidates.length - unseen.length);
        console.log("Unseen available:", unseen.length);
        console.log("Required:", required);
        console.log(
          "Availability:",
          unseen.length >= required ? "SUFFICIENT" : "INSUFFICIENT"
        );
      }
    }

    console.log("\nDiagnostic completed. No database records modified.");
  } catch (error) {
    console.error("Diagnostic failed:", error);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
}

checkAvailability();
