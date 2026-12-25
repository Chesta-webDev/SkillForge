
import API_BASE from "../config/api.js";

function getToken() {
  const token = localStorage.getItem("skillforgeToken");

  if (!token) {
    throw new Error("Please log in before starting the assessment.");
  }

  return token;
}

async function apiRequest(endpoint, options = {}) {
  const token = getToken();

  const headers = {
    Authorization: `Bearer ${token}`,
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
    throw new Error(
      data.message || `Request failed with status ${response.status}`
    );
  }

  return data;
}

// Fetch the user's selected skill.
export async function getSelectedSkill() {
  const data = await apiRequest("/api/skills");
  const skill = data?.skill?.skill;

  if (!skill) {
    throw new Error("No selected skill found. Please select a skill first.");
  }

  return {
    skill,
    topics: data?.skill?.topics || [],
  };
}

// Fetch questions from the backend question bank.
export async function getAssessmentQuestions(skill, topics = []) {
  if (!skill) {
    throw new Error("Skill is required to load assessment questions.");
  }

  const params = new URLSearchParams();
  params.set("skill", skill);

  topics.forEach((topic) => {
    params.append("topic", topic);
  });

  const data = await apiRequest(
    `/api/assessment/questions?${params.toString()}`
  );

  return data.questions || [];
}

// Create a database-backed assessment attempt.
export async function startAssessment(skill, questionIds) {
  if (!Array.isArray(questionIds) || questionIds.length === 0) {
    throw new Error("At least one valid question ID is required.");
  }

  return apiRequest("/api/assessment/start", {
    method: "POST",
    body: JSON.stringify({
      skill,
      questionIds,
    }),
  });
}

// Submit answers to the backend.
export async function submitAssessment({
  assessmentId,
  skill,
  questions,
  timedOut = false,
}) {
  if (!assessmentId) {
    throw new Error("Assessment ID is missing.");
  }

  return apiRequest("/api/assessment/submit", {
    method: "POST",
    body: JSON.stringify({
      assessmentId,
      skill,
      questions,
      timedOut,
    }),
  });
}

// Fetch the saved assessment result.
export async function getAssessmentResult(assessmentId) {
  const params = new URLSearchParams();

  if (assessmentId) {
    params.set("assessmentId", assessmentId);
  }

  const query = params.toString();

  return apiRequest(
    `/api/assessment/result${query ? `?${query}` : ""}`
  );
}

