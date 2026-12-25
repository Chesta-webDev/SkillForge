
const mongoose = require("mongoose");

const topicMasterySchema = new mongoose.Schema(
  {
    // User whose competency is being tracked
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // Active learning journey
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

    topic: {
      type: String,
      required: true,
      trim: true,
    },

    subtopic: {
      type: String,
      default: "",
      trim: true,
    },

    // Starting competency from InitialAssessment
    initialScore: {
      type: Number,
      default: null,
      min: 0,
      max: 100,
    },

    // Continuously updated competency
    masteryScore: {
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

    // Performance tracking
    totalAttempts: {
      type: Number,
      default: 0,
      min: 0,
    },

    correctAttempts: {
      type: Number,
      default: 0,
      min: 0,
    },

    totalPointsEarned: {
      type: Number,
      default: 0,
      min: 0,
    },

    totalPointsPossible: {
      type: Number,
      default: 0,
      min: 0,
    },

    dailyAssessmentCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Latest assessment performance
    lastScore: {
      type: Number,
      default: null,
      min: 0,
      max: 100,
    },

    previousScore: {
      type: Number,
      default: null,
      min: 0,
      max: 100,
    },

    trend: {
      type: String,
      enum: [
        "NEW",
        "IMPROVING",
        "STABLE",
        "DECLINING",
      ],
      default: "NEW",
    },
lastPracticedAt: {
  type: Date,
  default: null,
},

// Adaptive revision scheduling
lastReviewedAt: {
  type: Date,
  default: null,
},

nextReviewAt: {
  type: Date,
  default: null,
},

reviewIntervalDays: {
  type: Number,
  default: 1,
  min: 1,
},

reviewCount: {
  type: Number,
  default: 0,
  min: 0,
},

lastUpdatedAt: {
  type: Date,
  default: Date.now,
},
  },
  {
    timestamps: true,
  }
);

// One mastery record per user, journey and topic
topicMasterySchema.index(
  {
    userId: 1,
    journeyId: 1,
    skill: 1,
    topic: 1,
  },
  {
    unique: true,
    name: "unique_user_journey_skill_topic",
  }
);

// Efficient retrieval of weak topics
topicMasterySchema.index({
  userId: 1,
  journeyId: 1,
  level: 1,
});

module.exports = mongoose.model(
  "TopicMastery",
  topicMasterySchema
);
