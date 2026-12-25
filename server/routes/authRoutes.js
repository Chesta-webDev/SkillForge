// const express = require("express");

// const {
//   signup,
//   login,
//   forgotPassword,
//   resetPassword,
// } = require("../controllers/authController");

// const router = express.Router();

// router.post("/signup", signup);
// router.post("/login", login);
// router.post("/forgot-password", forgotPassword);
// router.post("/reset-password", resetPassword);

// module.exports = router;


// const express = require("express");

// const {
//   signup,
//   login,
//   googleLogin,
//   forgotPassword,
//   resetPassword,
// } = require("../controllers/authController");

// const router = express.Router();

// router.post("/signup", signup);
// router.post("/login", login);
// router.post("/google", googleLogin);
// router.post("/forgot-password", forgotPassword);
// router.post("/reset-password", resetPassword);

// module.exports = router;

const express = require("express");

const {
  signup,
  login,
  googleLogin,
  forgotPassword,
  resetPassword,
  verifyEmailOtp,
  resendEmailOtp,
} = require("../controllers/authController");

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.post("/google", googleLogin);

router.post("/verify-email-otp", verifyEmailOtp);
router.post("/resend-email-otp", resendEmailOtp);

router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

module.exports = router;
