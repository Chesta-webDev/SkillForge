import API_BASE from "../config/api.js";

function getToken() {
  const token = localStorage.getItem("skillforgeToken");
  if (!token) throw new Error("Please log in first.");
  return token;
}

async function apiRequest(endpoint, options = {}) {
  const headers = {
    Authorization: `Bearer ${getToken()}`,
    ...options.headers,
  };

  if (options.body) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || "Request failed.");
    error.status = response.status;
    error.unlockDate = data.unlockDate;
    throw error;
  }

  return data;
}

export const getFinalAssessment = () =>
  apiRequest("/api/final-assessment/today");

export const submitFinalAssessment = (assessmentId, answers) =>
  apiRequest("/api/final-assessment/submit", {
    method: "POST",
    body: JSON.stringify({ assessmentId, answers }),
  });

export const getFinalAssessmentResult = (assessmentId) => {
  const query = assessmentId
    ? `?assessmentId=${encodeURIComponent(assessmentId)}`
    : "";

  return apiRequest(`/api/final-assessment/result${query}`);
};

