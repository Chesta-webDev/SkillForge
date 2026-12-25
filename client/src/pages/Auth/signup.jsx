import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Signup.css";
import { signupUser } from "../../services/authService"
function Signup() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const handleChange = (e) => {
  const { name, value } = e.target;

  setFormData((prev) => ({
    ...prev,
    [name]: value,
  }));
};

const handleSubmit = async (e) => {
  e.preventDefault();

  if (formData.password !== formData.confirmPassword) {
    alert("Passwords do not match.");
    return;
  }

  try {
    const data = await signupUser(formData);

    if (data.requiresEmailVerification) {
      alert("Account created! Please check your email for the OTP.");

      navigate("/verify-email", {
        state: {
          email: data.email,
        },
      });

      return;
    }

    throw new Error("Unexpected signup response.");
  } catch (error) {
    alert(
      error.message ||
      "Something went wrong. Please try again."
    );
  }
};


  return (
    <div className="signup-page">

      {/* ================= LEFT SIDE ================= */}

      <div className="signup-left">

        <Link to="/" className="signup-logo">
          <span className="signup-logo-icon">⚡</span>
          <span>SkillForge</span>
        </Link>

        <div className="signup-left-content">

          <div className="signup-badge">
            <span></span>
            Start Your Skill Journey
          </div>

          <h1>
            Turn your
            <br />
            <span>potential</span> into proof.
          </h1>

          <p>
            Build real skills through personalized practice,
            adaptive challenges, and evidence-based validation.
          </p>

          {/* Journey Preview */}

          <div className="signup-journey">

            <div className="signup-step active">
              <div className="step-icon">01</div>

              <div>
                <strong>Assess</strong>
                <span>Discover your current skill level.</span>
              </div>
            </div>

            <div className="signup-connector"></div>

            <div className="signup-step">
              <div className="step-icon">02</div>

              <div>
                <strong>Practice</strong>
                <span>Follow a journey built around you.</span>
              </div>
            </div>

            <div className="signup-connector"></div>

            <div className="signup-step">
              <div className="step-icon">03</div>

              <div>
                <strong>Prove</strong>
                <span>Validate what you actually know.</span>
              </div>
            </div>

          </div>

        </div>

        <div className="signup-left-footer">
          Build Skills. <span>Prove Mastery.</span>
        </div>

      </div>

      {/* ================= RIGHT SIDE ================= */}

      <div className="signup-right">

        <div className="signup-card">

          <div className="signup-heading">

            <h2>Create your account</h2>

            <p>
              Start building your personalized skill journey.
            </p>

          </div>

          <form onSubmit={handleSubmit}>

            {/* Name */}

            <div className="signup-input-group">

              <label htmlFor="name">
                Full name
              </label>

              <div className="signup-input-wrapper">

                <span className="signup-input-icon">
                  ◯
                </span>

                <input
                  id="name"
                  type="text"
                  name="name"
                  placeholder="Enter your name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />

              </div>

            </div>

            {/* Email */}

            <div className="signup-input-group">

              <label htmlFor="email">
                Email address
              </label>

              <div className="signup-input-wrapper">

                <span className="signup-input-icon">
                  ✉
                </span>

                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />

              </div>

            </div>

            {/* Password */}

            <div className="signup-input-group">

              <label htmlFor="password">
                Password
              </label>

              <div className="signup-input-wrapper">

                <span className="signup-input-icon">
                  🔒
                </span>

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                  minLength="6"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                >
                  {showPassword ? "Hide" : "Show"}
                </button>

              </div>

            </div>

            {/* Confirm Password */}

            <div className="signup-input-group">

              <label htmlFor="confirmPassword">
                Confirm password
              </label>

              <div className="signup-input-wrapper">

                <span className="signup-input-icon">
                  🔒
                </span>

                <input
                  id="confirmPassword"
                  type={
                    showConfirmPassword
                      ? "text"
                      : "password"
                  }
                  name="confirmPassword"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  minLength="6"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowConfirmPassword(
                      !showConfirmPassword
                    )
                  }
                >
                  {showConfirmPassword ? "Hide" : "Show"}
                </button>

              </div>

            </div>

            {/* Terms */}

            <div className="signup-terms">

              <input
                type="checkbox"
                id="terms"
                required
              />

              <label htmlFor="terms">
                I agree to the{" "}
                <span>Terms of Service</span>{" "}
                and{" "}
                <span>Privacy Policy</span>.
              </label>

            </div>

            {/* Submit */}

            <button
              type="submit"
              className="signup-submit-btn"
            >
              Create Account
              <span>→</span>
            </button>

          </form>

          {/* Login */}

          <div className="signup-login">

            <span>
              Already have an account?
            </span>

            <Link to="/login">
              Login
            </Link>

          </div>

        </div>

      </div>

    </div>
  );
}

export default Signup;