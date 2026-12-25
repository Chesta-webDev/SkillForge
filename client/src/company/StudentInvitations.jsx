
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  getMyInvitations,
  respondToInvitation,
  startCompanyAssessment,
} from "../services/companyService";
function StudentInvitations() {
  const navigate = useNavigate();
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busyId, setBusyId] = useState("");
const [selectedSkills, setSelectedSkills] = useState({});
  const loadInvitations = async () => {
    try {
      setError("");
      const response = await getMyInvitations();
      setInvitations(response.invitations || []);
    } catch (err) {
      setError(err.message || "Could not load invitations.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInvitations();
  }, []);

  const handleConsent = async (invitationId, consent) => {
    try {
      setBusyId(invitationId);
      setError("");
      setMessage("");

      const response = await respondToInvitation(
        invitationId,
        consent
      );

      setMessage(
        response.message ||
          `Invitation ${consent === "granted" ? "accepted" : "declined"} successfully.`
      );

      await loadInvitations();
    } catch (err) {
      setError(err.message || "Could not update invitation.");
    } finally {
      setBusyId("");
    }
  };

const handleStartAssessment = async (invitationId, skill) => {
  try {
    setBusyId(invitationId);
    setError("");
    setMessage("");

    const response = await startCompanyAssessment(
      invitationId,
      skill
    );

    if (!response.assessmentId || !Array.isArray(response.questions)) {
      throw new Error("Invalid assessment response from server.");
    }

    navigate("/InitialAssesment", {
      state: {
        companyMode: true,
        invitationId,
        assessmentId: response.assessmentId,
        skill: response.skill,
        startedAt: response.startedAt,
        durationSeconds: response.durationSeconds,
        questions: response.questions,
      },
    });
  } catch (err) {
    setError(err.message || "Could not start company assessment.");
  } finally {
    setBusyId("");
  }
};

  if (loading) {
    return <p>Loading invitations...</p>;
  }

  return (
    <main
      style={{
        maxWidth: "1000px",
        margin: "40px auto",
        padding: "24px",
      }}
    >
      <Link to="/dashboard">← Back to Dashboard</Link>

      <h1>Company Invitations</h1>
      <p>Review invitations received from companies.</p>

      {error && <p role="alert" style={{ color: "red" }}>{error}</p>}
      {message && <p role="status" style={{ color: "green" }}>{message}</p>}

      {invitations.length === 0 ? (
        <p>You have no company invitations right now.</p>
      ) : (
        invitations.map((invitation) => {
          const company = invitation.companyId;
          const job = invitation.jobProfileId;
          const pending =
            invitation.candidateConsent === "pending";

          return (
            <section
              key={invitation._id}
              style={{
                border: "1px solid #ddd",
                borderRadius: "12px",
                padding: "22px",
                marginTop: "20px",
                background: "#fff",
              }}
            >
              <h2>{job?.jobTitle || "Job Invitation"}</h2>

              <p>
                <strong>Company:</strong>{" "}
                {company?.companyName || "Company"}
              </p>

              <p>
                <strong>Industry:</strong>{" "}
                {company?.industry || "N/A"}
              </p>

              <p>
                <strong>Location:</strong>{" "}
                {job?.location || "Remote"}
              </p>

              <p>
                <strong>Description:</strong>{" "}
                {job?.description || "No description provided."}
              </p>

              <p>
                <strong>Invitation Status:</strong>{" "}
                {invitation.status}
              </p>

              <p>
                <strong>Your Consent:</strong>{" "}
                {invitation.candidateConsent}
              </p>

              {pending ? (
                <div style={{ display: "flex", gap: "12px" }}>
                  <button
                    disabled={busyId === invitation._id}
                    onClick={() =>
                      handleConsent(invitation._id, "granted")
                    }
                  >
                    {busyId === invitation._id
                      ? "Please wait..."
                      : "Accept Invitation"}
                  </button>

                  <button
                    disabled={busyId === invitation._id}
                    onClick={() =>
                      handleConsent(invitation._id, "declined")
                    }
                  >
                    Decline
                  </button>
                </div>
              ) : (
                <p>
                  You have already responded to this invitation.
                </p>
                
              )}
              {invitation.candidateConsent === "granted" &&
  invitation.status !== "completed" && (
    <div style={{ marginTop: "16px" }}>
      <label>Select Assessment Skill:</label>

      <select
        value={
          selectedSkills[invitation._id] ||
          job?.requiredSkills?.[0] ||
          ""
        }
        onChange={(e) =>
          setSelectedSkills((prev) => ({
            ...prev,
            [invitation._id]: e.target.value,
          }))
        }
      >
        {(job?.requiredSkills || []).map((skill) => (
          <option key={skill} value={skill}>
            {skill}
          </option>
        ))}
      </select>

      <button
        type="button"
        disabled={
          busyId === invitation._id ||
          !job?.requiredSkills?.length
        }
        onClick={() =>
          handleStartAssessment(
            invitation._id,
            selectedSkills[invitation._id] ||
              job?.requiredSkills?.[0]
          )
        }
      >
    {busyId === invitation._id
  ? "Please wait..."
  : invitation.status === "in-progress"
    ? "Resume Assessment"
    : "Start Assessment"}
      </button>
    </div>
  )}
            </section>
          );
        })
      )}
    </main>
  );
}

export default StudentInvitations;
