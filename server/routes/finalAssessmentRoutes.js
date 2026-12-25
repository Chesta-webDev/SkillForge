
const express = require("express");
const protect = require("../middleware/authMiddleware");

const {
  getFinalAssessment,
  submitFinalAssessment,
  getFinalResult,
} = require("../controllers/finalAssessmentController");

const router = express.Router();

router.get("/today", protect, getFinalAssessment);
router.post("/submit", protect, submitFinalAssessment);
router.get("/result", protect, getFinalResult);

module.exports = router;
