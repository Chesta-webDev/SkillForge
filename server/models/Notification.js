const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    type: {
      type: String,
      enum: [
        "ASSESSMENT_COMPLETED",
        "DAILY_PRACTICE_COMPLETED",
        "FINAL_ASSESSMENT_COMPLETED",
        "PASSPORT_GENERATED",
        "JOURNEY_UPDATE",
        "PRACTICE_REMINDER",
        "PAYMENT_SUCCESS",
      ],
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },

    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },

    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
dedupeKey: {
  type: String,
  trim: true,
},
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true }
);

notificationSchema.index({ userId: 1, createdAt: -1 });
notificationSchema.index(
  { dedupeKey: 1 },
  { unique: true, sparse: true }
);
module.exports = mongoose.model("Notification", notificationSchema);
