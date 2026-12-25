// // import React, { useState } from "react";
// // import { Link, useNavigate } from "react-router-dom";
// // import "./Login.css";
// // import { loginUser } from "../../../../server/services/authServices";
// // function Login() {
// //   const navigate = useNavigate();

// //   const [showPassword, setShowPassword] = useState(false);

// //   const [formData, setFormData] = useState({
// //     email: "",
// //     password: "",
// //     remember: false,
// //   });
// // const handleChange = (e) => {
// //   const { name, value, type, checked } = e.target;

// //   setFormData({
// //     ...formData,
// //     [name]: type === "checkbox" ? checked : value,
// //   });
// // };
// //  const handleSubmit = async (e) => {
// //   e.preventDefault();

// //   try {
// //     const data = await loginUser(formData);

// //     // Save login information
// //     localStorage.setItem("skillforgeToken", data.token);
// //     localStorage.setItem(
// //       "skillforgeUser",
// //       JSON.stringify(data.user)
// //     );

// //     alert("Login successful!");

// //     // Continue to onboarding
// //     navigate("/GoalSetup");
// //   } catch (error) {
// //     alert(error.message || "Login failed. Please try again.");
// //   }
// // };

// //   return (
// //     <div className="sf-login-page">

// //       {/* ================= LEFT SIDE ================= */}

// //       <section className="sf-login-visual">

// //         <div className="sf-login-glow glow-one"></div>
// //         <div className="sf-login-glow glow-two"></div>

// //         <Link to="/" className="sf-login-brand">
// //           <div className="sf-brand-symbol">
// //             S
// //           </div>

// //           <div>
// //             <strong>SkillForge</strong>
// //             <span>Build Skills. Prove Mastery.</span>
// //           </div>
// //         </Link>


// //         <div className="sf-visual-content">

// //           <div className="sf-small-label">
// //             YOUR SKILL JOURNEY
// //           </div>

// //           <h1>
// //             Don't just
// //             <br />
// //             <span>learn skills.</span>
// //             <br />
// //             Prove them.
// //           </h1>

// //           <p>
// //             SkillForge measures your actual ability, adapts your
// //             learning journey and helps you build evidence of real skill.
// //           </p>


// //           {/* JOURNEY */}

// //           <div className="sf-login-journey">

// //             <div className="sf-journey-line"></div>

// //             <div className="sf-journey-step active">

// //               <div className="sf-step-icon">
// //                 ✓
// //               </div>

// //               <div>
// //                 <strong>Assess</strong>
// //                 <span>Discover your current skill level</span>
// //               </div>

// //             </div>


// //             <div className="sf-journey-step">

// //               <div className="sf-step-icon">
// //                 ↗
// //               </div>

// //               <div>
// //                 <strong>Practice</strong>
// //                 <span>Follow your adaptive learning path</span>
// //               </div>

// //             </div>


// //             <div className="sf-journey-step">

// //               <div className="sf-step-icon">
// //                 ◆
// //               </div>

// //               <div>
// //                 <strong>Prove</strong>
// //                 <span>Validate your skill with real assessment</span>
// //               </div>

// //             </div>

// //           </div>

// //         </div>


// //         {/* MINI SKILL CARD */}

// //         <div className="sf-login-floating-card">

// //           <div className="sf-floating-header">
// //             <span className="sf-floating-dot"></span>

// //             <div>
// //               <strong>Skill Profile</strong>
// //               <small>JavaScript</small>
// //             </div>

// //             <b>72%</b>
// //           </div>

// //           <div className="sf-floating-progress">
// //             <span style={{ width: "72%" }}></span>
// //           </div>

// //           <div className="sf-floating-footer">
// //             <span>Initial 54%</span>
// //             <span>+18% Growth</span>
// //           </div>

// //         </div>


// //         <div className="sf-login-decoration decoration-one"></div>
// //         <div className="sf-login-decoration decoration-two"></div>

// //       </section>


// //       {/* ================= RIGHT SIDE ================= */}

// //       <section className="sf-login-form-section">

// //         <div className="sf-login-form-wrapper">

// //           <div className="sf-mobile-brand">

