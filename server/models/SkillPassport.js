const mongoose = require("mongoose");
const crypto = require("crypto");

const skillPassportSchema = new mongoose.Schema(
  {
    passportId: {
      type: String,
      unique: true,
      required: true,
      default: () => crypto.randomUUID(),
      index: true,
    },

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
      trim: true,
    },

    status: {
      type: String,
      enum: ["ACTIVE", "REVOKED"],
      default: "ACTIVE",
    },

    issuedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

skillPassportSchema.index(
  { userId: 1, journeyId: 1 },
  { unique: true }
);

module.exports =
  mongoose.models.SkillPassport ||
  mongoose.model("SkillPassport", skillPassportSchema);
