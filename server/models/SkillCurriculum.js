
const mongoose = require("mongoose");

const QUESTION_TYPES = ["MCQ", "CODING", "DEBUG"];

const EVALUATORS = [
  "MCQ",
  "JUDGE0",
  "BROWSER",
  "API_TEST",
  "MONGO_QUERY",
  "SQL_EXECUTOR",
  "COMMAND_SIMULATOR",
];

const subtopicSchema = new mongoose.Schema(
  {
    subtopicId: {
      type: String,
      required: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    sequence: {
      type: Number,
      required: true,
      min: 1,
    },
    prerequisites: {
      type: [String],
      default: [],
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  { _id: false }
);

const evaluatorSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: QUESTION_TYPES,
      required: true,
    },
    evaluator: {
      type: String,
      enum: EVALUATORS,
      required: true,
    },
    supportedLanguages: {
      type: [String],
      default: [],
    },
  },
  { _id: false }
);

const topicSchema = new mongoose.Schema(
  {
    topicId: {
      type: String,
      required: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    level: {
      type: String,
      enum: ["BEGINNER", "INTERMEDIATE", "ADVANCED"],
      required: true,
    },
    sequence: {
      type: Number,
      required: true,
      min: 1,
    },
    prerequisites: {
      type: [String],
      default: [],
    },
    subtopics: {
      type: [subtopicSchema],
      default: [],
    },
    questionTypes: {
      type: [evaluatorSchema],
      default: [],
    },
    estimatedHours: {
      type: Number,
      default: 1,
      min: 0,
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  { _id: false }
);

const skillCurriculumSchema = new mongoose.Schema(
  {
    skillId: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    displayName: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
    },
    version: {
      type: Number,
      default: 1,
      min: 1,
    },
    topics: {
      type: [topicSchema],
      default: [],
    },
    active: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  { timestamps: true }
);

skillCurriculumSchema.index({
  skillId: 1,
  active: 1,
});

module.exports =
  mongoose.models.SkillCurriculum ||
  mongoose.model("SkillCurriculum", skillCurriculumSchema);
