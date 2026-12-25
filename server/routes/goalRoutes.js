const express = require("express");

const {
  createGoal,
  getGoal,
} = require("../controllers/goalController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", protect, createGoal);

router.get("/", protect, getGoal);

module.exports = router;