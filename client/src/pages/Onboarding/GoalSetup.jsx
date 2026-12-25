import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./GoalSetup.css";
import API_BASE from "../../config/api.js";

function GoalSetup() {
  const navigate = useNavigate();

  const [goal, setGoal] = useState("");
  const [reason, setReason] = useState("");
  const [target, setTarget] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const reasons = [
    {
      id: "placement",
      title: "Placement",
      description: "Prepare for technical interviews",
      icon: "âŒ",
    },
    {
      id: "interview",
      title: "Interview",
      description: "Strengthen problem-solving skills",
      icon: "â—ˆ",
    },
    {
      id: "project",
      title: "Project",
      description: "Build real development skills",
      icon: "âŒ˜",
    },
    {
      id: "personal",
      title: "Personal Growth",
      description: "Improve your technical ability",
      icon: "âœ¦",
    },
  ];

  const handleContinue = async (e) => {
    e.preventDefault();

    if (!goal || !reason || !target) return;

    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("skillforgeToken");

      if (!token) {
        setError("Please login first.");
        setLoading(false);
        return;
      }

      const response = await fetch(`${API_BASE}/api/goals`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          goal,
          reason,
          target,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to save goal.");
      }

      // Goal successfully saved
      navigate("/SkillSelection");

    } catch (error) {
      console.error("Goal Save Error:", error);
      setError(error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="goal-page">

      {/* Background */}
      <div className="goal-bg-grid"></div>
      <div className="goal-glow goal-glow-one"></div>
      <div className="goal-glow goal-glow-two"></div>

      {/* Top Bar */}
      <header className="goal-header">

        <div
          className="goal-brand"
          onClick={() => navigate("/")}
        >
          <span className="goal-brand-icon">âš¡</span>
          <span>SkillForge</span>
        </div>

        <div className="goal-progress-wrapper">
          <div className="goal-progress-info">
            <span>JOURNEY SETUP</span>
            <span>01 / 03</span>
          </div>

          <div className="goal-progress-track">
            <div className="goal-progress-fill"></div>
          </div>
        </div>

        <button
          className="goal-exit"
          onClick={() => navigate("/")}
        >
          Exit
        </button>

      </header>

      {/* Main */}
      <main className="goal-main">

        {/* Left Content */}
        <section className="goal-intro">

          <div className="goal-step-tag">
            <span className="goal-step-dot"></span>
            STEP 01
          </div>

          <h1>
            Define your
            <span> destination.</span>
          </h1>

          <p className="goal-intro-text">
            SkillForge will use your goal to build a learning journey
            around what you actually want to achieve.
          </p>

          {/* Mini journey visual */}
          <div className="goal-journey-preview">

            <div className="journey-node active">
              <div className="journey-node-icon">â—Ž</div>
              <div>
                <strong>Goal</strong>
                <small>Where you want to go</small>
              </div>
            </div>

            <div className="journey-line"></div>

            <div className="journey-node">
              <div className="journey-node-icon">â—‡</div>
              <div>
                <strong>Skill DNA</strong>
                <small>What you already know</small>
              </div>
            </div>

            <div className="journey-line"></div>

            <div className="journey-node">
              <div className="journey-node-icon">âœ¦</div>
              <div>
                <strong>Journey</strong>
                <small>What you need to prove</small>
              </div>
            </div>

          </div>

        </section>

        {/* Form Card */}
        <section className="goal-form-area">

          <form className="goal-card" onSubmit={handleContinue}>

            <div className="goal-card-top">
              <div>
                <span className="goal-card-label">
                  YOUR OBJECTIVE
                </span>

                <h2>
                  What do you want to achieve?
                </h2>
              </div>

              <div className="goal-card-number">
                01
              </div>
            </div>

            {/* Goal */}
            <div className="goal-field">

              <label htmlFor="goal">
                Goal title
              </label>

              <div className="goal-input-wrapper">

                <span className="goal-input-icon">
                  â†³
                </span>

                <input
                  id="goal"
                  type="text"
                  placeholder="e.g. Become job-ready in JavaScript"
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  maxLength={80}
                />

                <span className="goal-input-count">
                  {goal.length}/80
                </span>

              </div>

              <p className="goal-helper">
                Keep it specific. Your goal will shape your entire journey.
              </p>

            </div>

            {/* Reason */}
            <div className="goal-field">

              <label>
                Why are you doing this?
              </label>

              <div className="reason-grid">

                {reasons.map((item) => (

                  <button
                    type="button"
                    key={item.id}
                    className={`reason-card ${
                      reason === item.id ? "selected" : ""
                    }`}
                    onClick={() => setReason(item.id)}
                  >

                    <div className="reason-icon">
                      {item.icon}
                    </div>

                    <div className="reason-content">

                      <strong>
                        {item.title}
                      </strong>

                      <span>
                        {item.description}
                      </span>

                    </div>

                    <div className="reason-check">
                      {reason === item.id ? "âœ“" : ""}
                    </div>

                  </button>

                ))}

              </div>

            </div>

            {/* Target */}
            <div className="goal-field">

              <label htmlFor="target">
                What would success look like?
              </label>

              <div className="goal-target-wrapper">

                <span className="target-prefix">
                  TARGET
                </span>

                <input
                  id="target"
                  type="text"
                  placeholder="e.g. Solve 80% of interview-level problems independently"
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  maxLength={120}
                />

              </div>

              <p className="goal-helper">
                Define a measurable outcome instead of just "learn more".
              </p>

            </div>

            {/* Error */}
            {error && (
              <p
                style={{
                  color: "#ff6b81",
                  fontSize: "13px",
                  marginTop: "10px",
                }}
              >
                {error}
              </p>
            )}

            {/* Bottom */}
            <div className="goal-card-footer">

              <div className="goal-secure">
                <span>â—‰</span>
                Your journey is personalized to you
              </div>

              <button
                type="submit"
                className={`goal-continue ${
                  goal && reason && target ? "ready" : ""
                }`}
                disabled={
                  !goal ||
                  !reason ||
                  !target ||
                  loading
                }
              >

                {loading ? "Saving..." : "Continue"}

                {!loading && <span>â†’</span>}

              </button>

            </div>

          </form>

          {/* Bottom hint */}
          <div className="goal-bottom-note">
            <span>01</span>
            <div></div>
            <span>02</span>
            <div></div>
            <span>03</span>
          </div>

        </section>

      </main>

    </div>
  );
}

export default GoalSetup;
