
import API_BASE from "../config/api.js";
const API_URL = `${API_BASE}/api/company`;

const getAuthHeaders = () => {
  const token =
    localStorage.getItem("skillforgeToken") ||
    localStorage.getItem("token");

  if (!token) {
    throw new Error("Please login to continue.");
  }

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
};

const apiRequest = async (endpoint, options = {}) => {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      ...getAuthHeaders(),
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Company API request failed.");
  }

  return data;
};

// Company registration
export const registerCompany = (companyData) =>
  apiRequest("/register", {
    method: "POST",
    body: JSON.stringify(companyData),
  });

// Job management
export const createJobProfile = (jobData) =>
  apiRequest("/jobs", {
    method: "POST",
    body: JSON.stringify(jobData),
  });

export const getCompanyJobs = () =>
  apiRequest("/jobs");

export const updateJobStatus = (jobId, status) =>
  apiRequest(`/jobs/${jobId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });

// Candidate management
export const inviteCandidate = (jobId, candidateId) =>
  apiRequest(`/jobs/${jobId}/invite`, {
    method: "POST",
    body: JSON.stringify({ candidateId }),
  });

export const getJobCandidates = (jobId) =>
  apiRequest(`/jobs/${jobId}/candidates`);

export const getMyInvitations = () =>
  apiRequest("/invitations");

export const respondToInvitation = (invitationId, consent) =>
  apiRequest(`/invitations/${invitationId}/consent`, {
    method: "PATCH",
    body: JSON.stringify({ consent }),
  });
// Company assessment
export const startCompanyAssessment = (invitationId, skill) =>
  apiRequest(`/invitations/${invitationId}/assessment/start`, {
    method: "POST",
    body: JSON.stringify({ skill }),
  });

export const getCompanyAssessmentResult = (invitationId) =>
  apiRequest(`/invitations/${invitationId}/assessment/result`);


