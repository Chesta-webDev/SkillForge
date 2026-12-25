const Question = require("../models/Question");
const User = require("../models/User");
const Skill = require("../models/Skill");
const Company = require("../models/Company");
const allowedTypes = ["CONCEPT", "OUTPUT", "DEBUG", "CODING", "EXPLANATION", "MODIFICATION", "VARIANT"];
const allowedDifficulties = ["EASY", "MEDIUM", "HARD"];

const dashboardStats = async (req, res) => {
  try {
    const [questions, users, skills, publishedQuestions] = await Promise.all([
      Question.countDocuments(), User.countDocuments(), Skill.distinct("skill"),
      Question.countDocuments({ status: "published" })
    ]);
    res.json({ success: true, stats: { questions, users, skills: skills.length, publishedQuestions } });
  } catch (error) {
    console.error("Admin stats error:", error);
    res.status(500).json({ success: false, message: "Could not load admin statistics." });
  }
};

const listQuestions = async (req, res) => {
  try {
    const { search = "", skill = "", type = "", page = 1, limit = 50 } = req.query;
    const filter = {};
    if (skill) filter.skill = skill;
    if (type) filter.type = type;
    if (search) filter.$or = [{ question: { $regex: search, $options: "i" } }, { topic: { $regex: search, $options: "i" } }];
    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.min(100, Math.max(1, Number(limit) || 50));
    const [questions, total] = await Promise.all([Question.find(filter).sort({ updatedAt: -1 }).skip((safePage - 1) * safeLimit).limit(safeLimit), Question.countDocuments(filter)]);
    res.json({ success: true, questions, total, page: safePage, pages: Math.ceil(total / safeLimit) });
  } catch (error) {
    console.error("List questions error:", error);
    res.status(500).json({ success: false, message: "Could not load questions." });
  }
};

const validateQuestion = (body) => {
  const { skill, topic, type, question, options = [], correctAnswer = 0, difficulty = "MEDIUM", points = 1, code = "", status = "draft" } = body;
  if (!skill?.trim() || !topic?.trim() || !question?.trim()) return "Skill, topic and question are required.";
  if (!allowedTypes.includes(type)) return "Invalid question type.";
  if (!allowedDifficulties.includes(difficulty)) return "Invalid difficulty.";
  if (!Array.isArray(options) || options.some(option => typeof option !== "string")) return "Options must be a list of strings.";
  if (["CONCEPT", "OUTPUT", "DEBUG"].includes(type) && (options.length < 2 || !Number.isInteger(Number(correctAnswer)) || Number(correctAnswer) < 0 || Number(correctAnswer) >= options.length)) return "MCQ questions need at least 2 options and a valid correct option index (0-based).";
  if (!["draft", "published"].includes(status)) return "Status must be draft or published.";
  return null;
};

const createQuestion = async (req, res) => {
  try {
    const issue = validateQuestion(req.body);
    if (issue) return res.status(400).json({ success: false, message: issue });
    const payload = { ...req.body, skill: req.body.skill.trim(), topic: req.body.topic.trim(), question: req.body.question.trim(), correctAnswer: Number(req.body.correctAnswer ?? 0), points: Math.max(1, Number(req.body.points) || 1), createdBy: req.user._id };
    const question = await Question.create(payload);
    res.status(201).json({ success: true, message: "Question created.", question });
  } catch (error) {
    console.error("Create question error:", error);
    res.status(500).json({ success: false, message: "Could not create question." });
  }
};

const updateQuestion = async (req, res) => {
  try {
    const issue = validateQuestion(req.body);
    if (issue) return res.status(400).json({ success: false, message: issue });
    const payload = { ...req.body, correctAnswer: Number(req.body.correctAnswer ?? 0), points: Math.max(1, Number(req.body.points) || 1) };
    const question = await Question.findByIdAndUpdate(req.params.id, payload, { new: true, runValidators: true });
    if (!question) return res.status(404).json({ success: false, message: "Question not found." });
    res.json({ success: true, message: "Question updated.", question });
  } catch (error) {
    console.error("Update question error:", error);
    res.status(500).json({ success: false, message: "Could not update question." });
  }
};

const deleteQuestion = async (req, res) => {
  try {
    const question = await Question.findByIdAndDelete(req.params.id);
    if (!question) return res.status(404).json({ success: false, message: "Question not found." });
    res.json({ success: true, message: "Question deleted." });
  } catch (error) {
    console.error("Delete question error:", error);
    res.status(500).json({ success: false, message: "Could not delete question." });
  }
};

const publishQuestion = async (req, res) => {
  try {
    const question = await Question.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true });
    if (!question) return res.status(404).json({ success: false, message: "Question not found." });
    res.json({ success: true, question });
  } catch (error) {
    res.status(500).json({ success: false, message: "Could not change question status." });
  }
};
const listCompanyApplications = async (req, res) => {
  try {
    const companies = await Company.find()
      .populate("userId", "name email")
      .sort({ createdAt: -1 });

    res.json({ success: true, companies });
  } catch (error) {
    console.error("List company applications error:", error);
    res.status(500).json({
      success: false,
      message: "Could not load company applications.",
    });
  }
};

const reviewCompanyApplication = async (req, res) => {
  try {
    const { status, rejectionReason = "" } = req.body;

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be approved or rejected.",
      });
    }

    const company = await Company.findById(req.params.id);

    if (!company) {
      return res.status(404).json({
        success: false,
        message: "Company application not found.",
      });
    }

    if (company.verificationStatus !== "pending") {
      return res.status(409).json({
        success: false,
        message: "This application has already been reviewed.",
      });
    }

    const user = await User.findById(company.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Company user not found.",
      });
    }

    company.verificationStatus = status;
    company.verifiedAt = status === "approved" ? new Date() : null;
    company.rejectionReason =
      status === "rejected" ? rejectionReason.trim() : "";

    if (status === "approved") {
      user.role = "company";
    }

    await Promise.all([company.save(), user.save()]);

    res.json({
      success: true,
      message: `Company application ${status}.`,
      company,
    });
  } catch (error) {
    console.error("Review company application error:", error);
    res.status(500).json({
      success: false,
      message: "Could not review company application.",
    });
  }
};
module.exports = {
  dashboardStats,
  listQuestions,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  publishQuestion,
  listCompanyApplications,
  reviewCompanyApplication,
};
