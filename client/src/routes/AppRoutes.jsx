import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
  Navigate,
} from "react-router-dom";

// Main Pages
import Home from "../pages/Home/index";
import HowItWorks from "../pages/HowItWorks/index";
import Features from "../pages/Features/index";
import About from "../pages/About/index";
import Verification from "../company/Verification";
// Authentication Pages
import Login from "../pages/Auth/Login";
import Signup from "../pages/Auth/signup.jsx";
import ForgotPassword from "../pages/Auth/ForgotPassword";
import StudentInvitations from "../company/StudentInvitations";
// Common Components
import Navbar from "../components/common/Navbar";

// Onboarding Pages
import GoalSetup from "../pages/Onboarding/GoalSetup";
import SkillSelection from "../pages/Onboarding/SkillSelection.jsx";
import JourneyDuration from "../pages/Onboarding/JourneyDuration";

// Assessment Pages
import InitialAssesment from "../pages/Assessment/InitialAssessment";
import AssessmentResult from "../pages/Assessment/AssessmentResult";
import DailyAssessment from "../pages/DailyAssessment";
import DailyResult from "../pages/DailyResult";
import FinalAssessment from "../pages/FinalAssessment/FinalAssessment";
import FinalResult from "../pages/FinalAssessment/FinalResult";
import VerifyEmail from "../pages/Auth/VerifyEmail.jsx";
// Dashboard
import Dashboard from "../pages/Dashboard/index.jsx";
import Profile from"../pages/Profile/Profile.jsx";
import AdminDashboard from "../pages/Admin/AdminPanel.jsx"
import SkillPassportPage from "../pages/Passport/SkillPassportPage";
import CompanyDashboard from "../company/CompanyDashboard";
import JobProfile from "../company/JobProfile";
import CandidateList from "../company/CandidateList";

function AppContent() {
  const location = useLocation();
  const token = localStorage.getItem("skillforgeToken");
  const user = JSON.parse(
    localStorage.getItem("skillforgeUser") || "null"
  );

  const isLoggedIn = Boolean(token && user);

  const dashboardPath =
    user?.role === "admin"
      ? "/admin"
      : user?.role === "company"
      ? "/company"
      : "/dashboard";
  // Check whether the user is logged in
  // Navbar should always appear on these public pages
  const publicPages = [
    "/",
    "/how-it-works",
    "/features",
    "/about",
  ];

  const isPublicPage = publicPages.includes(
    location.pathname.toLowerCase()
  );

  // Show Navbar on public pages or whenever user is logged out
  const showNavbar = isPublicPage || !isLoggedIn;
  if (
    isLoggedIn &&
    ["/", "/login", "/signup"].includes(
      location.pathname.toLowerCase()
    )
  ) {
    return <Navigate to={dashboardPath} replace />;
  }
  return (
    <>
      {showNavbar && <Navbar />}

      <Routes>
        {/* Public Pages */}
        <Route path="/" element={<Home />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/features" element={<Features />} />
        <Route path="/about" element={<About />} />

        {/* Onboarding Pages */}
        <Route path="/GoalSetup" element={<GoalSetup />} />
        <Route path="/SkillSelection" element={<SkillSelection />} />
        <Route path="/JourneyDuration" element={<JourneyDuration />} />

        {/* Assessment Pages */}
        <Route
          path="/InitialAssesment"
          element={<InitialAssesment />}
        />
        <Route
          path="/AssessmentResult"
          element={<AssessmentResult />}
        />
        <Route
          path="/DailyAssessment"
          element={<DailyAssessment />}
        />
        <Route path="/DailyResult" element={<DailyResult />} />
<Route path="/final-assessment" element={<FinalAssessment />} />
<Route path="/final-assessment/result" element={<FinalResult />} />

        {/* Authentication Pages */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />
        <Route path="/verify-email" element={<VerifyEmail/>}/>

        {/* Dashboard */}
        <Route path="/dashboard" element={<Dashboard />} />
        {/* Company Mode */}
<Route path="/company" element={<CompanyDashboard />} />
<Route path="/company/jobs" element={<JobProfile />} />
<Route path="/company/jobs/:jobId/candidates" element={<CandidateList />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/passport/verify/:passportId" element={<SkillPassportPage />} />
        <Route path="/passport" element={<SkillPassportPage />} />
           <Route path="/admin" element={<AdminDashboard />} />
           <Route path="/company/register" element={<Verification />} />
         <Route path="/my-invitations" element={<StudentInvitations />} />
      </Routes>
    </>
  );
}


function AppRoutes() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default AppRoutes;



