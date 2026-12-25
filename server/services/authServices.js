// const API_URL = "http://localhost:5000/api/auth";


// // ==========================================
// // SIGNUP
// // ==========================================

// export const signupUser = async (userData) => {
//   try {
//     const response = await fetch(
//       `${API_URL}/signup`,
//       {
//         method: "POST",

//         headers: {
//           "Content-Type": "application/json",
//         },

//         body: JSON.stringify({
//           name: userData.name,
//           email: userData.email,
//           password: userData.password,
//         }),
//       }
//     );


//     const data = await response.json();


//     if (!response.ok) {
//       throw new Error(
//         data.message || "Signup failed."
//       );
//     }


//     return data;

//   } catch (error) {
//     throw error;
//   }
// };
//   export const loginUser = async (userData) => {
//   try {
//     const response = await fetch(`${API_URL}/login`, {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//       },
//       body: JSON.stringify({
//         email: userData.email,
//         password: userData.password,
//       }),
//     });

//     const data = await response.json();

//     if (!response.ok) {
//       throw new Error(data.message || "Login failed.");
//     }

//     return data;
//   } catch (error) {
//     throw error;
//   }
// };


const API_URL = "http://localhost:5000/api/auth";

// ==========================================
// SIGNUP
// ==========================================

export const signupUser = async (userData) => {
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
};

// ==========================================
// VERIFY EMAIL OTP
// ==========================================

export const verifyEmailOtp = async (email, otp) => {
  const response = await fetch(`${API_URL}/verify-email-otp`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      otp,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "OTP verification failed.");
  }

  return data;
};

// ==========================================
// RESEND EMAIL OTP
// ==========================================

export const resendEmailOtp = async (email) => {
  const response = await fetch(`${API_URL}/resend-email-otp`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to resend OTP.");
  }

  return data;
};

// ==========================================
// LOGIN
// ==========================================

// ==========================================
// LOGIN
// ==========================================

export const loginUser = async (userData) => {
  console.log("UPDATED LOGIN SERVICE RUNNING");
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
  console.log("BACKEND STATUS:", response.status);
console.log("BACKEND RESPONSE DATA:", data);
console.log("REQUIRES VERIFICATION:", data.requiresEmailVerification);

  if (!response.ok) {
    console.log("LOGIN RESPONSE:", response.status, data);
  const error = new Error(data.message || "Login failed.");

  console.log("LOGIN API DATA:", data);

  error.requiresEmailVerification =
    data.requiresEmailVerification === true ||
    response.status === 403;

  error.email = data.email || userData.email;

  throw error;
}

  return data;
};