// //             <div className="sf-brand-symbol">
// //               S
// //             </div>

// //             <strong>SkillForge</strong>

// //           </div>


// //           <div className="sf-login-heading">

// //             <span>WELCOME BACK</span>

// //             <h2>
// //               Continue your
// //               <br />
// //               <em>skill journey.</em>
// //             </h2>

// //             <p>
// //               Sign in to continue building and proving your skills.
// //             </p>

// //           </div>


// //           <form
// //             className="sf-login-form"
// //             onSubmit={handleSubmit}
// //           >

// //             {/* EMAIL */}

// //             <div className="sf-input-group">

// //               <label htmlFor="email">
// //                 Email Address
// //               </label>

// //               <div className="sf-input-wrapper">

// //                 <span className="sf-input-icon">
// //                   @
// //                 </span>

// //                 <input
// //                   id="email"
// //                   type="email"
// //                   name="email"
// //                   placeholder="you@example.com"
// //                   value={formData.email}
// //                   onChange={handleChange}
// //                   required
// //                 />

// //               </div>

// //             </div>


// //             {/* PASSWORD */}

// //             <div className="sf-input-group">

// //               <div className="sf-password-label">

// //                 <label htmlFor="password">
// //                   Password
// //                 </label>

// //                 <Link to="/forgot-password">
// //                   Forgot Password?
// //                 </Link>

// //               </div>


// //               <div className="sf-input-wrapper">

// //                 <span className="sf-input-icon">
// //                   •••
// //                 </span>

// //                 <input
// //                   id="password"
// //                   type={showPassword ? "text" : "password"}
// //                   name="password"
// //                   placeholder="Enter your password"
// //                   value={formData.password}
// //                   onChange={handleChange}
// //                   required
// //                 />

// //                 <button
// //                   type="button"
// //                   className="sf-show-password"
// //                   onClick={() =>
// //                     setShowPassword(!showPassword)
// //                   }
// //                 >
// //                   {showPassword ? "Hide" : "Show"}
// //                 </button>

// //               </div>

// //             </div>


// //             {/* REMEMBER */}

// //             <div className="sf-login-options">

// //               <label className="sf-checkbox">

// //                 <input
// //                   type="checkbox"
// //                   name="remember"
// //                   checked={formData.remember}
// //                   onChange={handleChange}
// //                 />

// //                 <span></span>

// //                 Remember me

// //               </label>

// //             </div>


// //             {/* LOGIN BUTTON */}

// //             <button
// //               type="submit"
// //               className="sf-login-button"
// //             >
// //               <span>Sign In</span>
// //               <strong>→</strong>
// //             </button>


// //             {/* DIVIDER */}

// //             <div className="sf-divider">
// //               <span>OR</span>
// //             </div>


// //             {/* GOOGLE */}

// //             <button
// //               type="button"
// //               className="sf-google-button"
// //             >

// //               <span className="sf-google-icon">
// //                 G
// //               </span>

// //               Continue with Google

// //             </button>


// //             {/* SIGNUP */}

// //             <div className="sf-signup-text">

// //               Don't have an account?

// //               <Link to="/signup">
// //                 Create an account
// //               </Link>

// //             </div>

// //           </form>


// //           <div className="sf-login-security">

// //             <span>◇</span>

// //             Your account and progress are securely protected.

// //           </div>

// //         </div>

// //       </section>

// //     </div>
// //   );
// // }

// // export default Login;


// import React, { useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import "./Login.css";
// import { loginUser } from "../../services/authService";
// function Login() {
//   const navigate = useNavigate();

//   const [showPassword, setShowPassword] = useState(false);

//   const [formData, setFormData] = useState({
//     email: "",
//     password: "",
//     remember: false,
//   });
// const handleChange = (e) => {
//   const { name, value, type, checked } = e.target;

//   setFormData({
//     ...formData,
//     [name]: type === "checkbox" ? checked : value,
//   });
// };
//  const handleSubmit = async (e) => {
//   e.preventDefault();

//   try {
//     const data = await loginUser(formData);

//     // Save login information
//     localStorage.setItem("skillforgeToken", data.token);
//     localStorage.setItem(
//       "skillforgeUser",
//       JSON.stringify(data.user)
//     );

