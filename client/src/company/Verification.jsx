
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { registerCompany } from "../services/companyService";
import "./Verification.css";

function Verification() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    companyName: "",
    officialEmail: "",
    industry: "",
    website: "",
    description: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await registerCompany(form);
      setSuccess(
        response.message ||
        "Company application submitted for admin verification."
      );
    } catch (err) {
      setError(err.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="company-registration-page">
      <div className="company-registration-card">
        <div className="company-registration-header">
          <div className="company-registration-icon">S</div>
          <span>SKILLFORGE</span>
          <h1>Company Registration</h1>
          <p>
            Join SkillForge and connect with skilled candidates.
          </p>
        </div>

        <div className="company-registration-body">
          <h2>Company Details</h2>
          <p className="registration-subtitle">
            Submit your company information for admin verification.
          </p>

          {error && <div className="registration-alert error">{error}</div>}
          {success && (
            <div className="registration-alert success">{success}</div>
          )}

          {!success && (
            <form onSubmit={handleSubmit}>
              <div className="registration-field">
                <label>Company Name *</label>
                <input
                  name="companyName"
                  value={form.companyName}
                  onChange={handleChange}
                  placeholder="Enter company name"
                  required
                />
              </div>

              <div className="registration-field">
                <label>Official Email *</label>
                <input
                  type="email"
                  name="officialEmail"
                  value={form.officialEmail}
                  onChange={handleChange}
                  placeholder="company@example.com"
                  required
                />
              </div>

              <div className="registration-field">
                <label>Industry *</label>
                <input
                  name="industry"
                  value={form.industry}
                  onChange={handleChange}
                  placeholder="e.g. Information Technology"
                  required
                />
              </div>

              <div className="registration-field">
                <label>Company Website</label>
                <input
                  type="url"
                  name="website"
                  value={form.website}
                  onChange={handleChange}
                  placeholder="https://www.example.com"
                />
              </div>

              <div className="registration-field">
                <label>Company Description</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Tell us about your company..."
                  rows="4"
                />
              </div>

              <button
                type="submit"
                className="registration-submit-btn"
                disabled={loading}
              >
                {loading ? "Submitting..." : "Submit for Verification"}
              </button>
            </form>
          )}

          {success && (
            <button
              className="registration-submit-btn"
              onClick={() => navigate("/login")}
            >
              Continue to Login
            </button>
          )}

          <p className="registration-footer">
            Your application will be reviewed by the SkillForge admin team.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Verification;
