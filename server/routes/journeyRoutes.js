const express = require("express");

const {
  saveJourney,
  getJourney,
} = require("../controllers/journeyController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", protect, saveJourney);

router.get("/", protect, getJourney);

module.exports = router;