

import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";
import TodayMission from "../TodayMission";
import "../TodayMission/TodayMission.css"
import API_BASE from "../../config/api.js";

const API = API_BASE;
const pct = (value) => Number.isFinite(value) ? `${Math.round(value)}%` : "â€”";
const pretty = (value = "") => String(value).replace(/[_-]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

function Dashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
const [showGrowthMap, setShowGrowthMap] = useState(false);
const [checkInOpen, setCheckInOpen] = useState(false);
const [checkInLoading, setCheckInLoading] = useState(false);
const [checkInSaving, setCheckInSaving] = useState(false);
const [checkInMessage, setCheckInMessage] = useState("");
const [checkIn, setCheckIn] = useState({
  hardestTopic: "",
  confidence: "3",
  consistency: "3",
  reflection: "",
});
const [savedCheckIn, setSavedCheckIn] = useState(null);
const [notifications, setNotifications] = useState([]);
const [unreadCount, setUnreadCount] = useState(0);
const [showNotifications, setShowNotifications] = useState(false);
const [notificationLoading, setNotificationLoading] = useState(false);

  const loadDashboard = async () => {
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("skillforgeToken");
      if (!token) {
        navigate("/login");
        return;
      }
      const response = await fetch(`${API}/api/dashboard`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || "Could not load dashboard.");
      setData(payload.dashboard);
    } catch (e) {
      setError(e.message || "Could not load dashboard.");
    } finally {
      setLoading(false);
    }
  };




const loadNotifications = async () => {
  const token = localStorage.getItem("skillforgeToken");
  if (!token) return;

  setNotificationLoading(true);

  try {
    const response = await fetch(`${API}/api/notifications`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error("Could not load notifications.");
    }

    const result = await response.json();

    setNotifications(result.notifications || []);
    setUnreadCount(result.unreadCount || 0);
  } catch (error) {
    console.error("Notification loading error:", error.message);
  } finally {
    setNotificationLoading(false);
  }
};



const markNotificationRead = async (id) => {
  const token = localStorage.getItem("skillforgeToken");
  if (!token) return;

  try {
    const response = await fetch(`${API}/api/notifications/${id}/read`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error("Could not update notification.");
    }

    setNotifications((prev) =>
      prev.map((item) =>
        item._id === id ? { ...item, isRead: true } : item
      )
    );

    setUnreadCount((prev) => Math.max(0, prev - 1));
  } catch (error) {
    console.error("Mark notification read error:", error.message);
  }
};

const markAllNotificationsRead = async () => {
  const token = localStorage.getItem("skillforgeToken");
  if (!token || unreadCount === 0) return;

  try {
    const response = await fetch(`${API}/api/notifications/read-all`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error("Could not update notifications.");
    }

    setNotifications((prev) =>
      prev.map((item) => ({ ...item, isRead: true }))
    );

    setUnreadCount(0);
  } catch (error) {
    console.error("Mark all notifications read error:", error.message);
  }
};
  useEffect(() => {
  loadDashboard();
  loadCheckIn();
  loadNotifications();
}, []);
const loadCheckIn = async () => {
  const token = localStorage.getItem("skillforgeToken");
  if (!token) return;

  setCheckInLoading(true);

  try {
    const response = await fetch(`${API}/api/weekly-checkin`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const payload = await response.json();

    if (!response.ok) {
      throw new Error(payload.message || "Could not load weekly check-in.");
    }

    if (payload.checkIn) {
      setSavedCheckIn(payload.checkIn);
      setCheckIn({
        hardestTopic: payload.checkIn.hardestTopic || "",
        confidence: String(payload.checkIn.confidence ?? 3),
        consistency: String(payload.checkIn.consistency ?? 3),
        reflection: payload.checkIn.reflection || "",
      });
    }
  } catch (error) {
    setCheckInMessage(error.message);
  } finally {
    setCheckInLoading(false);
  }
};

const saveCheckIn = async (event) => {
  event.preventDefault();

  const token = localStorage.getItem("skillforgeToken");
  if (!token) {
    navigate("/login");
    return;
  }

  if (!checkIn.hardestTopic.trim()) {
    setCheckInMessage("Please enter your hardest topic.");
    return;
  }

  setCheckInSaving(true);
  setCheckInMessage("");

  try {
    const response = await fetch(`${API}/api/weekly-checkin`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        hardestTopic: checkIn.hardestTopic.trim(),
        confidence: Number(checkIn.confidence),
        consistency: Number(checkIn.consistency),
        reflection: checkIn.reflection.trim(),
      }),
    });

    const payload = await response.json();

    if (!response.ok) {
      throw new Error(payload.message || "Could not save your reflection.");
    }

    setSavedCheckIn(payload.checkIn);
    setCheckInMessage("Weekly reflection saved successfully.");
    setCheckInOpen(false);
  } catch (error) {
    setCheckInMessage(error.message);
  } finally {
    setCheckInSaving(false);
  }
};
  const topics = useMemo(() => {
    if (!data) return [];
    const rows = data.topicProgress || [];
    return [...rows].sort((a, b) => {
      const av = a.score == null ? 101 : a.score;
      const bv = b.score == null ? 101 : b.score;
      return av - bv;
    }).slice(0, 6);
  }, [data]);
