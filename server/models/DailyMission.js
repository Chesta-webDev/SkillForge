const mongoose = require("mongoose");

const missionTaskSchema = new mongoose.Schema({
  key: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, default: "" },
  topic: { type: String, default: "General" },
  type: { type: String, enum: ["LEARN", "PRACTICE", "REVIEW"], required: true },
  status: { type: String, enum: ["NOT_STARTED", "IN_PROGRESS", "COMPLETED"], default: "NOT_STARTED" },
  startedAt: { type: Date, default: null },
  completedAt: { type: Date, default: null },
});

const dailyMissionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  journeyId: { type: mongoose.Schema.Types.ObjectId, ref: "Journey", required: true },
  dayNumber: { type: Number, required: true },
  dateKey: { type: String, required: true },
  skill: { type: String, required: true },
  tasks: { type: [missionTaskSchema], default: [] },
}, { timestamps: true });

dailyMissionSchema.index({ userId: 1, journeyId: 1, dateKey: 1 }, { unique: true });
module.exports = mongoose.model("DailyMission", dailyMissionSchema);
