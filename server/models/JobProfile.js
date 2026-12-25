const mongoose = require("mongoose");

const jobProfileSchema = new mongoose.Schema(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
      index: true,
    },

    jobTitle: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    requiredSkills: [
      {
        type: String,
        trim: true,
      },
    ],

    experienceLevel: {
      type: String,
      enum: ["fresher", "entry-level", "intermediate", "experienced"],
      default: "fresher",
    },

    minimumExperience: {
      type: Number,
      min: 0,
      default: 0,
    },

    eligibilityCriteria: {
      type: String,
      trim: true,
      default: "",
    },

    location: {
      type: String,
      trim: true,
      default: "Remote",
    },

    status: {
      type: String,
      enum: ["draft", "active", "closed"],
      default: "draft",
    },

    applicationDeadline: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("JobProfile", jobProfileSchema);