
import React, { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { verifyEmailOtp, resendEmailOtp } from "../../services/authService"
import "./VerifyEmail.css";
function VerifyEmail() {
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email || "";
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const handleOtpChange = (e) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 6);
    setOtp(value);
    setError("");
  };

  const handleVerify = async (e) => {
    e.preventDefault();

    if (otp.length !== 6) {
      setError("Please enter the complete 6-digit OTP.");
      return;
    }

    if (!email) {
      setError("Email not found. Please sign up again.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setMessage("");

      const data = await verifyEmailOtp(email, otp);

      if (!data.token || !data.user) {
        throw new Error("Verification succeeded but login details were not received.");
      }

      localStorage.setItem("skillforgeToken", data.token);
      localStorage.setItem("skillforgeUser", JSON.stringify(data.user));

      alert("Email verified successfully!");

      navigate("/GoalSetup", { replace: true });
    } catch (err) {
      setError(err.message || "OTP verification failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email) {
      setError("Email not found. Please sign up again.");
      return;
    }

    try {
      setResending(true);
      setError("");
      setMessage("");

      const data = await resendEmailOtp(email);
      setMessage(data.message || "A new OTP has been sent to your email.");
      setOtp("");
    } catch (err) {
      setError(err.message || "Unable to resend OTP.");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="verify-page">
      <div className="verify-card">

        <div className="verify-icon">✉</div>

        <h1>Verify your email</h1>

        <p className="verify-description">
          We've sent a 6-digit verification code to
        </p>

        <strong className="verify-email">
          {email || "Email unavailable"}
        </strong>

        <form onSubmit={handleVerify}>
          <label htmlFor="otp">Enter verification code</label>

          <input
            id="otp"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="000000"
            value={otp}
            onChange={handleOtpChange}
            maxLength={6}
            disabled={loading}
          />

          {error && <p className="verify-error">{error}</p>}
          {message && <p className="verify-success">{message}</p>}

          <button
            type="submit"
            className="verify-button"
            disabled={loading || otp.length !== 6 || !email}
          >
            {loading ? "Verifying..." : "Verify Email"}
          </button>
        </form>

        <div className="verify-resend">
          Didn't receive the code?

          <button
            type="button"
            onClick={handleResend}
            disabled={resending || !email}
          >
            {resending ? "Sending..." : "Resend OTP"}
          </button>
        </div>

        <Link to="/signup" className="verify-back">
          Back to Signup
        </Link>

      </div>
    </div>
  );
}

export default VerifyEmail;
