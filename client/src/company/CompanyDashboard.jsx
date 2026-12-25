
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCompanyJobs, updateJobStatus } from "../services/companyService";
import "./CompanyDashboard.css";
function CompanyDashboard() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadJobs = async () => {
    try {
      setError("");
      const response = await getCompanyJobs();
      setJobs(response.jobs || []);
    } catch (err) {
      setError(err.message || "Could not load company jobs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const handleStatusChange = async (jobId, status) => {
    try {
      await updateJobStatus(jobId, status);
      await loadJobs();
    } catch (err) {
      setError(err.message || "Could not update job status.");
    }
  };

  if (loading) return <p>Loading company dashboard...</p>;

  return (
    <main className="company-dashboard" style={{ maxWidth: "1100px", margin: "30px auto", padding: "20px" }}>
        <div className="company-dashboard-container">
      <h1>Company Dashboard</h1>
      <p>Manage your job profiles and candidate invitations.</p>

      <Link to="/company/jobs">Create Job Profile</Link>

      {error && <p role="alert">{error}</p>}

      <h2>Your Job Profiles</h2>

      {jobs.length === 0 ? (
        <p>No job profiles found. Create your first job profile.</p>
      ) : (
        jobs.map((job) => (
          <section
          className="company-job-card"
            key={job._id}
            style={{
              border: "1px solid #ddd",
              borderRadius: "8px",
              padding: "16px",
              marginTop: "16px",
            }}
          >
            <h3>{job.jobTitle}</h3>
            <p className="dashboard-subtitle" >{job.description}</p>
            <p className="company-job-status">Status: {job.status}</p>
            <p>Location: {job.location || "Remote"}</p>

            <button
              onClick={() =>
                handleStatusChange(
                  job._id,
                  job.status === "active" ? "closed" : "active"
                )
              }
            >
              {job.status === "active" ? "Close Job" : "Activate Job"}
            </button>

            {" "}
            <Link className="create-job-link" to={`/company/jobs/${job._id}/candidates`}>
              View Candidates
            </Link>
          </section>
        ))
      )}
      </div>

    </main>
  );
}

export default CompanyDashboard;
