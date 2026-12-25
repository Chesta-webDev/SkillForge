// const mongoose = require("mongoose");

// const dailyAnswerSchema = new mongoose.Schema({
//   questionId: { type: mongoose.Schema.Types.ObjectId, ref: "DailyQuestion", required: true },
//   selectedAnswer: { type: Number, default: null },
//   isCorrect: { type: Boolean, default: false },
//   pointsEarned: { type: Number, default: 0 },
//   pointsPossible: { type: Number, default: 1 },
//   topic: { type: String, default: "General" },
//   difficulty: { type: String, default: "MEDIUM" },
// }, { _id: false });

// const dailyAssessmentSchema = new mongoose.Schema({
//   userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
//   journeyId: { type: mongoose.Schema.Types.ObjectId, ref: "Journey", required: true },
//   skill: { type: String, required: true },
//   dayNumber: { type: Number, required: true },
//   dateKey: { type: String, required: true },
//   difficulty: { type: String, enum: ["EASY", "MEDIUM", "HARD"], default: "EASY" },
//   questions: { type: [dailyAnswerSchema], default: [] },
//   status: { type: String, enum: ["in-progress", "completed"], default: "in-progress" },
//   score: { type: Number, default: null },
//   correctCount: { type: Number, default: 0 },
//   completedAt: { type: Date, default: null },
// }, { timestamps: true });

// dailyAssessmentSchema.index({ userId: 1, journeyId: 1, dateKey: 1 }, { unique: true });
// module.exports = mongoose.model("DailyAssessment", dailyAssessmentSchema);

const mongoose = require("mongoose");

const dailyAnswerSchema = new mongoose.Schema(
  {
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DailyQuestion",
      required: true,
    },

    // Question classification
    questionType: {
      type: String,
      enum: ["CONCEPT", "MCQ", "CODING", "DEBUG"],
      default: "CONCEPT",
    },

    // Existing MCQ answer field
    selectedAnswer: {
      type: Number,
      default: null,
    },

    // Coding and debugging submissions
    submittedCode: {
      type: String,
      default: "",
    },
    language: {
      type: String,
      default: "",
    },

    // Other evaluator submissions (browser/API/SQL/Mongo/Git)
    submittedAnswer: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },

    // Evaluation result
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
      min: 0,
    },
    totalTestCases: {
      type: Number,
      default: 0,
      min: 0,
    },

    feedback: {
      type: String,
      default: "",
    },

    // Preserve existing scoring fields
    pointsEarned: {
      type: Number,
      default: 0,
    },
    pointsPossible: {
      type: Number,
      default: 1,
    },

    topic: {
      type: String,
      default: "General",
    },
    difficulty: {
      type: String,
      default: "MEDIUM",
    },
  },
  { _id: false }
);

const dailyAssessmentSchema = new mongoose.Schema(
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
    },

    skill: {
      type: String,
      required: true,
    },

    dayNumber: {
      type: Number,
      required: true,
    },

    dateKey: {
      type: String,
      required: true,
    },

    difficulty: {
      type: String,
      enum: ["EASY", "MEDIUM", "HARD"],
      default: "EASY",
    },

    questions: {
      type: [dailyAnswerSchema],
      default: [],
    },

    status: {
      type: String,
      enum: ["in-progress", "completed"],
      default: "in-progress",
    },

    score: {
      type: Number,
      default: null,
    },

    correctCount: {
      type: Number,
      default: 0,
    },

    completedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// One daily assessment per user per journey per date
dailyAssessmentSchema.index(
  { userId: 1, journeyId: 1, dateKey: 1 },
  { unique: true }
);

module.exports =
  mongoose.models.DailyAssessment ||
  mongoose.model("DailyAssessment", dailyAssessmentSchema);
