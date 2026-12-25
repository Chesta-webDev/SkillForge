
// // const mongoose = require("mongoose");

// // const dailyQuestionSchema = new mongoose.Schema(
// //   {
// //     // Existing fields - preserved
// //     sourceQuestionId: {
// //       type: String,
// //       default: "",
// //     },

// //     skill: {
// //       type: String,
// //       required: true,
// //       trim: true,
// //       index: true,
// //     },

// //     topic: {
// //       type: String,
// //       required: true,
// //       trim: true,
// //       default: "General",
// //       index: true,
// //     },

// //     subtopic: {
// //       type: String,
// //       default: "",
// //       trim: true,
// //     },

// //     type: {
// //       type: String,
// //       default: "CONCEPT",
// //       trim: true,
// //     },

// //     question: {
// //       type: String,
// //       required: true,
// //       trim: true,
// //     },

// //     code: {
// //       type: String,
// //       default: "",
// //     },

// //     options: {
// //       type: [String],
// //       default: [],
// //     },

// //     correctAnswer: {
// //       type: Number,
// //       required: true,
// //     },

// //     difficulty: {
// //       type: String,
// //       enum: ["EASY", "MEDIUM", "HARD"],
// //       default: "MEDIUM",
// //       index: true,
// //     },

// //     points: {
// //       type: Number,
// //       default: 1,
// //       min: 1,
// //     },

// //     // NEW: Learning classification
// //     cognitiveLevel: {
// //       type: String,
// //       enum: [
// //         "REMEMBER",
// //         "UNDERSTAND",
// //         "APPLY",
// //         "ANALYZE",
// //         "EVALUATE",
// //         "CREATE",
// //       ],
// //       default: "UNDERSTAND",
// //     },

// //     // NEW: Question source
// //     source: {
// //       type: String,
// //       enum: ["MANUAL", "AI"],
// //       default: "MANUAL",
// //       index: true,
// //     },

// //     // NEW: Approval workflow
// //     status: {
// //       type: String,
// //       enum: ["DRAFT", "APPROVED", "PUBLISHED", "REJECTED"],
// //       default: "PUBLISHED",
// //       index: true,
// //     },

// //     // NEW: Question variations
// //     variantGroupId: {
// //       type: String,
// //       default: "",
// //       index: true,
// //     },

// //     // NEW: Expected solving time (minutes)
// //     estimatedTime: {
// //       type: Number,
// //       default: 2,
// //       min: 1,
// //     },

// //     // NEW: Explanation for learning feedback
// //     explanation: {
// //       type: String,
// //       default: "",
// //     },

// //     // NEW: Search and classification tags
// //     tags: {
// //       type: [String],
// //       default: [],
// //     },
// //   },
// //   {
// //     timestamps: true,
// //   }
// // );

// // // Existing uniqueness protection
// // dailyQuestionSchema.index(
// //   { skill: 1, topic: 1, question: 1 },
// //   { unique: true }
// // );

// // // NEW: Optimized question selection
// // dailyQuestionSchema.index({
// //   skill: 1,
// //   status: 1,
// //   difficulty: 1,
// //   topic: 1,
// // });

// // module.exports = mongoose.model(
// //   "DailyQuestion",
// //   dailyQuestionSchema
// // );

// const mongoose = require("mongoose");

// const testCaseSchema = new mongoose.Schema(
//   {
//     input: {
//       type: String,
//       default: "",
//     },
//     expectedOutput: {
//       type: String,
//       required: true,
//     },
//     hidden: {
//       type: Boolean,
//       default: false,
//     },
//     points: {
//       type: Number,
//       default: 1,
//       min: 0,
//     },
//   },
//   { _id: false }
// );

// const evaluationConfigSchema = new mongoose.Schema(
//   {
//     timeLimit: {
//       type: Number,
//       default: 5,
//       min: 1,
//       max: 10,
//     },
//     memoryLimit: {
//       type: Number,
//       default: 128,
//       min: 16,
//     },
//     outputNormalization: {
//       type: String,
//       enum: ["TRIM", "EXACT"],
//       default: "TRIM",
//     },
//   },
//   { _id: false }
// );

// const dailyQuestionSchema = new mongoose.Schema(
//   {
//     // Existing fields preserved
//     sourceQuestionId: {
//       type: String,
//       default: "",
//     },

//     skill: {
//       type: String,
//       required: true,
//       trim: true,
//       index: true,
//     },

//     topic: {
//       type: String,
//       required: true,
//       trim: true,
//       default: "General",
//       index: true,
//     },

