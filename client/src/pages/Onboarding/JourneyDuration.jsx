import React, { useState,useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./JourneyDuration.css";
import API_BASE from "../../config/api.js";


const RAZORPAY_CHECKOUT_URL =
  "https://checkout.razorpay.com/v1/checkout.js";

function loadRazorpay() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const existingScript = document.querySelector(
      `script[src="${RAZORPAY_CHECKOUT_URL}"]`
    );

    if (existingScript) {
      existingScript.addEventListener(
        "load",
        () => resolve(Boolean(window.Razorpay)),
        { once: true }
      );

      existingScript.addEventListener(
        "error",
        () => resolve(false),
        { once: true }
      );

      return;
    }

    const script = document.createElement("script");
    script.src = RAZORPAY_CHECKOUT_URL;
    script.async = true;

    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
}

async function readResponse(response) {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.message || `Request failed with status ${response.status}.`
    );
  }

  return data;
}

function getStoredUser() {
  try {
    return JSON.parse(
      localStorage.getItem("skillforgeUser") || "null"
    );
  } catch {
    return null;
  }
}

function getAssessmentDetails(location) {
  const state = location.state || {};
  const result = state.result || {};

  const assessmentId = String(
    state.assessmentId ||
      result.assessment?._id ||
      result.assessmentId ||
      new URLSearchParams(location.search).get("assessmentId") ||
      localStorage.getItem("skillforgeAssessmentId") ||
      ""
  ).trim();

  const skill = String(
    state.skill ||
      result.assessment?.skill ||
      result.skill ||
      localStorage.getItem("skillforgeSelectedSkill") ||
      ""
  ).trim();

  return { assessmentId, skill };
}

