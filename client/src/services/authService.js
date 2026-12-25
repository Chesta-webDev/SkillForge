import API_BASE from "../config/api.js";
const API_URL = `${API_BASE}/api/auth`;

// =========================
// SIGNUP
// =========================
export const signupUser = async (userData) => {
  try {
    const response = await fetch(`${API_URL}/signup`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: userData.name,
        email: userData.email,
        password: userData.password,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Signup failed.");
    }

    return data;
  } catch (error) {
    throw error;
  }
};


// =========================
// LOGIN
// =========================
export const loginUser = async (userData) => {
  const response = await fetch(`${API_URL}/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: userData.email,
      password: userData.password,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    const error = new Error(data.message || "Login failed.");

    error.requiresEmailVerification =
      data.requiresEmailVerification === true ||
      response.status === 403;

    error.email = data.email || userData.email;

    throw error;
  }

  return data;
};


// =========================
// FORGOT PASSWORD
// =========================
export const forgotPassword = async (email) => {
  try {
    const response = await fetch(`${API_URL}/forgot-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to send reset link.");
    }

    return data;
  } catch (error) {
    throw error;
  }
};


// =========================
// RESET PASSWORD
// =========================
export const resetPassword = async (token, password) => {
  try {
    const response = await fetch(`${API_URL}/reset-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        token,
        password,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Password reset failed.");
    }

    return data;
  } catch (error) {
    throw error;
  }
  
};

export const googleLoginUser = async (credential) => {
  const response = await fetch(`${API_URL}/google`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ credential }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Google login failed.");
  }

  return data;
};


// =========================
// VERIFY EMAIL OTP
// =========================
export const verifyEmailOtp = async (email, otp) => {
  const response = await fetch(`${API_URL}/verify-email-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, otp }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "OTP verification failed.");
  }

  return data;
};

// =========================
// RESEND EMAIL OTP
// =========================
export const resendEmailOtp = async (email) => {
  const response = await fetch(`${API_URL}/resend-email-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to resend OTP.");
  }

  return data;
};

