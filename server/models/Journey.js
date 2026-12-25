// const mongoose = require("mongoose");

// const journeySchema = new mongoose.Schema(
//   {
//     userId: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "User",
//       required: true,
//     },

//     duration: {
//       type: Number,
//       required: true,
//     },

//     status: {
//       type: String,
//       enum: ["active", "completed", "cancelled"],
//       default: "active",
//     },

//     startDate: {
//       type: Date,
//       default: Date.now,
//     },

//     endDate: {
//       type: Date,
//     },
//   },
//   {
//     timestamps: true,
//   }
// );

// const Journey = mongoose.model("Journey", journeySchema);

// module.exports = Journey;



const mongoose = require("mongoose");

const learningPlanItemSchema = new mongoose.Schema(
  {
    topic: {
      type: String,
      required: true,
    },

    score: {
      type: Number,
      default: null,
      min: 0,
      max: 100,
    },

    level: {
      type: String,
      enum: [
        "STRONG",
        "GOOD",
        "NEEDS_PRACTICE",
        "WEAK",
        "NOT_EVALUATED",
      ],
      default: "NOT_EVALUATED",
    },

    recommendedFocus: {
      type: String,
      default: "Practice this topic",
    },
  },
  { _id: false }
);

const journeySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    skill: {
      type: String,
      required: true,
      trim: true,
    },

    assessmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Assessment",
      required: true,
    },

    duration: {
      type: Number,
      required: true,
      enum: [30, 60, 90],
    },

    learningPlan: {
      type: [learningPlanItemSchema],
      default: [],
    },

    planGeneratedAt: {
      type: Date,
      default: null,
    },

    status: {
      type: String,
      enum: ["active", "completed", "cancelled"],
      default: "active",
    },

    startDate: {
      type: Date,
      default: Date.now,
    },

    endDate: {
      type: Date,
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

journeySchema.index({ userId: 1, status: 1 });
journeySchema.index(
  { userId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: "active",
    },
    name: "one_active_journey_per_user",
  }
);
const Journey = mongoose.model("Journey", journeySchema);

module.exports = Journey;
