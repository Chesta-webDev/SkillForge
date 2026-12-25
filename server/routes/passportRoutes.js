const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const {
  downloadCertificate,
} = require("../controllers/certificateController");
const {
  getSkillPassport,
  verifySkillPassport,
} = require("../controllers/passportController");

// Public verification endpoint
router.get("/verify/:passportId", verifySkillPassport);

// Authenticated user's Passport
router.get("/", protect, getSkillPassport);
// Download Certificate of Completion
router.get("/certificate", protect, downloadCertificate);
module.exports = router;
