
import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  getJobCandidates,
  inviteCandidate,
} from "../services/companyService";

function CandidateList() {
  const { jobId } = useParams();

  const [candidates, setCandidates] = useState([]);
  const [candidateId, setCandidateId] = useState("");
  const [loading, setLoading] = useState(true);
  const [inviting, setInviting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadCandidates = async () => {
    try {
      setError("");
      const response = await getJobCandidates(jobId);
      setCandidates(response.candidates || []);
    } catch (err) {
      setError(err.message || "Could not load candidates.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCandidates();
  }, [jobId]);

  const handleInvite = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!candidateId.trim()) {
      setError("Please enter a candidate ID.");
      return;
    }

    try {
      setInviting(true);

      const response = await inviteCandidate(
        jobId,
        candidateId.trim()
      );

      setSuccess(
        response.message || "Candidate invited successfully."
      );

      setCandidateId("");
      await loadCandidates();
    } catch (err) {
      setError(err.message || "Could not invite candidate.");
    } finally {
      setInviting(false);
    }
  };

  if (loading) return <p>Loading candidates...</p>;

  return (
    <main style={{ maxWidth: "1000px", margin: "30px auto", padding: "20px" }}>
      <Link to="/company">← Back to Dashboard</Link>

      <h1>Job Candidates</h1>

      <section
        style={{
          border: "1px solid #ddd",
          borderRadius: "10px",
          padding: "20px",
          marginTop: "20px",
        }}
      >
        <h2>Invite a Candidate</h2>

        <p>Enter the registered SkillForge student's User ID.</p>

        <form onSubmit={handleInvite}>
          <input
            type="text"
            value={candidateId}
            onChange={(e) => setCandidateId(e.target.value)}
            placeholder="Enter candidate User ID"
            required
            style={{
              width: "100%",
              maxWidth: "500px",
              boxSizing: "border-box",
              padding: "12px",
              border: "1px solid #ddd",
              borderRadius: "8px",
              marginBottom: "12px",
            }}
          />

          <br />

          <button type="submit" disabled={inviting}>
            {inviting ? "Sending Invitation..." : "Invite Candidate"}
          </button>
        </form>
      </section>

      {error && <p role="alert" style={{ color: "red" }}>{error}</p>}

      {success && (
        <p role="status" style={{ color: "green" }}>{success}</p>
      )}

      <h2>Invited Candidates</h2>

      {candidates.length === 0 ? (
        <p>No candidates have been invited for this job yet.</p>
      ) : (
        candidates.map((candidate) => (
          <section
            key={candidate._id}
            style={{
              border: "1px solid #ddd",
              borderRadius: "8px",
              padding: "16px",
              marginTop: "14px",
            }}
          >
           <h3>
  {candidate.candidateId?.name || "Candidate"}
</h3>

<p>
  Email: {candidate.candidateId?.email || "Not available"}
</p>

<p>
  Candidate ID: {candidate.candidateId?._id || candidate.candidateId}
</p>

<p>Invitation Status: {candidate.status}</p>
<p>Consent: {candidate.candidateConsent}</p>

<p>
  Assessment Score:{" "}
  {candidate.score !== null && candidate.score !== undefined
    ? `${candidate.score}%`
    : "Not available"}
</p>

            <p>
              Invited:{" "}
              {candidate.invitedAt
                ? new Date(candidate.invitedAt).toLocaleString()
                : "N/A"}
            </p>

            <p>
              Consent Date:{" "}
              {candidate.consentedAt
                ? new Date(candidate.consentedAt).toLocaleString()
                : "Not responded"}
            </p>

            <p>
              Completed:{" "}
              {candidate.completedAt
                ? new Date(candidate.completedAt).toLocaleString()
                : "Not completed"}
            </p>
          </section>
        ))
      )}
    </main>
  );
}

export default CandidateList;
