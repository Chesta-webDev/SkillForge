const User = require("../models/User");
const { hashPassword, comparePassword } = require("../utils/bcrypt");
const generateToken = require("../utils/jwt");
const crypto = require("crypto");
const nodemailer = require("nodemailer");
const { OAuth2Client } = require("google-auth-library");
const PendingSignup = require("../models/PendingSignup");
const googleClient = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID
);


const signup = async (req, res) => {
    console.log("NEW PENDING SIGNUP CONTROLLER RUNNING");

  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, email and password.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check permanent accounts
    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: existingUser.isEmailVerified
          ? "An account with this email already exists."
          : "An earlier signup is awaiting verification. Please verify that signup or request a new OTP.",
      });
    }

    // Check pending signup
    const existingPending = await PendingSignup.findOne({
      email: normalizedEmail,
    });

    if (existingPending) {
      return res.status(409).json({
        success: false,
        message: "A verification request already exists. Please use the OTP or request a new one.",
      });
    }

    const hashedPassword = await hashPassword(password);
    const otp = generateEmailOtp();

    // Store temporarily, NOT in User collection
    const pendingSignup = await PendingSignup.create({
      
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      emailOtpHash: hashEmailOtp(otp),
      emailOtpExpires: new Date(Date.now() + 10 * 60 * 1000),
      emailOtpAttempts: 0,
      emailOtpResendAt: new Date(Date.now() + 60 * 1000),
      expiresAt: new Date(Date.now() + 15 * 60 * 1000),
    });
     console.log("PENDING SIGNUP CREATED:", pendingSignup.email);
    try {
      await sendEmailOtp(pendingSignup, otp);
    } catch (emailError) {
      console.error("Signup OTP Email Error:", emailError);

      await PendingSignup.deleteOne({
        _id: pendingSignup._id,
      });

      return res.status(503).json({
        success: false,
        message: "Unable to send verification email. Please try again.",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Verification code sent. Please verify your email.",
      requiresEmailVerification: true,
      email: normalizedEmail,
    });

  } catch (error) {
    console.error("Signup Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while creating signup request.",
    });
  }
};



const verifyEmailOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const pendingSignup = await PendingSignup.findOne({
      email: normalizedEmail,
    });

    if (!pendingSignup) {
      return res.status(404).json({
        success: false,
        message: "Signup request not found or expired. Please sign up again.",
      });
    }

    if (
      !pendingSignup.emailOtpHash ||
      !pendingSignup.emailOtpExpires
    ) {
      return res.status(400).json({
        success: false,
        message: "OTP not found. Please sign up again.",
      });
    }

    if (pendingSignup.emailOtpExpires < new Date()) {
      await PendingSignup.deleteOne({ _id: pendingSignup._id });

      return res.status(400).json({
        success: false,
        message: "OTP has expired. Please sign up again.",
      });
    }

    if (pendingSignup.emailOtpAttempts >= 5) {
      return res.status(429).json({
        success: false,
        message: "Too many incorrect attempts. Please sign up again.",
      });
    }

    const submittedOtpHash = hashEmailOtp(String(otp).trim());

    const isValid = crypto.timingSafeEqual(
      Buffer.from(submittedOtpHash, "hex"),
      Buffer.from(pendingSignup.emailOtpHash, "hex")
    );

    if (!isValid) {
      pendingSignup.emailOtpAttempts += 1;
      await pendingSignup.save();

      return res.status(400).json({
        success: false,
        message: "Invalid OTP.",
      });
    }

    // Check if an account was created in the meantime
    let user = await User.findOne({
      email: normalizedEmail,
    });

    if (user) {
      await PendingSignup.deleteOne({ _id: pendingSignup._id });

      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    // Create permanent account only after successful OTP verification
    user = await User.create({
      name: pendingSignup.name,
      email: pendingSignup.email,
      password: pendingSignup.password,
      role: "student",
      isEmailVerified: true,
    });
console.log("PERMANENT USER CREATED AFTER OTP:", user.email);
    // Delete temporary signup record
    await PendingSignup.deleteOne({
      _id: pendingSignup._id,
    });

    const token = generateToken(user._id);

    return res.status(200).json({
      success: true,
      message: "Email verified and account created successfully.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

  } catch (error) {
    console.error("Verify Email OTP Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while verifying email.",
    });
  }
};

const resendEmailOtp = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const pendingSignup = await PendingSignup.findOne({
      email: normalizedEmail,
    });

    if (!pendingSignup) {
      return res.status(404).json({
        success: false,
        message: "Signup request not found or expired. Please sign up again.",
      });
    }

    if (pendingSignup.emailOtpResendAt &&
        pendingSignup.emailOtpResendAt > new Date()) {
      return res.status(429).json({
        success: false,
        message: "Please wait before requesting another OTP.",
      });
    }

    const otp = generateEmailOtp();

    pendingSignup.emailOtpHash = hashEmailOtp(otp);
    pendingSignup.emailOtpExpires =
      new Date(Date.now() + 10 * 60 * 1000);
    pendingSignup.emailOtpAttempts = 0;
    pendingSignup.emailOtpResendAt =
      new Date(Date.now() + 60 * 1000);

    await pendingSignup.save();

    try {
      await sendEmailOtp(pendingSignup, otp);
    } catch (emailError) {
      console.error("Resend OTP Email Error:", emailError);

      await PendingSignup.deleteOne({
        _id: pendingSignup._id,
      });

      return res.status(503).json({
        success: false,
        message: "Unable to send OTP. Please sign up again.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "A new OTP has been sent to your email.",
    });

  } catch (error) {
    console.error("Resend OTP Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while resending OTP.",
    });
  }
};

