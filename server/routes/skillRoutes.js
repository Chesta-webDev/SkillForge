const express = require("express");

const {
  saveSkill,
  getSkill,
} = require("../controllers/skillController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", protect, saveSkill);
router.get("/", protect, getSkill);

module.exports = router;