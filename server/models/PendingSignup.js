
const mongoose = require("mongoose");

const pendingSignupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      unique: true,
    },

    password: {
      type: String,
      required: true,
    },

    emailOtpHash: {
      type: String,
      required: true,
    },

    emailOtpExpires: {
      type: Date,
      required: true,
    },

    emailOtpAttempts: {
      type: Number,
      default: 0,
    },

    emailOtpResendAt: {
      type: Date,
      default: null,
    },

   expiresAt: {
  type: Date,
  default: () => new Date(Date.now() + 15 * 60 * 1000),
  expires: 0,
},
  },
  {
    timestamps: true,
  }
);

const PendingSignup = mongoose.model(
  "PendingSignup",
  pendingSignupSchema
);

module.exports = PendingSignup;
