import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./ForgotPassword.css";
import {
  forgotPassword,
  resetPassword,
} from "../../services/authService";

function ForgotPassword() {
  const navigate = useNavigate();

  // Check whether reset token exists in URL
  const urlParams = new URLSearchParams(window.location.search);
  const resetToken = urlParams.get("token");

  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // =========================
  // SEND RESET EMAIL
  // =========================
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email) return;

    setLoading(true);
    setError("");

    try {
      await forgotPassword(email);

      setSubmitted(true);
    } catch (error) {
      setError(error.message || "Unable to send reset link.");
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // RESET PASSWORD
  // =========================
  const handleResetPassword = async (e) => {
    e.preventDefault();

    setError("");

    if (!password || !confirmPassword) {
      setError("Please enter both password fields.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await resetPassword(resetToken, password);

      alert("Password reset successfully!");

      navigate("/login");
    } catch (error) {
      setError(error.message || "Unable to reset password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-page">

      {/* ================= LEFT SIDE ================= */}
      <div className="forgot-left">

        <Link to="/" className="forgot-logo">
          <span className="forgot-logo-icon">⚡</span>
          <span>SkillForge</span>
        </Link>

        <div className="forgot-left-content">

          <div className="forgot-badge">
            <span></span>
            Secure Account Recovery
          </div>

          <h1>
            Get back to
            <br />
            <span>your journey.</span>
          </h1>

          <p>
            Don't let a forgotten password stop your progress.
            Recover your account and continue building proof of skill.
          </p>

          <div className="forgot-flow">

            <div className="forgot-flow-item">
              <div className="flow-number">01</div>

              <div>
                <strong>Enter your email</strong>
                <span>
                  We'll find your SkillForge account.
                </span>
              </div>
            </div>

            <div className="flow-line"></div>

            <div className="forgot-flow-item">
              <div className="flow-number">02</div>

              <div>
                <strong>Reset your password</strong>
                <span>
                  Create a new secure password.
                </span>
              </div>
            </div>

          </div>
        </div>

        <div className="forgot-left-footer">
          Build Skills. <span>Prove Mastery.</span>
        </div>

      </div>

      {/* ================= RIGHT SIDE ================= */}
      <div className="forgot-right">

        <div className="forgot-card">

          {/* =================================================
              RESET PASSWORD SCREEN
              Shows when URL contains ?token=...
          ================================================= */}
          {resetToken ? (

            <div className="forgot-success">

              <div className="forgot-icon">🔐</div>

              <div className="forgot-heading">
                <h2>Reset your password</h2>

                <p>
                  Create a new password for your SkillForge account.
                </p>
              </div>

              <form onSubmit={handleResetPassword}>

                <div className="forgot-input-group">

                  <label htmlFor="password">
                    New Password
                  </label>

                  <div className="forgot-input-wrapper">

                    <span className="input-icon">🔒</span>

                    <input
                      id="password"
                      type="password"
                      placeholder="Enter new password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />

                  </div>

                </div>

                <div className="forgot-input-group">

                  <label htmlFor="confirmPassword">
                    Confirm Password
                  </label>

                  <div className="forgot-input-wrapper">

                    <span className="input-icon">🔒</span>

                    <input
                      id="confirmPassword"
                      type="password"
                      placeholder="Confirm new password"
                      value={confirmPassword}
                      onChange={(e) =>
                        setConfirmPassword(e.target.value)
                      }
                      required
                    />

                  </div>

                </div>

                {error && (
                  <p className="forgot-error">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="forgot-submit-btn"
                  disabled={loading}
                >
                  {loading
                    ? "Resetting..."
                    : "Reset Password"}

                  {!loading && <span>→</span>}
                </button>

              </form>

            </div>

          ) : !submitted ? (

            /* =================================================
               EMAIL FORM
            ================================================= */
            <>

              <div className="forgot-icon">🔐</div>

              <div className="forgot-heading">

                <h2>Forgot password?</h2>

                <p>
                  Enter the email address associated with your
                  SkillForge account and we'll send you a reset link.
                </p>

              </div>

              <form onSubmit={handleSubmit}>

                <div className="forgot-input-group">

                  <label htmlFor="email">
                    Email address
                  </label>

                  <div className="forgot-input-wrapper">

                    <span className="input-icon">✉</span>

                    <input
                      id="email"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />

                  </div>

                </div>

                {error && (
                  <p className="forgot-error">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="forgot-submit-btn"
                  disabled={loading}
                >
                  {loading
                    ? "Sending..."
                    : "Send Reset Link"}

                  {!loading && <span>→</span>}
                </button>

              </form>

              <div className="back-login">

                <Link to="/login">
                  <span>←</span> Back to Login
                </Link>

              </div>

            </>

          ) : (

            /* =================================================
               EMAIL SENT SUCCESS
            ================================================= */
            <div className="forgot-success">

              <div className="success-icon">
                ✓
              </div>

              <h2>
                Check your inbox
              </h2>

              <p>
                If an account exists for{" "}
                <strong>{email}</strong>, we've sent
                instructions to reset your password.
              </p>

              <Link
                to="/login"
                className="forgot-submit-btn success-btn"
              >
                Back to Login <span>→</span>
              </Link>

              <button
                className="resend-btn"
                onClick={() => {
                  setSubmitted(false);
                  setError("");
                }}
              >
                Try another email
              </button>

            </div>

          )}

        </div>

        <div className="forgot-security">
          <span>🔒</span>
          Your account security matters to us.
        </div>

      </div>

    </div>
  );
}

export default ForgotPassword;