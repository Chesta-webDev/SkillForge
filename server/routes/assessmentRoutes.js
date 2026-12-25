
const express = require("express");

const {
  getAssessmentQuestions,
  startAssessment,
  submitAssessment,
  getAssessmentResult,
} = require("../controllers/assessmentController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

// Fetch assessment questions
router.get("/questions", protect, getAssessmentQuestions);

// Start a new assessment
router.post("/start", protect, startAssessment);

// Submit assessment responses
router.post("/submit", protect, submitAssessment);

// Fetch result by assessment ID
router.get("/result/:id", protect, getAssessmentResult);

module.exports = router;
