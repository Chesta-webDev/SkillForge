const express = require("express");
const protect = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");
const {
  dashboardStats,
  listQuestions,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  publishQuestion,
  listCompanyApplications,
  reviewCompanyApplication,
} = require("../controllers/adminController");
const router = express.Router();
router.use(protect, allowRoles("admin"));
router.get("/companies", listCompanyApplications);
router.patch("/companies/:id/review", reviewCompanyApplication);
router.get("/dashboard", dashboardStats);
router.get("/questions", listQuestions);
router.post("/questions", createQuestion);
router.put("/questions/:id", updateQuestion);
router.patch("/questions/:id/status", publishQuestion);
router.delete("/questions/:id", deleteQuestion);
module.exports = router;
