
const mongoose = require("mongoose");

const testCaseSchema = new mongoose.Schema(
  {
    input: { type: String, default: "" },
    expectedOutput: { type: String, required: true },
    hidden: { type: Boolean, default: false },
  },
  { _id: false }
);

const optionSchema = new mongoose.Schema(
  {
    label: { type: String, default: "" },
    value: { type: String, required: true },
  },
  { _id: false }
);

const questionSchema = new mongoose.Schema(
  {
    skill: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

    topic: {
      type: String,
      required: true,
      trim: true,
    },

    // Keep the actual stage names used by SkillForge.
    type: {
      type: String,
      enum: [
        "CONCEPT",
        "OUTPUT",
        "DEBUG",
        "CODING",
        "EXPLANATION",
        "MODIFICATION",
        "VARIANT",
      ],
      required: true,
    },

    // Optional explicit stage for compatibility with assessmentController.
    stage: {
      type: String,
      enum: [
        "CONCEPT",
        "OUTPUT",
        "DEBUG",
        "CODING",
        "EXPLANATION",
        "MODIFICATION",
        "VARIANT",
      ],
    },

    question: {
      type: String,
      required: true,
      trim: true,
    },

    description: { type: String, default: "" },
    code: { type: String, default: "" },
    starterCode: { type: String, default: "" },
    language: { type: String, default: "javascript" },

    options: {
      type: [optionSchema],
      default: [],
    },

    // Supports an MCQ index, string answer, or other answer format.
    correctAnswer: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },

    testCases: {
      type: [testCaseSchema],
      default: [],
    },

    modificationPrompt: { type: String, default: "" },
    explanationQuestions: {
      type: [String],
      default: [],
    },

    // Optional marking guidance for explanation questions.
    evaluationRubric: {
      type: [String],
      default: [],
    },

    difficulty: {
      type: String,
      enum: ["EASY", "MEDIUM", "HARD"],
      default: "MEDIUM",
    },

    points: {
      type: Number,
      default: 1,
      min: 0,
    },

    active: {
      type: Boolean,
      default: true,
      index: true,
    },

    status: {
      type: String,
      enum: ["draft", "published"],
      default: "published",
      index: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.Question ||
  mongoose.model("Question", questionSchema);
