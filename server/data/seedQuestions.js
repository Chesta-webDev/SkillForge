
const fs = require("node:fs");
const path = require("node:path");
const Question = require("../models/Question");
const connectDB = require("../config/db");

const questionBankPath = path.join(__dirname, "questions.json");

function makeOptions(options = []) {
  return options.map(({ label, value }) => ({ label, value }));
}

function buildQuestionDocuments(bank) {
  const documents = [];

  for (const item of bank) {
    const {
      skill,
      topic,
      language = "javascript",
      concept,
      output,
      debugMCQ,
      debugCode,
      coding,
      explanation,
      modification,
    } = item;

    if (!skill || !topic) {
      throw new Error("Every skill entry must have a skill and topic.");
    }

    for (const [stage, question] of [
      ["CONCEPT", concept],
      ["OUTPUT", output],
      ["DEBUG", debugMCQ],
    ]) {
      if (!question) continue;

      documents.push({
        skill,
        topic,
        stage,
        type: "mcq",
        question: question.question,
        options: makeOptions(question.options),
        correctAnswer: question.correctAnswer,
        language,
        difficulty: "hard",
        points: 2,
        active: true,
      });
    }

    if (debugCode) {
      documents.push({
        skill,
        topic,
        stage: "DEBUG",
        type: "code",
        question: debugCode.question,
        starterCode: debugCode.starterCode || "",
        language,
        difficulty: "hard",
        points: 3,
        active: true,
      });
    }

    if (coding) {
      documents.push({
        skill,
        topic,
        stage: "CODING",
        type: "code",
        question: coding.question,
        starterCode: coding.starterCode || "",
        testCases: (coding.testCases || []).map((test) => ({
          input: test.input || "",
          expectedOutput: test.expectedOutput || "",
          hidden: true,
        })),
        language,
        difficulty: "hard",
        points: 5,
        active: true,
      });
    }

    if (explanation) {
      documents.push({
        skill,
        topic,
        stage: "EXPLANATION",
        type: "explanation",
        question: explanation.question,
        explanationQuestions: explanation.explanationQuestions || [],
        language,
        difficulty: "hard",
        points: 3,
        active: true,
      });
    }

    if (modification) {
      documents.push({
        skill,
        topic,
        stage: "MODIFICATION",
        type: "modification",
        question: modification.question,
        starterCode: modification.starterCode || "",
        modificationPrompt: modification.modificationPrompt || "",
        testCases: (modification.testCases || []).map((test) => ({
          input: test.input || "",
          expectedOutput: test.expectedOutput || "",
          hidden: true,
        })),
        language,
        difficulty: "hard",
        points: 5,
        active: true,
      });
    }
  }

  return documents;
}

async function seedQuestions() {
  try {
    const rawData = fs.readFileSync(questionBankPath, "utf8");
    const bank = JSON.parse(rawData);

    if (!Array.isArray(bank) || bank.length === 0) {
      throw new Error("questions.json must contain a non-empty array.");
    }

    const documents = buildQuestionDocuments(bank);

    if (documents.length === 0) {
      throw new Error("No valid questions were found in questions.json.");
    }

    await connectDB();

    await Question.deleteMany({
      skill: { $in: bank.map((item) => item.skill) },
    });

    await Question.insertMany(documents);

    console.log(
      `Seeded ${documents.length} questions across ${bank.length} skills.`
    );
    console.log("Skills:", bank.map((item) => item.skill).join(", "));
  } catch (error) {
    console.error("Question seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    const mongoose = require("mongoose");

    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
}

seedQuestions();