//     alert("Login successful!");

//     // Route administrators directly to the admin workspace.
//     navigate(data.user?.role === "admin" ? "/admin" : "/GoalSetup");
//   } catch (error) {
//     alert(error.message || "Login failed. Please try again.");
//   }
// };

//   return (
//     <div className="sf-login-page">

//       {/* ================= LEFT SIDE ================= */}

//       <section className="sf-login-visual">

//         <div className="sf-login-glow glow-one"></div>
//         <div className="sf-login-glow glow-two"></div>

//         <Link to="/" className="sf-login-brand">
//           <div className="sf-brand-symbol">
//             S
//           </div>

//           <div>
//             <strong>SkillForge</strong>
//             <span>Build Skills. Prove Mastery.</span>
//           </div>
//         </Link>


//         <div className="sf-visual-content">

//           <div className="sf-small-label">
//             YOUR SKILL JOURNEY
//           </div>

//           <h1>
//             Don't just
//             <br />
//             <span>learn skills.</span>
//             <br />
//             Prove them.
//           </h1>

//           <p>
//             SkillForge measures your actual ability, adapts your
//             learning journey and helps you build evidence of real skill.
//           </p>


//           {/* JOURNEY */}

//           <div className="sf-login-journey">

//             <div className="sf-journey-line"></div>

//             <div className="sf-journey-step active">

//               <div className="sf-step-icon">
//                 ✓
//               </div>

//               <div>
//                 <strong>Assess</strong>
//                 <span>Discover your current skill level</span>
//               </div>

//             </div>


//             <div className="sf-journey-step">

//               <div className="sf-step-icon">
//                 ↗
//               </div>

//               <div>
//                 <strong>Practice</strong>
//                 <span>Follow your adaptive learning path</span>
//               </div>

//             </div>


//             <div className="sf-journey-step">

//               <div className="sf-step-icon">
//                 ◆
//               </div>

//               <div>
//                 <strong>Prove</strong>
//                 <span>Validate your skill with real assessment</span>
//               </div>

//             </div>

//           </div>

//         </div>


//         {/* MINI SKILL CARD */}

//         <div className="sf-login-floating-card">

//           <div className="sf-floating-header">
//             <span className="sf-floating-dot"></span>

//             <div>
//               <strong>Skill Profile</strong>
//               <small>JavaScript</small>
//             </div>

//             <b>72%</b>
//           </div>

//           <div className="sf-floating-progress">
//             <span style={{ width: "72%" }}></span>
//           </div>

//           <div className="sf-floating-footer">
//             <span>Initial 54%</span>
//             <span>+18% Growth</span>
//           </div>

//         </div>


//         <div className="sf-login-decoration decoration-one"></div>
//         <div className="sf-login-decoration decoration-two"></div>

//       </section>


//       {/* ================= RIGHT SIDE ================= */}

//       <section className="sf-login-form-section">

//         <div className="sf-login-form-wrapper">

//           <div className="sf-mobile-brand">

//             <div className="sf-brand-symbol">
//               S
//             </div>

//             <strong>SkillForge</strong>

//           </div>


//           <div className="sf-login-heading">

//             <span>WELCOME BACK</span>

//             <h2>
//               Continue your
//               <br />
//               <em>skill journey.</em>
//             </h2>

//             <p>
//               Sign in to continue building and proving your skills.
//             </p>

//           </div>


//           <form
//             className="sf-login-form"
//             onSubmit={handleSubmit}
//           >

//             {/* EMAIL */}

//             <div className="sf-input-group">

//               <label htmlFor="email">
//                 Email Address
//               </label>

//               <div className="sf-input-wrapper">

//                 <span className="sf-input-icon">
//                   @
//                 </span>

//                 <input
//                   id="email"
//                   type="email"
//                   name="email"
//                   placeholder="you@example.com"
//                   value={formData.email}
//                   onChange={handleChange}
//                   required
//                 />

//               </div>

//             </div>


//             {/* PASSWORD */}

//             <div className="sf-input-group">

//               <div className="sf-password-label">

//                 <label htmlFor="password">
//                   Password
//                 </label>