// LOGIN

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and password.",
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const isPasswordCorrect = await comparePassword(
      password,
      user.password
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Check email verification before generating JWT
    if (!user.isEmailVerified) {
      return res.status(403).json({
        success: false,
        requiresEmailVerification: true,
        email: user.email,
        message: "Please verify your email before logging in.",
      });
    }

    const token = generateToken(user._id);

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while logging in.",
    });
  }
};


const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Please provide your email address.",
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    });

    // Same response whether account exists or not
    // to avoid revealing registered emails.
    if (!user) {
      return res.status(200).json({
        success: true,
        message:
          "If an account exists for this email, a reset link has been sent.",
      });
    }

    // Generate random token
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Store HASHED token in database
    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    user.resetPasswordToken = hashedToken;

    // Token valid for 15 minutes
    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

    await user.save();

    // Reset link
    const frontendUrl = (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/+$/, "");
    const resetUrl = `${frontendUrl}/forgot-password?token=${resetToken}`;

    // Gmail transporter
    const transporter = nodemailer.createTransport({
      host: "smtp-relay.brevo.com",
      port: 2525,
      auth: {
        user: process.env.BREVO_USER,
        pass: process.env.BREVO_PASS,
      },
    });

    await transporter.sendMail({
      from: `"SkillForge" <${process.env.EMAIL_USER}>`,
      to: user.email,
      subject: "SkillForge Password Reset",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
          
          <h2 style="color: #6d4aff;">
            SkillForge Password Reset
          </h2>

          <p>Hello ${user.name},</p>

          <p>
            We received a request to reset your SkillForge password.
          </p>

          <p>
            Click the button below to create a new password.
          </p>

          <a
            href="${resetUrl}"
            style="
              display: inline-block;
              padding: 12px 22px;
              background: #6d4aff;
              color: white;
              text-decoration: none;
              border-radius: 8px;
              font-weight: bold;
            "
          >
            Reset Password
          </a>

          <p style="margin-top: 25px;">
            This link will expire in 15 minutes.
          </p>

          <p>
            If you did not request this password reset, you can safely ignore
            this email.
          </p>

          <p>
            — SkillForge Team
          </p>

        </div>
      `,
    });

    return res.status(200).json({
      success: true,
      message:
        "If an account exists for this email, a reset link has been sent.",
    });
  } catch (error) {
    console.error("Forgot Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to process password reset request.",
    });
  }
};


const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({
        success: false,
        message: "Token and new password are required.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters.",
      });
    }

    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Reset link is invalid or expired.",
      });
    }

    const hashedPassword = await hashPassword(password);

    user.password = hashedPassword;

    // Invalidate reset token after use
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password reset successfully.",
    });
  } catch (error) {
    console.error("Reset Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to reset password.",
    });
  }
};


const googleLogin = async (req, res) => {
  try {
    const { credential } = req.body;

    if (!credential) {
      return res.status(400).json({
        success: false,
        message: "Google credential is required.",
      });
    }

    // Verify Google ID token on the backend
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();

    if (!payload || !payload.email || payload.email_verified !== true) {
      return res.status(401).json({
        success: false,
        message: "Google account verification failed.",
      });
    }

    const email = payload.email.toLowerCase().trim();
    const name = payload.name || email.split("@")[0];

    let user = await User.findOne({ email });

    if (!user) {
      const randomPassword = crypto.randomBytes(32).toString("hex");
      const hashedPassword = await hashPassword(randomPassword);

      user = await User.create({
        name,
        email,
        password: hashedPassword,
        role: "student",
        isEmailVerified: true,
      });
    } else if (!user.isEmailVerified) {
      // Google has independently verified this email
      user.isEmailVerified = true;
      user.emailOtpHash = null;
      user.emailOtpExpires = null;
      user.emailOtpAttempts = 0;
      user.emailOtpResendAt = null;

      await user.save();
    }

    const token = generateToken(user._id);

    return res.status(200).json({
      success: true,
      message: "Google login successful.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Google Login Error:", error);

    return res.status(401).json({
      success: false,
      message: "Google authentication failed. Please try again.",
    });
  }
};


const generateEmailOtp = () => {
  return crypto.randomInt(100000, 1000000).toString();
};

const hashEmailOtp = (otp) => {
  return crypto.createHash("sha256").update(otp).digest("hex");
};

const sendEmailOtp = async (user, otp) => {
  const transporter = nodemailer.createTransport({
    host: "smtp-relay.brevo.com",
    port: 2525,
    auth: {
      user: process.env.BREVO_USER,
      pass: process.env.BREVO_PASS,
    },
  });

  await transporter.sendMail({
    from: `"SkillForge" <${process.env.EMAIL_USER}>`,
    to: user.email,
    subject: "Verify your SkillForge email",
    text: `Hello ${user.name}, your SkillForge verification code is ${otp}. It expires in 10 minutes.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: auto; padding: 24px;">
        <h2 style="color: #6d4aff;">Verify your SkillForge email</h2>
        <p>Hello ${user.name},</p>
        <p>Use this one-time password to verify your email address:</p>
        <div style="font-size: 32px; font-weight: bold; letter-spacing: 8px; padding: 16px; background: #f3f0ff; text-align: center;">
          ${otp}
        </div>
        <p>This code expires in 10 minutes. Do not share it with anyone.</p>
        <p>— SkillForge Team</p>
      </div>
    `,
  });
};


module.exports = {
  signup,
  login,
  googleLogin,
  forgotPassword,
  resetPassword,
  verifyEmailOtp,
  resendEmailOtp,
};
