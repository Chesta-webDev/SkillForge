
const mongoose = require("mongoose");

const assessmentResponseSchema = new mongoose.Schema(
  {
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Question",
      required: true,
    },
stage: {
  type: String,
  enum: [
    "CONCEPT",
    "OUTPUT",
    "CODING",
    "DEBUG",
    "EXPLANATION",
    "MODIFICATION",
  ],
},
answer: { type: mongoose.Schema.Types.Mixed, default: "" },
isCorrect: { type: Boolean, default: false },
feedback: { type: String, default: "" },


    selectedAnswer: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },

    answerText: {
      type: String,
      default: "",
    },

    submittedCode: {
      type: String,
      default: "",
    },

    status: {
      type: String,
      enum: ["NOT_ATTEMPTED", "SUBMITTED"],
      default: "NOT_ATTEMPTED",
    },

    evaluated: {
      type: Boolean,
      default: false,
    },

    pointsEarned: {
      type: Number,
      default: 0,
      min: 0,
    },

    maxPoints: {
      type: Number,
      default: 1,
      min: 0,
    },

    evaluationFeedback: {
      type: String,
      default: "",
    },

    timeTaken: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { _id: false }
);

const assessmentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
user: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "User",
  index: true,
},
    skill: {
      type: String,
      required: true,
    },

   assessmentType: {
  type: String,
  enum: ["normal", "company"],
  default: "normal",
  index: true,
},

candidateAssessmentId: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "CandidateAssessment",
  default: null,
  index: true,
}, 
expiresAt: { type: Date, default: null },
submittedAt: { type: Date, default: null },
    journeyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Journey",
    },

    questions: {
      type: [assessmentResponseSchema],
      default: [],
    },

    score: {
      type: Number,
      default: 0,
      min: 0,
    },

    totalQuestions: {
      type: Number,
      default: 0,
    },

    totalPoints: {
      type: Number,
      default: 0,
      min: 0,
    },
stageStats: {
  type: mongoose.Schema.Types.Mixed,
  default: {},
},
    durationSeconds: {
      type: Number,
      default: 1800,
    },

    startedAt: {
      type: Date,
      default: Date.now,
    },

    deadlineAt: {
      type: Date,
    },

    completedAt: {
      type: Date,
    },

    status: {
      type: String,
      enum: ["in_progress", "completed", "incomplete"],
      default: "in_progress",
    },
   
  },
  { timestamps: true }
);

module.exports = mongoose.model("Assessment", assessmentSchema);