//                 <Link to="/forgot-password">
//                   Forgot Password?
//                 </Link>

//               </div>


//               <div className="sf-input-wrapper">

//                 <span className="sf-input-icon">
//                   •••
//                 </span>

//                 <input
//                   id="password"
//                   type={showPassword ? "text" : "password"}
//                   name="password"
//                   placeholder="Enter your password"
//                   value={formData.password}
//                   onChange={handleChange}
//                   required
//                 />

//                 <button
//                   type="button"
//                   className="sf-show-password"
//                   onClick={() =>
//                     setShowPassword(!showPassword)
//                   }
//                 >
//                   {showPassword ? "Hide" : "Show"}
//                 </button>

//               </div>

//             </div>


//             {/* REMEMBER */}

//             <div className="sf-login-options">

//               <label className="sf-checkbox">

//                 <input
//                   type="checkbox"
//                   name="remember"
//                   checked={formData.remember}
//                   onChange={handleChange}
//                 />

//                 <span></span>

//                 Remember me

//               </label>

//             </div>


//             {/* LOGIN BUTTON */}

//             <button
//               type="submit"
//               className="sf-login-button"
//             >
//               <span>Sign In</span>
//               <strong>→</strong>
//             </button>


//             {/* DIVIDER */}

//             <div className="sf-divider">
//               <span>OR</span>
//             </div>


//             {/* GOOGLE */}

//             <button
//               type="button"
//               className="sf-google-button"
//             >

//               <span className="sf-google-icon">
//                 G
//               </span>

//               Continue with Google

//             </button>


//             {/* SIGNUP */}

//             <div className="sf-signup-text">

//               Don't have an account?

//               <Link to="/signup">
//                 Create an account
//               </Link>

//             </div>

//           </form>


//           <div className="sf-login-security">

//             <span>◇</span>

//             Your account and progress are securely protected.

//           </div>

//         </div>

//       </section>

//     </div>
//   );
// }

// export default Login;




import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import "./Login.css";

import {
  loginUser,
  googleLoginUser,
} from "../../services/authService";

function Login() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    remember: false,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const saveLoginAndRedirect = (data) => {
    localStorage.setItem("skillforgeToken", data.token);
    localStorage.setItem(
      "skillforgeUser",
      JSON.stringify(data.user)
    );

    navigate(
      data.user?.role === "admin" ? "/admin" : "/GoalSetup"
    );
  };

  // Normal email-password login
  // const handleSubmit = async (e) => {
  //   e.preventDefault();

  //   try {
  //     const data = await loginUser(formData);

  //     saveLoginAndRedirect(data);
  //   } catch (error) {
  //     alert(error.message || "Login failed. Please try again.");
  //   }
  // };
