
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createJobProfile } from "../services/companyService";

function JobProfile() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    jobTitle: "",
    description: "",
    requiredSkills: "",
    experienceLevel: "fresher",
    minimumExperience: 0,
    eligibilityCriteria: "",
    location: "Remote",
    applicationDeadline: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await createJobProfile({
        ...form,
        requiredSkills: form.requiredSkills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
        minimumExperience: Number(form.minimumExperience),
        applicationDeadline: form.applicationDeadline || null,
      });

      navigate("/company");
    } catch (err) {
      setError(err.message || "Could not create job profile.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ maxWidth: "750px", margin: "30px auto", padding: "20px" }}>
      <h1>Create Job Profile</h1>

      {error && <p role="alert">{error}</p>}

      <form onSubmit={handleSubmit}>
        <label>Job Title</label>
        <input
          name="jobTitle"
          value={form.jobTitle}
          onChange={handleChange}
          required
        />

        <label>Job Description</label>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          required
        />

        <label>Required Skills (comma separated)</label>
        <input
          name="requiredSkills"
          value={form.requiredSkills}
          onChange={handleChange}
          placeholder="React, Node.js, MongoDB"
        />

        <label>Experience Level</label>
        <select
          name="experienceLevel"
          value={form.experienceLevel}
          onChange={handleChange}
        >
          <option value="fresher">Fresher</option>
          <option value="entry-level">Entry Level</option>
          <option value="intermediate">Intermediate</option>
          <option value="experienced">Experienced</option>
        </select>

        <label>Minimum Experience (years)</label>
        <input
          type="number"
          name="minimumExperience"
          min="0"
          value={form.minimumExperience}
          onChange={handleChange}
        />

        <label>Eligibility Criteria</label>
        <textarea
          name="eligibilityCriteria"
          value={form.eligibilityCriteria}
          onChange={handleChange}
        />

        <label>Location</label>
        <input
          name="location"
          value={form.location}
          onChange={handleChange}
        />

        <label>Application Deadline</label>
        <input
          type="date"
          name="applicationDeadline"
          value={form.applicationDeadline}
          onChange={handleChange}
        />

        <button type="submit" disabled={loading}>
          {loading ? "Creating..." : "Create Job Profile"}
        </button>
      </form>
    </main>
  );
}

export default JobProfile;
