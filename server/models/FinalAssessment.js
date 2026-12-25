
const mongoose = require("mongoose");

// ==========================================
// FINAL ASSESSMENT QUESTION ANSWER
// ==========================================

const finalAnswerSchema = new mongoose.Schema(
  {
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DailyQuestion",
      required: true,
    },

    questionType: {
      type: String,
      enum: ["CONCEPT", "MCQ", "CODING", "DEBUG"],
      required: true,
    },

    selectedAnswer: {
      type: Number,
      default: null,
    },

    submittedCode: {
      type: String,
      default: "",
    },

    language: {
      type: String,
      default: "",
    },

    isCorrect: {
      type: Boolean,
      default: false,
    },

    evaluationStatus: {
      type: String,
      enum: ["PENDING", "EVALUATED", "RUNNER_ERROR", "NOT_REQUIRED"],
      default: "PENDING",
    },

    testCasesPassed: {
      type: Number,
      default: 0,
    },

    totalTestCases: {
      type: Number,
      default: 0,
    },

    feedback: {
      type: String,
      default: "",
    },

    pointsEarned: {
      type: Number,
      default: 0,
      min: 0,
    },

    pointsPossible: {
      type: Number,
      default: 1,
      min: 1,
    },

    topic: {
      type: String,
      default: "General",
    },

    difficulty: {
      type: String,
      enum: ["EASY", "MEDIUM", "HARD"],
      default: "MEDIUM",
    },
  },
  { _id: false }
);

// ==========================================
// FINAL ASSESSMENT
// ==========================================

const finalAssessmentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    journeyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Journey",
      required: true,
      index: true,
    },

    skill: {
      type: String,
      required: true,
      trim: true,
    },

    questions: {
      type: [finalAnswerSchema],
      validate: {
        validator: (questions) => questions.length > 0,
        message: "Final Assessment must contain at least one question.",
      },
    },

    status: {
      type: String,
      enum: ["in-progress", "completed"],
      default: "in-progress",
      index: true,
    },

    score: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },

    correctCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    totalQuestions: {
      type: Number,
      default: 0,
      min: 0,
    },

    totalPointsEarned: {
      type: Number,
      default: 0,
      min: 0,
    },

    totalPointsPossible: {
      type: Number,
      default: 0,
      min: 0,
    },

    startedAt: {
      type: Date,
      default: Date.now,
    },

    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// One final assessment attempt per journey.
finalAssessmentSchema.index(
  { userId: 1, journeyId: 1 },
  { unique: true }
);

module.exports =
  mongoose.models.FinalAssessment ||
  mongoose.model("FinalAssessment", finalAssessmentSchema);