const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    const data = await loginUser(formData);
    saveLoginAndRedirect(data);

  } catch (error) {
     console.log("LOGIN ERROR:", error);
  console.log("Verification required:", error.requiresEmailVerification);
  console.log("Email:", error.email);
    if (error.requiresEmailVerification) {
      navigate("/verify-email", {
        state: {
          email: error.email || formData.email.trim().toLowerCase(),
        },
      });

      return;
    }

    alert(error.message || "Login failed. Please try again.");
  }
};
  // Google login
  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      if (!credentialResponse?.credential) {
        throw new Error("Google credential was not received.");
      }

      setGoogleLoading(true);

      const data = await googleLoginUser(
        credentialResponse.credential
      );

      saveLoginAndRedirect(data);
    } catch (error) {
      console.error("Google Login Error:", error);
      alert(error.message || "Google login failed.");
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleGoogleError = () => {
    alert("Google sign-in was unsuccessful. Please try again.");
  };

  return (
    <div className="sf-login-page">
      {/* LEFT SIDE */}
      <section className="sf-login-visual">
        <div className="sf-login-glow glow-one"></div>
        <div className="sf-login-glow glow-two"></div>

        <Link to="/" className="sf-login-brand">
          <div className="sf-brand-symbol">S</div>

          <div>
            <strong>SkillForge</strong>
            <span>Build Skills. Prove Mastery.</span>
          </div>
        </Link>

        <div className="sf-visual-content">
          <div className="sf-small-label">
            YOUR SKILL JOURNEY
          </div>

          <h1>
            Don't just
            <br />
            <span>learn skills.</span>
            <br />
            Prove them.
          </h1>

          <p>
            SkillForge measures your actual ability, adapts your
            learning journey and helps you build evidence of real skill.
          </p>

          <div className="sf-login-journey">
            <div className="sf-journey-line"></div>

            <div className="sf-journey-step active">
              <div className="sf-step-icon">✓</div>
              <div>
                <strong>Assess</strong>
                <span>Discover your current skill level</span>
              </div>
            </div>

            <div className="sf-journey-step">
              <div className="sf-step-icon">↗</div>
              <div>
                <strong>Practice</strong>
                <span>Follow your adaptive learning path</span>
              </div>
            </div>

            <div className="sf-journey-step">
              <div className="sf-step-icon">◆</div>
              <div>
                <strong>Prove</strong>
                <span>Validate your skill with real assessment</span>
              </div>
            </div>
          </div>
        </div>

        {/* MINI SKILL CARD */}
        <div className="sf-login-floating-card">
          <div className="sf-floating-header">
            <span className="sf-floating-dot"></span>

            <div>
              <strong>Skill Profile</strong>
              <small>JavaScript</small>
            </div>

            <b>72%</b>
          </div>

          <div className="sf-floating-progress">
            <span style={{ width: "72%" }}></span>
          </div>

          <div className="sf-floating-footer">
            <span>Initial 54%</span>
            <span>+18% Growth</span>
          </div>
        </div>

        <div className="sf-login-decoration decoration-one"></div>
        <div className="sf-login-decoration decoration-two"></div>
      </section>

      {/* RIGHT SIDE */}
      <section className="sf-login-form-section">
        <div className="sf-login-form-wrapper">
          <div className="sf-mobile-brand">
            <div className="sf-brand-symbol">S</div>
            <strong>SkillForge</strong>
          </div>

          <div className="sf-login-heading">
            <span>WELCOME BACK</span>

            <h2>
              Continue your
              <br />
              <em>skill journey.</em>
            </h2>

            <p>
              Sign in to continue building and proving your skills.
            </p>
          </div>

          <form className="sf-login-form" onSubmit={handleSubmit}>
            {/* EMAIL */}
            <div className="sf-input-group">
              <label htmlFor="email">Email Address</label>

              <div className="sf-input-wrapper">
                <span className="sf-input-icon">@</span>

                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div className="sf-input-group">
              <div className="sf-password-label">
                <label htmlFor="password">Password</label>

                <Link to="/forgot-password">
                  Forgot Password?
                </Link>
              </div>

              <div className="sf-input-wrapper">
                <span className="sf-input-icon">•••</span>

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />

                <button
                  type="button"
                  className="sf-show-password"
                  onClick={() =>
                    setShowPassword((prev) => !prev)
                  }
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {/* REMEMBER */}
            <div className="sf-login-options">
              <label className="sf-checkbox">
                <input
                  type="checkbox"
                  name="remember"
                  checked={formData.remember}
                  onChange={handleChange}
                />

                <span></span>
                Remember me
              </label>
            </div>

            {/* LOGIN BUTTON */}
            <button type="submit" className="sf-login-button">
              <span>Sign In</span>
              <strong>→</strong>
            </button>

            {/* DIVIDER */}
            <div className="sf-divider">
              <span>OR</span>
            </div>

            {/* GOOGLE LOGIN */}
            <div className="sf-google-button">
              {googleLoading ? (
                <span>Signing in with Google...</span>
              ) : (
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={handleGoogleError}
                  theme="outline"
                  size="large"
                  text="continue_with"
                  shape="rectangular"
                  width="320"
                />
              )}
            </div>

            {/* SIGNUP */}
            <div className="sf-signup-text">
              Don't have an account?

              <Link to="/signup">
                Create an account
              </Link>
            </div>
          </form>

          <div className="sf-login-security">
            <span>◇</span>
            Your account and progress are securely protected.
          </div>
        </div>
      </section>
    </div>
  );
}

export default Login;