//     subtopic: {
//       type: String,
//       default: "",
//       trim: true,
//     },

//     // CONCEPT is retained for legacy questions.
//     type: {
//       type: String,
//       enum: ["CONCEPT", "MCQ", "CODING", "DEBUG"],
//       default: "CONCEPT",
//       index: true,
//     },

//     question: {
//       type: String,
//       required: true,
//       trim: true,
//     },

//     code: {
//       type: String,
//       default: "",
//     },

//     starterCode: {
//       type: String,
//       default: "",
//     },

//     options: {
//       type: [String],
//       default: [],
//     },

//     // Existing MCQ answer index.
//     // Null is allowed for CODING and DEBUG questions.
//     correctAnswer: {
//       type: Number,
//       default: null,
//       min: 0,
//     },

//     // Evaluation configuration
//     evaluator: {
//       type: String,
//       enum: [
//         "MCQ",
//         "JUDGE0",
//         "BROWSER",
//         "API_TEST",
//         "MONGO_QUERY",
//         "SQL_EXECUTOR",
//         "COMMAND_SIMULATOR",
//       ],
//       default: "MCQ",
//     },

//     supportedLanguages: {
//       type: [String],
//       default: [],
//     },

//     testCases: {
//       type: [testCaseSchema],
//       default: [],
//     },

//     evaluationConfig: {
//       type: evaluationConfigSchema,
//       default: () => ({}),
//     },

//     difficulty: {
//       type: String,
//       enum: ["EASY", "MEDIUM", "HARD"],
//       default: "MEDIUM",
//       index: true,
//     },

//     points: {
//       type: Number,
//       default: 1,
//       min: 1,
//     },

//     cognitiveLevel: {
//       type: String,
//       enum: [
//         "REMEMBER",
//         "UNDERSTAND",
//         "APPLY",
//         "ANALYZE",
//         "EVALUATE",
//         "CREATE",
//       ],
//       default: "UNDERSTAND",
//     },

//     source: {
//       type: String,
//       enum: ["MANUAL", "AI"],
//       default: "MANUAL",
//       index: true,
//     },

//     status: {
//       type: String,
//       enum: ["DRAFT", "APPROVED", "PUBLISHED", "REJECTED"],
//       default: "PUBLISHED",
//       index: true,
//     },

//     // Approval history
//     reviewedBy: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "User",
//       default: null,
//     },

//     reviewedAt: {
//       type: Date,
//       default: null,
//     },

//     rejectionReason: {
//       type: String,
//       default: "",
//     },

//     variantGroupId: {
//       type: String,
//       default: "",
//       index: true,
//     },

//     estimatedTime: {
//       type: Number,
//       default: 2,
//       min: 1,
//     },

//     explanation: {
//       type: String,
//       default: "",
//     },

//     tags: {
//       type: [String],
//       default: [],
//     },
//   },
//   {
//     timestamps: true,
//   }
// );

// // Existing uniqueness protection preserved.
// dailyQuestionSchema.index(
//   { skill: 1, topic: 1, question: 1 },
//   { unique: true }
// );

// // Question selection index.
// dailyQuestionSchema.index({
//   skill: 1,
//   status: 1,
//   difficulty: 1,
//   topic: 1,
// });

// // Type-based question selection.
// dailyQuestionSchema.index({
//   skill: 1,
//   status: 1,
//   type: 1,
//   difficulty: 1,
// });

// module.exports =
//   mongoose.models.DailyQuestion ||
//   mongoose.model("DailyQuestion", dailyQuestionSchema);

const mongoose = require("mongoose");

// ==========================================
// TEST CASE SCHEMA (JUDGE0)
// ==========================================

const testCaseSchema = new mongoose.Schema(
  {
    input: {
      type: String,
      default: "",
    },

    expectedOutput: {
      type: String,
      required: true,
    },

    hidden: {
      type: Boolean,
      default: false,
    },

    points: {
      type: Number,
      default: 1,
      min: 0,
    },
  },
  { _id: false }
);

// ==========================================
// BROWSER TEST SCHEMA (REACT)
// ==========================================

const browserTestSchema = new mongoose.Schema(
  {
    action: {
      type: String,
      enum: [
        "ASSERT_TEXT",
        "ASSERT_SELECTOR",
        "CLICK",
        "FILL",
        "ASSERT_VALUE",
        "ASSERT_COUNT",
      ],
      required: true,
    },

    selector: {
      type: String,
      default: "",
    },

    value: {
      type: String,
      default: "",
    },

    expected: {
      type: String,
      default: "",
    },
  },
  { _id: false }
);

