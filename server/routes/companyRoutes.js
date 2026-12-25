
const {
  startCompanyAssessment,
  getCompanyAssessmentResult,
} = require("../controllers/assessmentController");
const companyOnly = require("../middleware/companyMiddleware");
const express = require("express");
const protect = require("../middleware/authMiddleware");
const {
  registerCompany,
  createJobProfile,
  listCompanyJobs,
  updateJobStatus,
  inviteCandidate,
  respondToInvitation,
  listJobCandidates,
  getMyInvitations,
} = require("../controllers/companyController");

const router = express.Router();

router.post("/register", protect, registerCompany);
router.post("/jobs", protect, companyOnly, createJobProfile);
router.get("/jobs", protect, companyOnly, listCompanyJobs);
router.patch("/jobs/:id/status", protect, companyOnly, updateJobStatus);
router.post(
  "/jobs/:jobId/invite",
  protect,
  companyOnly,
  inviteCandidate
);
router.patch(
  "/invitations/:invitationId/consent",
  protect,
  respondToInvitation
);

router.post(
  "/invitations/:invitationId/assessment/start",
  protect,
  startCompanyAssessment
);
router.get(
  "/invitations/:invitationId/assessment/result",
  protect,
  getCompanyAssessmentResult
);
router.get(
  "/jobs/:jobId/candidates",
  protect,
  companyOnly,
  listJobCandidates
);
router.get(
  "/invitations",
  protect,
  getMyInvitations
);
module.exports = router;
