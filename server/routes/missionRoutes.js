const express = require("express");
const protect = require("../middleware/authMiddleware");
const { getTodayMission, updateMissionTask } = require("../controllers/missionController");
const router = express.Router();
router.get("/today", protect, getTodayMission);
router.patch("/task", protect, updateMissionTask);
module.exports = router;
