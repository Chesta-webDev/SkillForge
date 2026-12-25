import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API_BASE from "../../config/api.js";

const API = API_BASE;
const labelFor = (status) => status === "COMPLETED" ? "Completed" : status === "IN_PROGRESS" ? "In progress" : "Not started";

export default function TodayMission() {
  const navigate = useNavigate();
  const [mission, setMission] = useState(null);
  const [journey, setJourney] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState("");
  const [error, setError] = useState("");
  const token = localStorage.getItem("skillforgeToken");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      if (!token) { navigate("/login"); return; }
      const response = await fetch(`${API}/api/missions/today`, { headers: { Authorization: `Bearer ${token}` } });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || "Could not load today's mission.");
      setMission(payload.mission); setJourney(payload.journey);
    } catch (e) { setError(e.message || "Could not load today's mission."); }
    finally { setLoading(false); }
  }, [navigate, token]);

  useEffect(() => { load(); }, [load]);
  
  const update = async (task, status) => {
    setSaving(task._id); setError("");
    try {
      const response = await fetch(`${API}/api/missions/task`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ taskId: task._id, status }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || "Could not save task.");
      setMission(payload.mission);
    } catch (e) { setError(e.message || "Could not save task."); }
    finally { setSaving(""); }
  };

  const continueTask = async (task) => {
    if (task.status === "NOT_STARTED") await update(task, "IN_PROGRESS");
    if (task.type === "PRACTICE") navigate("/DailyAssessment");
    else if (task.type === "REVIEW") navigate("/DailyResult");
    else navigate("/DailyAssessment");
  };

  const tasks = mission?.tasks || [];
  const complete = tasks.filter((task) => task.status === "COMPLETED").length;
  const activeTask = tasks.find((task) => task.status === "IN_PROGRESS") || tasks.find((task) => task.status !== "COMPLETED");

  return <section className="sf-panel sf-today-mission">
    <div className="sf-panel-heading"><div><span className="sf-eyebrow">YOUR DAILY PLAN</span><h2>Today's Mission</h2></div><span className="sf-small-pill">{complete}/{tasks.length || 0} complete</span></div>
    {loading ? <p className="sf-mission-muted">Building today's tasks…</p> : error ? <div><p className="sf-mission-error">{error}</p><button className="sf-btn sf-btn-quiet" onClick={load}>Try again</button></div> : !mission ? <div className="sf-empty-state"><h3>Start your journey first</h3><p>Choose your skill and journey duration to create daily tasks.</p><button className="sf-btn sf-btn-primary" onClick={() => navigate("/JourneyDuration")}>Set up journey →</button></div> : <>
      <p className="sf-mission-muted">Day {mission.dayNumber} of {journey?.duration || "your journey"} · {mission.skill}</p>
      <div className="sf-mission-list">{tasks.map((task) => <article className={`sf-mission-task ${task.status === "COMPLETED" ? "is-done" : ""}`} key={task._id}>
        <button className="sf-mission-check" aria-label={`Mark ${task.title} complete`} disabled={saving === task._id || task.status === "COMPLETED"} onClick={() => update(task, "COMPLETED")}>{task.status === "COMPLETED" ? "✓" : "○"}</button>
        <div className="sf-mission-task-copy"><strong>{task.title}</strong><p>{task.description}</p><small>{labelFor(task.status)} · {task.topic}</small></div>
        <button className="sf-btn sf-btn-quiet sf-mission-action" disabled={saving === task._id} onClick={() => continueTask(task)}>{task.status === "IN_PROGRESS" ? "Continue" : task.status === "COMPLETED" ? "Done" : "Start"}</button>
      </article>)}</div>
      <div className="sf-mission-footer"><span>{complete === tasks.length && tasks.length ? "Today's plan completed. Nice work!" : "Task completion is saved to your account."}</span>{activeTask && <button className="sf-btn sf-btn-primary" onClick={() => continueTask(activeTask)}>Continue Learning →</button>}</div>
      <p className="sf-mission-disclaimer">Completing a task tracks your learning activity; it does not increase your skill score. Skill scores change only from evaluated responses.</p>
    </>}
  </section>;
}

