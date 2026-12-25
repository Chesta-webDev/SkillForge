const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  getWeeklyCheckIn,
  saveWeeklyCheckIn,
} = require("../controllers/weeklyCheckInController");

router.get("/", protect, getWeeklyCheckIn);
router.post("/", protect, saveWeeklyCheckIn);

module.exports = router;