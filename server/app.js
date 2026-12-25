
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");
const goalRoutes = require("./routes/goalRoutes");
const skillRoutes = require("./routes/skillRoutes");
const journeyRoutes = require("./routes/journeyRoutes");
const assessmentRoutes = require("./routes/assessmentRoutes");
const dashboardRoutes=require("./routes/dashboardRoutes")
const missionRoutes = require("./routes/missionRoutes");
const dailyAssessmentRoutes = require("./routes/dailyAssessmentRoutes");
const profileRoutes = require("./routes/profileRoutes");
const codeRunnerRoutes = require("./routes/codeRunnerRoutes");
const adminRoutes = require("./routes/adminRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

const express = require("express");
const app = express();
const allowedOrigins = [
  "http://localhost:5173",
  "http://10.157.14.77:5173",
  process.env.FRONTEND_URL?.replace(/\/+$/, ""),
].filter(Boolean);

app.use(cors({ origin: allowedOrigins }));
const paymentRoutes = require("./routes/paymentRoutes");
const { handleWebhook } =  require("./controllers/paymentController");
console.log("handleWebhook:", typeof handleWebhook);
console.log("paymentRoutes:", typeof paymentRoutes);

// Webhook must receive the unmodified request bytes.
app.post(
  "/api/payments/webhook",
  express.raw({ type: "application/json" }),
  handleWebhook
);

// Normal JSON parsing for other API routes.
app.use(express.json());

app.use("/api/payments", paymentRoutes);
app.use("/api/notifications", notificationRoutes);
const companyRoutes = require("./routes/companyRoutes");
// Keep your existing auth, skills and assessment routes below.
// Keep your existing app.listen(...) and MongoDB connection.


app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "SkillForge API is running",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/goals", goalRoutes);
app.use("/api/skills", skillRoutes);
app.use("/api/journey", journeyRoutes);
app.use("/api/assessment", assessmentRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use(
  "/api/weekly-checkin",
  require("./routes/weeklyCheckInRoutes")
);
app.use("/api/missions", missionRoutes);
app.use("/api/daily-assessment", dailyAssessmentRoutes);
app.use("/api/v1/user", profileRoutes);
app.use("/api/code-runner", codeRunnerRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/company", companyRoutes);
app.use("/api/final-assessment", require("./routes/finalAssessmentRoutes"));
app.use("/api/passport", require("./routes/passportRoutes"));
module.exports = app;