function JourneyDuration() {
  const navigate = useNavigate();
  const location = useLocation();
const [checkingJourney, setCheckingJourney] = useState(true);

useEffect(() => {
  const checkActiveJourney = async () => {
    try {
      const token = localStorage.getItem("skillforgeToken");

      if (!token) {
        setCheckingJourney(false);
        return;
      }

      const response = await fetch(
        `${API_BASE}/api/journey`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to verify active journey."
        );
      }

      if (data.journey && data.journey.status === "active") {
        navigate("/Dashboard", {
          replace: true,
          state: {
            journeyLocked: true,
          },
        });
        return;
      }
    } catch (error) {
      console.error("Journey Lock Check:", error);

      setError(
        "Unable to verify your active journey. Please refresh and try again."
      );
    } finally {
      setCheckingJourney(false);
    }
  };

  checkActiveJourney();
}, [navigate]);
  const { assessmentId, skill } = getAssessmentDetails(location);

  const [duration, setDuration] = useState(60);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const durations = [
    {
      days: 30,
      label: "Quick Forge",
      description: "Build a focused foundation",
      intensity: "Focused",
      sessions: "20â€“30",
      focus: "Core concepts",
      free: true,
    },
    {
      days: 60,
      label: "Deep Forge",
      description: "Build and prove real skill",
      intensity: "Balanced",
      sessions: "40â€“60",
      focus: "Concepts + problem solving",
      recommended: true,
      free: true,
    },
    {
      days: 90,
      label: "Master Forge",
      description: "Go deeper and validate mastery",
      intensity: "Deep",
      sessions: "60â€“90",
      focus: "Advanced + independent solving",
      free: false,
    },
  ];

  const selectedDuration = durations.find(
    (item) => item.days === duration
  );

  const getToken = () =>
    localStorage.getItem("skillforgeToken");

  const saveJourney = async (days, token) => {
    if (!assessmentId || !skill) {
      throw new Error(
        "Assessment details are missing. Please return to your completed assessment result and select the journey again."
      );
    }

    const response = await fetch(`${API_BASE}/api/journey`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        duration: days,
        assessmentId,
        skill,
      }),
    });

    const data = await readResponse(response);

    if (data.success !== true || !data.journey) {
      throw new Error(
        data.message || "The journey could not be saved."
      );
    }

    return data;
  };

  const handleContinue = async () => {
    if (loading) return;

    setLoading(true);
    setError("");
    setNotice("");

    try {
      const token = getToken();
      
      if (!token) {
        navigate("/login");
        return;
      }

      const currentUser = getStoredUser();

      console.log("Journey ownership debug:", {
        loggedInUserId: currentUser?.id || currentUser?._id,
        assessmentId,
        routeAssessmentId: location.state?.assessmentId,
        savedAssessmentId: localStorage.getItem(
          "skillforgeAssessmentId"
        ),
        skill,
        duration,
        tokenExists: Boolean(token),
      });

      if (!assessmentId || !skill) {
        throw new Error(
          "Assessment details are missing. Please submit your assessment and open its result page again."
        );
      }

      if (![30, 60, 90].includes(Number(duration))) {
        throw new Error("Please select a valid journey duration.");
      }

      // FREE PLANS: 30 days and 60 days.
      if (duration === 30 || duration === 60) {
        setNotice("Saving your personalized journey...");

        await saveJourney(duration, token);

        localStorage.setItem(
          "skillforgeAssessmentId",
          assessmentId
        );
        localStorage.setItem(
          "skillforgeSelectedSkill",
          skill
        );

        navigate("/Dashboard");
        return;
      }

      // PAID PLAN: Check whether Master Forge is already unlocked.
      const accessResponse = await fetch(
        `${API_BASE}/api/payments/access`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const access = await readResponse(accessResponse);

      if (access.masterForgeUnlocked) {
        setNotice("Master Forge is unlocked. Saving your journey...");

        await saveJourney(90, token);

        localStorage.setItem(
          "skillforgeAssessmentId",
          assessmentId
        );
        localStorage.setItem(
          "skillforgeSelectedSkill",
          skill
        );

        navigate("/Dashboard");
        return;
      }

      // LOAD RAZORPAY CHECKOUT.
      setNotice("Preparing secure payment checkout...");

      const checkoutLoaded = await loadRazorpay();

      if (!checkoutLoaded) {
        throw new Error(
          "Razorpay Checkout could not load. Check your internet connection and try again."
        );
      }

      // CREATE ORDER ON THE BACKEND.
      const orderResponse = await fetch(
        `${API_BASE}/api/payments/create-order`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const order = await readResponse(orderResponse);

      if (!order.keyId || !order.orderId || !order.amount) {
        throw new Error(
          "The server returned incomplete payment order details."
        );
      }

      const checkout = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency || "INR",
        name: "SkillForge",
        description: "Master Forge â€” 90-Day Plan",
        order_id: order.orderId,

        retry: {
          enabled: true,
        },

        theme: {
          color: "#e83e8c",
        },

        handler: async (paymentResponse) => {
          setLoading(true);
          setError("");
          setNotice("Payment received. Verifying securely...");

          try {
            // VERIFY PAYMENT WITH THE BACKEND.
            const verificationResponse = await fetch(
              `${API_BASE}/api/payments/verify`,
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(paymentResponse),
              }
            );

            const verification = await readResponse(
              verificationResponse
            );

            if (
              verification.verified !== true ||
              verification.unlocked !== true
            ) {
              throw new Error(
                verification.message ||
                  "Payment verification was unsuccessful."
              );
            }

            setNotice(
              "Payment verified. Setting up your journey..."
            );

            // SAVE ONLY AFTER SERVER-SIDE PAYMENT VERIFICATION.
            await saveJourney(90, token);

            localStorage.setItem(
              "skillforgeAssessmentId",
              assessmentId
            );
            localStorage.setItem(
              "skillforgeSelectedSkill",
              skill
            );

            navigate("/Dashboard");
          } catch (err) {
            console.error(
              "Post-payment processing error:",
              err
            );

            setError(
              err.message ||
                "Payment processing could not be completed. Check your payment status before retrying."
            );

            setNotice("");
          } finally {
            setLoading(false);
          }
        },

        modal: {
          ondismiss: () => {
            setLoading(false);
            setNotice("");
            setError(
              "Checkout closed. If you completed payment, check your payment status before trying again."
            );
          },
        },
      });

      checkout.on("payment.failed", (event) => {
        setLoading(false);
        setNotice("");

        setError(
          event.error?.description ||
            "Payment failed. Please try again."
        );
      });

      checkout.open();
    } catch (err) {
      console.error("Journey/payment error:", err);

      setError(
        err.message || "Something went wrong. Please try again."
      );

      setNotice("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="duration-page">
      <div className="duration-bg-grid"></div>
      <div className="duration-glow duration-glow-one"></div>
      <div className="duration-glow duration-glow-two"></div>

      <header className="duration-header">
        <div
          className="duration-brand"
          onClick={() => navigate("/")}
        >
          <span className="duration-brand-icon">âš¡</span>
          <span>SkillForge</span>
        </div>

        <div className="duration-progress-wrapper">
          <div className="duration-progress-info">
            <span>JOURNEY SETUP</span>
            <span>03 / 03</span>
          </div>

          <div className="duration-progress-track">
            <div className="duration-progress-fill"></div>
          </div>
        </div>

        <button
          type="button"
          className="duration-exit"
          onClick={() => navigate("/")}
        >
          Exit
        </button>
      </header>

      <main className="duration-main">
        <section className="duration-intro">
          <div className="duration-step-tag">
            <span></span>
            STEP 03
          </div>

          <h1>
            Set your
            <span> pace.</span>
          </h1>

          <p>
            Choose how much time you want to give SkillForge.
            Your journey will adapt its practice intensity,
            revision rhythm and validation depth around it.
          </p>

          <div className="duration-timeline">
            <div className="timeline-line"></div>

            <div className="timeline-point first">
              <span></span>
              <div>
                <strong>Start</strong>
                <small>Assess your ability</small>
              </div>
            </div>

            <div className="timeline-point middle">
              <span></span>
              <div>
                <strong>Build</strong>
                <small>Practice &amp; adapt</small>
              </div>
            </div>

            <div className="timeline-point last">
              <span></span>
              <div>
                <strong>Prove</strong>
                <small>Validate your skill</small>
              </div>
            </div>
          </div>
        </section>

        <section className="duration-selection-area">
          <div className="duration-card">
            <div className="duration-card-heading">
              <div>
                <span>JOURNEY LENGTH</span>
                <h2>How long do you want to forge?</h2>
              </div>

              <div className="duration-counter">
                <span>DAY</span>
                <strong>{duration}</strong>
              </div>
            </div>

            <div className="duration-options">
              {durations.map((item) => (
                <button
                  type="button"
                  key={item.days}
                  className={`duration-option ${
                    duration === item.days ? "selected" : ""
                  }`}
                  onClick={() => {
                    setDuration(item.days);
                    setError("");
                    setNotice("");
                  }}
                 disabled={loading || checkingJourney}
                >
                  {item.recommended && (
                    <span className="recommended-badge">
                      RECOMMENDED
                    </span>
                  )}

                  <div className="duration-option-top">
                    <div className="duration-number">
                      {item.days}
                    </div>

                    <div className="duration-days">DAYS</div>

                    <div className="duration-radio">
                      {duration === item.days && <span></span>}
                    </div>
                  </div>

                  <div className="duration-option-name">
                    {item.label}
                  </div>

                  <p>{item.description}</p>

                  <div className="duration-divider"></div>

                  <div className="duration-meta">
                    <div>
                      <span>INTENSITY</span>
                      <strong>{item.intensity}</strong>
                    </div>

                    <div>
                      <span>SESSIONS</span>
                      <strong>{item.sessions}</strong>
                    </div>

                    <div>
                      <span>FOCUS</span>
                      <strong>{item.focus}</strong>
                    </div>
                  </div>

                  <div className="duration-plan-price">
                    {item.free ? "FREE" : "PAID PLAN"}
                  </div>
                </button>
              ))}
            </div>

            <div className="selected-duration-preview">
              <div className="preview-left">
                <div className="preview-icon">â—‡</div>

                <div>
                  <span>YOUR CURRENT PLAN</span>

                  <h3>
                    {selectedDuration.label}
                    <em> Â· {duration} days</em>
                  </h3>

                  <p>{selectedDuration.description}</p>
                </div>
              </div>

              <div className="preview-stats">
                <div>
                  <strong>{duration}</strong>
                  <span>Days</span>
                </div>

                <div>
                  <strong>01</strong>
                  <span>Assessment</span>
                </div>

                <div>
                  <strong>01</strong>
                  <span>Final Proof</span>
                </div>
              </div>
            </div>
          </div>

          <div className="duration-footer">
            <div className="duration-footer-note">
              <span>â—Ž</span>
Your journey settings will lock once your journey starts.
            </div>

            {notice && (
              <p
                role="status"
                style={{
                  color: "#8be9a8",
                  fontSize: "14px",
                  marginBottom: "10px",
                }}
              >
                {notice}
              </p>
            )}

            {error && (
              <p
                role="alert"
                style={{
                  color: "#ff6b6b",
                  fontSize: "14px",
                  marginBottom: "10px",
                }}
              >
                {error}
              </p>
            )}

            <button
              type="button"
              className="duration-continue"
              onClick={handleContinue}
              disabled={loading}
            >
{checkingJourney
  ? "Checking journey..."
  : loading
    ? "Please wait..."
    : duration === 90
      ? "Unlock Master Forge"
      : "Begin Assessment"}
              <span>{loading ? "..." : "â†’"}</span>
            </button>
          </div>

          <div className="duration-bottom-steps">
            <span className="completed">01</span>
            <div className="completed-line"></div>
            <span className="completed">02</span>
            <div className="completed-line"></div>
            <span className="active">03</span>
          </div>
        </section>
      </main>
    </div>
  );
}

export default JourneyDuration;
