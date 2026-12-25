const express = require("express");
const protect = require("../middleware/authMiddleware");
const { getToday, submitToday, getResult } = require("../controllers/dailyAssessmentController");
const router = express.Router();
router.get("/today", protect, getToday);
router.post("/submit", protect, submitToday);
router.get("/result", protect, getResult);
module.exports = router;
