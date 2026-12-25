const mongoose = require("mongoose");

const weeklyCheckInSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    weekKey: {
      type: String,
      required: true,
    },
    hardestTopic: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    confidence: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    consistency: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    reflection: {
      type: String,
      default: "",
      maxlength: 1000,
    },
  },
  { timestamps: true }
);

weeklyCheckInSchema.index(
  { userId: 1, weekKey: 1 },
  { unique: true }
);

module.exports = mongoose.model(
  "WeeklyCheckIn",
  weeklyCheckInSchema
);