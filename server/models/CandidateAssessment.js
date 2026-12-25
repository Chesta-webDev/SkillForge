const mongoose = require("mongoose");

const candidateAssessmentSchema = new mongoose.Schema(
  {
    candidateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
      index: true,
    },

    jobProfileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "JobProfile",
      required: true,
      index: true,
    },

    assessmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Assessment",
      default: null,
    },

    score: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },

    status: {
      type: String,
      enum: ["invited", "in-progress", "completed", "reviewed"],
      default: "invited",
    },
    candidateConsent: {
  type: String,
  enum: ["pending", "granted", "declined"],
  default: "pending",
},
consentedAt: {
  type: Date,
  default: null,
},

    invitedAt: {
      type: Date,
      default: Date.now,
    },

    completedAt: {
      type: Date,
      default: null,
    },

    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

candidateAssessmentSchema.index(
  { candidateId: 1, jobProfileId: 1 },
  { unique: true }
);

module.exports = mongoose.model(
  "CandidateAssessment",
  candidateAssessmentSchema
);