const graphPoints = useMemo(() => {
  if (!data) return [];

  const history = Array.isArray(data.assessmentHistory)
    ? data.assessmentHistory
    : [];

  return history
    .filter((item) => Number.isFinite(Number(item.score)))
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .map((item, index) => ({
      label: item.source === "initial" ? "Baseline" : `Assessment ${index}`,
      score: Math.max(0, Math.min(100, Number(item.score))),
      date: item.date,
    }));
}, [data]);

const graphCoordinates = useMemo(() => {
  const width = 600;
  const height = 220;
  const padding = 28;

  return graphPoints.map((point, index) => ({
    ...point,
    x: graphPoints.length === 1
      ? width / 2
      : padding + (index / (graphPoints.length - 1)) * (width - padding * 2),
    y: height - padding - (point.score / 100) * (height - padding * 2),
  }));
}, [graphPoints]);
  if (loading) return <main className="sf-dashboard sf-state"><div className="sf-loader" /><p>Building your SkillForge dashboardâ€¦</p></main>;
  if (error) return <main className="sf-dashboard sf-state"><div className="sf-error"><h2>Dashboard could not load</h2><p>{error}</p><button className="sf-btn sf-btn-primary" onClick={loadDashboard}>Try again</button></div></main>;
  if (!data) return null;

  const journey = data.journey;
  const duration = journey?.duration || 60;
  const day = journey ? Math.min(duration, Math.max(1, journey.currentDay || 1)) : 1;
  const journeyProgress = journey ? Math.min(100, ((day - 1) / duration) * 100) : 0;
  const currentScore = data.currentSkillScore;
  const initialScore = data.initialSkillScore;
  const growth = data.scoredAssessmentCount >= 2 && currentScore != null && initialScore != null ? currentScore - initialScore : null;
  const displayName = data.user?.name?.split(" ")[0] || "Learner";
  const finalAssessmentUnlocked =
    journey?.endDate &&
    new Date(journey.endDate).getTime() <= Date.now() &&
    journey?.status !== "completed";

  const nextAction = !data.hasInitialAssessment
    ? {
        title: "Complete your baseline assessment",
        detail: "We need a starting point before we can measure real growth.",
        label: "Start assessment",
        action: () => navigate("/InitialAssesment"),
      }
    : finalAssessmentUnlocked
      ? {
          title: "Your final assessment is unlocked",
          detail: "Test your skills with an unseen assessment and complete your journey.",
          label: "Start final assessment",
          action: () => navigate("/final-assessment"),
        }
      : {
          title: data.recommendedTopic
            ? `Focus on ${data.recommendedTopic}`
            : "Keep building your skills",
          detail: "Attempt today's questions to measure your progress.",
          label: "Practice today",
          action: () => navigate("/DailyAssessment"),
        };

  return (
    <main className="sf-dashboard">
      <div className="sf-dashboard-glow" />
<header className="sf-dash-top">
  <div className="sf-brand">
    <span className="sf-brand-mark">S</span>
    <span>SkillForge</span>
  </div>

  <div className="sf-top-actions">
    <span className="sf-live-dot">
      Your learning workspace
    </span>
<div className="sf-notification-wrap">
  <button
    type="button"
    className="sf-notification-btn"
    onClick={() => setShowNotifications((prev) => !prev)}
    aria-label={`Notifications, ${unreadCount} unread`}
    aria-expanded={showNotifications}
  >
    <span>Notifications</span>
    {unreadCount > 0 && (
      <span className="sf-notification-count">
        {unreadCount > 99 ? "99+" : unreadCount}
      </span>
    )}
  </button>
{showNotifications && (
  <div className="sf-notification-dropdown">
    <div className="sf-notification-heading">
      <strong>Notifications</strong>
      <button
        type="button"
        onClick={markAllNotificationsRead}
        disabled={unreadCount === 0}
      >
        Mark all read
      </button>
    </div>

    {notificationLoading ? (
      <p className="sf-notification-empty">Loading notifications...</p>
    ) : notifications.length === 0 ? (
      <p className="sf-notification-empty">
        You're all caught up. No notifications yet.
      </p>
    ) : (
      <div className="sf-notification-list">
        {notifications.map((item) => (
          <div
            key={item._id}
            className={`sf-notification-item ${
              item.isRead ? "is-read" : "is-unread"
            }`}
          >
            <div className="sf-notification-item-top">
              <strong>{item.title}</strong>
              {!item.isRead && <span className="sf-notification-unread-dot" />}
            </div>

            <p>{item.message}</p>

            <small>
              {new Date(item.createdAt).toLocaleString()}
            </small>

            {!item.isRead && (
              <button
                type="button"
                className="sf-notification-read-btn"
                onClick={() => markNotificationRead(item._id)}
              >
                Mark as read
              </button>
            )}
          </div>
        ))}
      </div>
    )}
  </div>
)}


</div>
    <button
      className="sf-btn sf-btn-quiet"
      onClick={() => navigate("/profile")}
    >
      My Profile
    </button>

    <button
      className="sf-avatar"
      title={displayName}
      onClick={() => navigate("/profile")}
    >
      {displayName.charAt(0).toUpperCase()}
    </button>
  </div>
</header>


      <section className="sf-welcome">
        <div>
          <div className="sf-eyebrow">PERSONAL SKILL JOURNEY</div>
          <h1>Forge your next level, <span>{displayName}.</span></h1>
          <p>Your progress is built from practice evidenceâ€”not just days completed.</p>
        </div>
        <button className="sf-btn sf-btn-quiet" onClick={loadDashboard}>â†» Refresh data</button>
      </section>

      <section className="sf-journey-banner">
        <div className="sf-journey-copy">
          <span className="sf-chip"><i /> {journey?.status === "completed" ? "JOURNEY COMPLETE" : "YOUR JOURNEY"}</span>
          <h2>Day {day} <span>/ {duration}</span></h2>
          <p>{journey ? `${duration}-day plan Â· Started ${new Date(journey.startDate).toLocaleDateString()}` : "Choose your journey length to start a personalized plan."}</p>
          <div className="sf-progress-track"><div className="sf-progress-fill" style={{ width: `${journeyProgress}%` }} /></div>
          <div className="sf-progress-caption"><span>{Math.round(journeyProgress)}% journey timeline</span><span>{Math.max(0, duration - day)} days remaining</span></div>
        </div>
        <div className="sf-journey-ring" style={{ "--ring-progress": `${journeyProgress}%` }}>
          <div><strong>{day}</strong><span>DAY</span></div>
        </div>
      </section>

      <section className="sf-metric-grid">
        <article className="sf-metric-card">
          <div className="sf-metric-icon purple">â†—</div><span className="sf-metric-label">CURRENT SKILL</span>
          <strong>{pct(currentScore)}</strong><small>{currentScore == null ? "Waiting for evaluated evidence" : "Based on evaluated work"}</small>
        </article>
        <article className="sf-metric-card">
          <div className="sf-metric-icon blue">â—Ž</div><span className="sf-metric-label">INITIAL BASELINE</span>
          <strong>{pct(initialScore)}</strong><small>{initialScore == null ? "Baseline score not available yet" : "Your starting point"}</small>
        </article>
        <article className="sf-metric-card">
          <div className="sf-metric-icon green">âŒ</div><span className="sf-metric-label">MEASURED GROWTH</span>
          <strong>{growth == null ? "â€”" : `${growth > 0 ? "+" : ""}${Math.round(growth)}%`}</strong><small>{growth == null ? "Needs two evaluated assessments" : "Baseline compared with latest score"}</small>
        </article>
        <article className="sf-metric-card">
          <div className="sf-metric-icon orange">âœ“</div><span className="sf-metric-label">PROBLEMS ATTEMPTED</span>
          <strong>{data.problemsAttempted}</strong><small>{data.problemsSolved} evaluated as correct</small>
        </article>
      </section>

      <section className="sf-main-grid">
        <article className="sf-panel sf-focus-panel">
          <div className="sf-panel-heading"><div><span className="sf-eyebrow">RECOMMENDED NEXT STEP</span><h2>Today's focus</h2></div><span className="sf-panel-symbol">âœ¦</span></div>
          <div className="sf-focus-content">
            <div className="sf-focus-icon">âŒ˜</div>
            <div className="sf-focus-text"><h3>{nextAction.title}</h3><p>{nextAction.detail}</p></div>
          </div>
          <button className="sf-btn sf-btn-primary" onClick={nextAction.action}>{nextAction.label} <span>â†’</span></button>
          <div className="sf-focus-foot"><span>Adaptive learning</span><span>â€¢</span><span>Evidence-led practice</span></div>
        </article>

        <article className="sf-panel sf-skill-panel">
          <div className="sf-panel-heading"><div><span className="sf-eyebrow">SKILL MIRROR</span><h2>Topic mastery</h2></div><button
  className="sf-text-button"
  onClick={() => setShowGrowthMap((previous) => !previous)}
>
  {showGrowthMap ? "Hide map â†‘" : "View map â†—"}
</button></div>
          {topics.length ? <div className="sf-topic-list">{topics.map((topic) => (
            <div className="sf-topic-row" key={topic.topic}>
              <div className="sf-topic-label"><span>{topic.score != null && topic.score >= 80 ? "â—" : topic.score != null && topic.score < 60 ? "â—" : "â—‹"}</span><strong>{topic.topic}</strong><small>{topic.score == null ? "Evidence pending" : topic.score >= 80 ? "Strong" : topic.score < 60 ? "Needs focus" : "Developing"}</small></div>
              <div className="sf-topic-bar"><span className={topic.score == null ? "pending" : topic.score >= 80 ? "strong" : topic.score < 60 ? "weak" : ""} style={{ width: `${topic.score == null ? 4 : topic.score}%` }} /></div>
              <b>{pct(topic.score)}</b>
            </div>
          ))}</div> : <div className="sf-empty-state"><div>â—Œ</div><h3>Your skill map starts with evidence</h3><p>{data.hasInitialAssessment ? "The latest assessment is saved, but the current evaluator has not produced topic scores yet." : "Complete your initial assessment to establish your strengths and weak areas."}</p></div>}
          {showGrowthMap && (
  <div className="sf-growth-map">
    <div className="sf-growth-heading">
      <div>
        <h3>Skill growth over time</h3>
        <p>Scores from evaluated assessments</p>
      </div>
      <strong>{graphPoints.length} data points</strong>
    </div>

    {graphCoordinates.length > 0 ? (
      <>
        <div className="sf-chart-scroll">
          <svg
            viewBox="0 0 600 250"
            role="img"
            aria-label="Assessment score growth graph"
            className="sf-growth-chart"
          >
            {[0, 25, 50, 75, 100].map((value) => {
              const y = 220 - 28 - (value / 100) * 164;

              return (
                <g key={value}>
                  <line
                    x1="28"
                    y1={y}
                    x2="572"
                    y2={y}
                    stroke="rgba(148,173,211,.18)"
                    strokeDasharray="4 5"
                  />
                  <text
                    x="20"
                    y={y + 4}
                    fill="#94a7c4"
                    fontSize="10"
                    textAnchor="end"
                  >
                    {value}
                  </text>
                </g>
              );
            })}

            {graphCoordinates.length > 1 && (
              <polyline
                points={graphCoordinates
                  .map((point) => `${point.x},${point.y}`)
                  .join(" ")}
                fill="none"
                stroke="#9c83ff"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {graphCoordinates.map((point, index) => (
              <g key={`${point.date}-${index}`}>
                <circle
                  cx={point.x}
                  cy={point.y}
                  r="5"
                  fill="#72dfba"
                  stroke="#101a2b"
                  strokeWidth="2"
                />
                <text
                  x={point.x}
                  y={Math.max(15, point.y - 12)}
                  fill="#edf3ff"
                  fontSize="11"
                  textAnchor="middle"
                >
                  {point.score}%
                </text>
                <text
                  x={point.x}
                  y="242"
                  fill="#94a7c4"
                  fontSize="10"
                  textAnchor="middle"
                >
                  {index === 0 ? "Start" : index + 1}
                </text>
              </g>
            ))}
          </svg>
        </div>
        <p className="sf-chart-caption">
          Each point represents an evaluated assessment. Completing a task alone
          does not increase your score.
        </p>
      </>
    ) : (
      <p className="sf-chart-empty">
        No evaluated assessment history is available yet. Complete an
        assessment to create your first graph point.
      </p>
    )}
  </div>
)}
          <div className="sf-panel-note"><span>â“˜</span> Skill scores are shown only when backed by evaluated responses.</div>
        </article>
      </section>

      <TodayMission />

      <section className="sf-lower-grid">
        <article className="sf-panel">
          <div className="sf-panel-heading"><div><span className="sf-eyebrow">CONSISTENCY</span><h2>Your activity</h2></div><span className="sf-small-pill">{data.daysActive} active days</span></div>
          <div className="sf-activity-stats">
            <div><strong>{data.daysActive}<small> days</small></strong><span>Days with assessment activity</span></div>
            <div><strong>{data.assessmentsSubmitted}</strong><span>Assessments submitted</span></div>
            <div><strong>{data.hintsUsed == null ? "â€”" : data.hintsUsed}</strong><span>Hints used (when tracked)</span></div>
          </div>
          <div className="sf-activity-note">Daily streaks and hint counts will grow as daily practice attempts are connected to the backend.</div>
        </article>
        <article className="sf-panel sf-goal-panel">
          <div className="sf-panel-heading"><div><span className="sf-eyebrow">YOUR NORTH STAR</span><h2>Journey goal</h2></div><span className="sf-goal-icon">âŒ–</span></div>
          {data.goal ? <><h3>{data.goal.goal}</h3><p>{data.goal.target}</p><div className="sf-goal-tag">{pretty(data.goal.reason)}</div></> : <><h3>Make your learning intentional</h3><p>Set a goal so your learning journey has a clear outcome.</p><button className="sf-btn sf-btn-quiet" onClick={() => navigate("/GoalSetup")}>Set a goal â†’</button></>}
        </article>
      </section>

  <section className="sf-weekly-strip">
  <div className="sf-weekly-icon">âœ§</div>

  <div className="sf-weekly-content">
    <span className="sf-eyebrow">WEEKLY REFLECTION</span>
    <h2>Progress you can explain is progress you can trust.</h2>

    <p>
      Record your hardest topic, confidence and consistency for this week.
    </p>

    {savedCheckIn && (
      <p className="sf-checkin-saved">
        Last reflection saved
        {savedCheckIn.updatedAt
          ? ` Â· ${new Date(savedCheckIn.updatedAt).toLocaleDateString()}`
          : ""}
      </p>
    )}

    {checkInMessage && (
      <p className="sf-checkin-message" role="status">
        {checkInMessage}
      </p>
    )}

    <button
      className="sf-btn sf-btn-primary"
      type="button"
      onClick={() => {
        setCheckInMessage("");
        setCheckInOpen((previous) => !previous);
      }}
    >
      {checkInOpen ? "Close check-in" : savedCheckIn ? "Update check-in" : "Start check-in"}
    </button>

    {checkInOpen && (
      <form className="sf-checkin-form" onSubmit={saveCheckIn}>
        <label>
          Hardest topic this week
          <input
            value={checkIn.hardestTopic}
            onChange={(event) =>
              setCheckIn({ ...checkIn, hardestTopic: event.target.value })
            }
            placeholder="e.g. Express middleware"
            maxLength={120}
            required
          />
        </label>

        <label>
          How confident do you feel? (1â€“5)
          <select
            value={checkIn.confidence}
            onChange={(event) =>
              setCheckIn({ ...checkIn, confidence: event.target.value })
            }
          >
            <option value="1">1 â€” Not confident</option>
            <option value="2">2 â€” Slightly confident</option>
            <option value="3">3 â€” Moderately confident</option>
            <option value="4">4 â€” Confident</option>
            <option value="5">5 â€” Very confident</option>
          </select>
        </label>

        <label>
          How consistent were you? (1â€“5)
          <select
            value={checkIn.consistency}
            onChange={(event) =>
              setCheckIn({ ...checkIn, consistency: event.target.value })
            }
          >
            <option value="1">1 â€” Rarely practised</option>
            <option value="2">2 â€” Practised occasionally</option>
            <option value="3">3 â€” Practised some days</option>
            <option value="4">4 â€” Practised most days</option>
            <option value="5">5 â€” Very consistent</option>
          </select>
        </label>

        <label>
          What did you learn, and what needs more practice?
          <textarea
            value={checkIn.reflection}
            onChange={(event) =>
              setCheckIn({ ...checkIn, reflection: event.target.value })
            }
            placeholder="Write your reflection..."
            rows={4}
            maxLength={1000}
          />
        </label>

        <button
          className="sf-btn sf-btn-primary"
          type="submit"
          disabled={checkInSaving || checkInLoading}
        >
          {checkInSaving ? "Saving..." : "Save reflection"}
        </button>
      </form>
    )}
  </div>
</section>

      <footer className="sf-dashboard-footer"><strong>SkillForge</strong><span>We measure competence through evidence.</span><button onClick={() => navigate("/")}>Home</button></footer>
    </main>
  );
}
export default Dashboard;