// ==========================================
// EVALUATION CONFIGURATION
// ==========================================

const evaluationConfigSchema = new mongoose.Schema(
  {
    // General evaluation settings
    timeLimit: {
      type: Number,
      default: 5,
      min: 1,
      max: 10,
    },

    memoryLimit: {
      type: Number,
      default: 128,
      min: 16,
    },

    outputNormalization: {
      type: String,
      enum: ["TRIM", "EXACT"],
      default: "TRIM",
    },

    // React / Browser evaluation settings
    browser: {
      mountSelector: {
        type: String,
        default: "#root",
      },

      componentName: {
        type: String,
        default: "App",
      },

      tests: {
        type: [browserTestSchema],
        default: [],
      },
    },
  },
  { _id: false }
);

// ==========================================
// DAILY QUESTION SCHEMA
// ==========================================

const dailyQuestionSchema = new mongoose.Schema(
  {
    // Existing fields preserved
    sourceQuestionId: {
      type: String,
      default: "",
    },

    skill: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

    topic: {
      type: String,
      required: true,
      trim: true,
      default: "General",
      index: true,
    },

    subtopic: {
      type: String,
      default: "",
      trim: true,
    },

    // Question type
    type: {
      type: String,
      enum: ["CONCEPT", "MCQ", "CODING", "DEBUG"],
      default: "CONCEPT",
      index: true,
    },

    question: {
      type: String,
      required: true,
      trim: true,
    },

    code: {
      type: String,
      default: "",
    },

    starterCode: {
      type: String,
      default: "",
    },

    options: {
      type: [String],
      default: [],
    },

    // MCQ answer index
    // Null is allowed for CODING and DEBUG questions.
    correctAnswer: {
      type: Number,
      default: null,
      min: 0,
    },

    // ======================================
    // EVALUATOR CONFIGURATION
    // ======================================

    evaluator: {
      type: String,
      enum: [
        "MCQ",
        "JUDGE0",
        "BROWSER",
        "API_TEST",
        "MONGO_QUERY",
        "SQL_EXECUTOR",
        "COMMAND_SIMULATOR",
      ],
      default: "MCQ",
    },

    supportedLanguages: {
      type: [String],
      default: [],
    },

    // Judge0 test cases
    testCases: {
      type: [testCaseSchema],
      default: [],
    },

    // Evaluation configuration
    evaluationConfig: {
      type: evaluationConfigSchema,
      default: () => ({}),
    },

    // ======================================
    // DIFFICULTY AND SCORING
    // ======================================

    difficulty: {
      type: String,
      enum: ["EASY", "MEDIUM", "HARD"],
      default: "MEDIUM",
      index: true,
    },

    points: {
      type: Number,
      default: 1,
      min: 1,
    },

    cognitiveLevel: {
      type: String,
      enum: [
        "REMEMBER",
        "UNDERSTAND",
        "APPLY",
        "ANALYZE",
        "EVALUATE",
        "CREATE",
      ],
      default: "UNDERSTAND",
    },

    // ======================================
    // QUESTION SOURCE AND APPROVAL
    // ======================================

    source: {
      type: String,
      enum: ["MANUAL", "AI"],
      default: "MANUAL",
      index: true,
    },

    status: {
      type: String,
      enum: ["DRAFT", "APPROVED", "PUBLISHED", "REJECTED"],
      default: "PUBLISHED",
      index: true,
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    reviewedAt: {
      type: Date,
      default: null,
    },

    rejectionReason: {
      type: String,
      default: "",
    },

    // ======================================
    // QUESTION VARIATIONS
    // ======================================

    variantGroupId: {
      type: String,
      default: "",
      index: true,
    },

    estimatedTime: {
      type: Number,
      default: 2,
      min: 1,
    },

    explanation: {
      type: String,
      default: "",
    },

    tags: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// ==========================================
// INDEXES
// ==========================================

// Existing uniqueness protection preserved.
dailyQuestionSchema.index(
  {
    skill: 1,
    topic: 1,
    question: 1,
  },
  {
    unique: true,
  }
);

// Question selection index.
dailyQuestionSchema.index({
  skill: 1,
  status: 1,
  difficulty: 1,
  topic: 1,
});

// Type-based question selection.
dailyQuestionSchema.index({
  skill: 1,
  status: 1,
  type: 1,
  difficulty: 1,
});

// ==========================================
// MODEL EXPORT
// ==========================================

module.exports =
  mongoose.models.DailyQuestion ||
  mongoose.model("DailyQuestion", dailyQuestionSchema);
