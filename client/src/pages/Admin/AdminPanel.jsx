// import { useCallback, useEffect, useMemo, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import "./AdminPanel.css";

// const API = `${API_BASE}/api/admin`;
// const EMPTY = { skill: "JavaScript", topic: "Basics", type: "CONCEPT", question: "", code: "", options: ["", "", "", ""], correctAnswer: 0, difficulty: "MEDIUM", points: 1, status: "draft" };
// const TYPES = ["CONCEPT", "OUTPUT", "DEBUG", "CODING", "EXPLANATION", "MODIFICATION", "VARIANT"];
// const MCQ = ["CONCEPT", "OUTPUT", "DEBUG"];

// function AdminPanel() {
//   const navigate = useNavigate();
//   const token = localStorage.getItem("skillforgeToken");
//   const user = useMemo(() => { try { return JSON.parse(localStorage.getItem("skillforgeUser") || "{}"); } catch { return {}; } }, []);
//   const [tab, setTab] = useState("overview");
//   const [stats, setStats] = useState({ questions: 0, users: 0, skills: 0, publishedQuestions: 0 });
//   const [questions, setQuestions] = useState([]);
//   const [search, setSearch] = useState("");
//   const [filterSkill, setFilterSkill] = useState("");
//   const [form, setForm] = useState(EMPTY);
//   const [editingId, setEditingId] = useState(null);
//   const [busy, setBusy] = useState(false);
//   const [notice, setNotice] = useState("");
//   const [error, setError] = useState("");
// const [companies, setCompanies] = useState([]);
//   const request = useCallback(async (path, options = {}) => {
//     const response = await fetch(`${API}${path}`, { ...options, headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, ...(options.headers || {}) } });
//     const data = await response.json().catch(() => ({}));
//     if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`);
//     return data;
//   }, [token]);

//   const loadStats = useCallback(async () => { const data = await request("/dashboard"); setStats(data.stats); }, [request]);
//   const loadQuestions = useCallback(async () => { const params = new URLSearchParams(); if (search.trim()) params.set("search", search.trim()); if (filterSkill) params.set("skill", filterSkill); const data = await request(`/questions?${params.toString()}`); setQuestions(data.questions || []); }, [request, search, filterSkill]);

//   useEffect(() => {
//     if (!token) { navigate("/login", { replace: true }); return; }
//     if (user.role !== "admin") return;
//     Promise.all([loadStats(), loadQuestions()]).catch((e) => setError(e.message));
//   }, [token, user.role, navigate, loadStats, loadQuestions]);

//   if (!token) return null;
//   if (user.role !== "admin") return <main className="admin-denied"><h1>Admin access required</h1><p>This account is not assigned the administrator role.</p><button onClick={() => navigate("/dashboard")}>Back to dashboard</button></main>;

//   const updateForm = (key, value) => setForm((old) => ({ ...old, [key]: value }));
//   const resetForm = () => { setForm(EMPTY); setEditingId(null); };
//   const startEdit = (q) => { setForm({ ...EMPTY, ...q, options: Array.isArray(q.options) ? [...q.options, "", "", "", ""].slice(0, 4) : EMPTY.options }); setEditingId(q._id); setTab("questions"); window.scrollTo({ top: 0, behavior: "smooth" }); };

//   const saveQuestion = async (e) => {
//     e.preventDefault(); setBusy(true); setError(""); setNotice("");
//     try {
//       const payload = { ...form, options: MCQ.includes(form.type) ? form.options.map((v) => v.trim()).filter(Boolean) : [], correctAnswer: Number(form.correctAnswer), points: Number(form.points) };
//       const data = await request(editingId ? `/questions/${editingId}` : "/questions", { method: editingId ? "PUT" : "POST", body: JSON.stringify(payload) });
//       setNotice(data.message || "Question saved successfully."); resetForm(); await Promise.all([loadQuestions(), loadStats()]);
//     } catch (e2) { setError(e2.message); } finally { setBusy(false); }
//   };
//   const deleteQuestion = async (id) => {
//     if (!window.confirm("Delete this question permanently?")) return;
//     try { await request(`/questions/${id}`, { method: "DELETE" }); setNotice("Question deleted."); await Promise.all([loadQuestions(), loadStats()]); }
//     catch (e) { setError(e.message); }
//   };
//   const togglePublish = async (q) => {
//     const status = q.status === "published" ? "draft" : "published";
//     try { await request(`/questions/${q._id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }); setNotice(`Question moved to ${status}.`); await Promise.all([loadQuestions(), loadStats()]); }
//     catch (e) { setError(e.message); }
//   };

//   return <div className="sf-admin-shell">
//     <aside className="sf-admin-sidebar">
//       <div className="sf-admin-brand"><span className="sf-admin-logo">S</span><span><b>SkillForge</b><small>ADMIN CONSOLE</small></span></div>
//       <div className="sf-admin-label">WORKSPACE</div>
//       <button className={tab === "overview" ? "active" : ""} onClick={() => setTab("overview")}>â–¦ <span>Overview</span></button>
//       <button className={tab === "questions" ? "active" : ""} onClick={() => setTab("questions")}>â˜· <span>Question bank</span></button>

//       <button
//   className={tab === "companies" ? "active" : ""}
//   onClick={() => {
//     setTab("companies");
//     loadCompanies().catch((err) => setError(err.message));
//   }}
// >
//   <span>Company Applications</span>
// </button>
//       <div className="sf-admin-sidebar-bottom"><div className="sf-admin-avatar">{(user.name || "A").slice(0, 1).toUpperCase()}</div><div><b>{user.name || "Administrator"}</b><small>Administrator</small></div><button title="Logout" onClick={() => { localStorage.removeItem("skillforgeToken"); localStorage.removeItem("skillforgeUser"); navigate("/login"); }}>â†—</button></div>
//     </aside>
//     <main className="sf-admin-main">
//       <header className="sf-admin-topbar"><div><span className="sf-admin-breadcrumb">Workspace / </span><b>
//   {tab === "overview"
//     ? "Overview"
//     : tab === "companies"
//     ? "Company Applications"
//     : "Question bank"}
// </b></div><div className="sf-admin-top-actions"><span className="sf-admin-live-dot"/> System workspace <button onClick={() => navigate("/")}>View website â†—</button></div></header>
//       <section className="sf-admin-content">
//         <div className="sf-admin-heading"><div><span className="sf-admin-eyebrow">SKILLFORGE MANAGEMENT</span><h1>
//   {tab === "overview"
//     ? "Admin overview"
//     : tab === "companies"
//     ? "Company Applications"
//     : "Question bank"}
// </h1><p>
//   {tab === "overview"
//     ? "Manage skill assessments and keep your question library healthy."
//     : tab === "companies"
//     ? "Review and manage company registration applications."
//     : "Create, review, publish and maintain assessment questions."}
// </p></div><button className="sf-admin-primary" onClick={() => { resetForm(); setTab("questions"); }}>ï¼‹ Add question</button></div>
//         {error && <div className="sf-admin-alert error">{error}<button onClick={() => setError("")}>Ã—</button></div>}
//         {notice && <div className="sf-admin-alert success">{notice}<button onClick={() => setNotice("")}>Ã—</button></div>}
//         {tab === "overview" && <>
//           <div className="sf-admin-stats">
//             <article><span className="sf-stat-icon purple">â˜·</span><small>Total questions</small><strong>{stats.questions}</strong><em>In the question bank</em></article>
//             <article><span className="sf-stat-icon green">âœ“</span><small>Published questions</small><strong>{stats.publishedQuestions}</strong><em>Available for use if assessment API filters published status</em></article>
//             <article><span className="sf-stat-icon blue">â™§</span><small>Registered users</small><strong>{stats.users}</strong><em>Across SkillForge</em></article>
//             <article><span className="sf-stat-icon orange">â—‡</span><small>Skills represented</small><strong>{stats.skills}</strong><em>Distinct selected skills</em></article>
//           </div>
//           <section className="sf-admin-panel"><div className="sf-admin-panel-heading"><div><h2>Recently updated questions</h2><p>Latest items from your question library</p></div><button className="sf-admin-text-button" onClick={() => setTab("questions")}>View question bank â†’</button></div><QuestionTable questions={questions.slice(0, 5)} onEdit={startEdit} onDelete={deleteQuestion} onToggle={togglePublish}/></section>
//           <div className="sf-admin-tip"><b>Before publishing</b><p>Check the skill, topic, question type, answer index and difficulty. For MCQs, the correct answer index starts at 0 (first option), 1 (second option), and so on.</p></div>
//         </>}
//         {tab === "questions" && <>
//           <form className="sf-admin-form" onSubmit={saveQuestion}>
//             <div className="sf-admin-panel-heading"><div><h2>{editingId ? "Edit question" : "Create a question"}</h2><p>Question content is stored in MongoDB through the protected admin API.</p></div>{editingId && <button type="button" className="sf-admin-secondary" onClick={resetForm}>Cancel edit</button>}</div>
//             <div className="sf-admin-form-grid">
//               <label>Skill<select value={form.skill} onChange={e => updateForm("skill", e.target.value)}>{["JavaScript", "React", "HTML", "CSS", "Node.js", "Express.js", "MongoDB", "SQL", "C++", "Java", "Python", "Data Structures & Algorithms", "Git & GitHub", "TypeScript"].map(s => <option key={s}>{s}</option>)}</select></label>
//               <label>Topic<input required value={form.topic} onChange={e => updateForm("topic", e.target.value)} placeholder="e.g. Variables and scope" /></label>
//               <label>Question type<select value={form.type} onChange={e => updateForm("type", e.target.value)}>{TYPES.map(t => <option key={t}>{t}</option>)}</select></label>
//               <label>Difficulty<select value={form.difficulty} onChange={e => updateForm("difficulty", e.target.value)}>{["EASY", "MEDIUM", "HARD"].map(d => <option key={d}>{d}</option>)}</select></label>
//               <label>Points<input type="number" min="1" value={form.points} onChange={e => updateForm("points", e.target.value)} /></label>
//               <label>Visibility<select value={form.status} onChange={e => updateForm("status", e.target.value)}><option value="draft">Draft</option><option value="published">Published</option></select></label>
//             </div>
//             <label className="sf-admin-wide-label">Question prompt<textarea required rows="4" value={form.question} onChange={e => updateForm("question", e.target.value)} placeholder="Write a clear question or task statement..." /></label>
//             <label className="sf-admin-wide-label">Code snippet <span>(optional)</span><textarea rows="3" className="sf-admin-code" value={form.code} onChange={e => updateForm("code", e.target.value)} placeholder="Paste code for output/debug questions, if needed" /></label>
//             {MCQ.includes(form.type) && <div className="sf-admin-options"><div className="sf-admin-options-title"><b>Answer options</b><small>Correct answer is selected by index below.</small></div>{form.options.map((option, i) => <label key={i}>Option {i + 1}<input value={option} onChange={e => updateForm("options", form.options.map((v, j) => i === j ? e.target.value : v))} placeholder={`Enter option ${i + 1}`} required={i < 2} /></label>)}<label>Correct option<select value={form.correctAnswer} onChange={e => updateForm("correctAnswer", Number(e.target.value))}>{form.options.map((o, i) => <option key={i} value={i} disabled={!o.trim()}>{`Option ${i + 1}${o.trim() ? ` â€” ${o.slice(0, 45)}` : " (empty)"}`}</option>)}</select></label></div>}
//             {!MCQ.includes(form.type) && <div className="sf-admin-tip compact">This question type does not use MCQ options. Add the evaluation rubric/expected answer to the question workflow before using it in auto-scored assessments.</div>}
//             <div className="sf-admin-form-footer"><span>Fields marked by required prompts must be filled.</span><button className="sf-admin-primary" disabled={busy}>{busy ? "Saving..." : editingId ? "Save changes" : "Save question"}</button></div>
//           </form>
//           <section className="sf-admin-panel"><div className="sf-admin-panel-heading"><div><h2>All questions</h2><p>{questions.length} question(s) loaded</p></div></div><div className="sf-admin-filters"><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search question or topic..."/><select value={filterSkill} onChange={e => setFilterSkill(e.target.value)}><option value="">All skills</option>{[...new Set(questions.map(q => q.skill))].sort().map(s => <option key={s}>{s}</option>)}</select><button className="sf-admin-secondary" onClick={() => { setSearch(""); setFilterSkill(""); }}>Clear filters</button><button className="sf-admin-secondary" onClick={() => loadQuestions().catch(e => setError(e.message))}>Refresh</button></div><QuestionTable questions={questions} onEdit={startEdit} onDelete={deleteQuestion} onToggle={togglePublish}/></section>
//         </>}

//         {tab === "companies" && (
//   <>
//     <div className="sf-admin-panel-heading">
//       <h2>Company Applications</h2>
//       <p>Review and approve company registration requests.</p>
//     </div>

//     {companies.length === 0 ? (
//       <p>No company applications found.</p>
//     ) : (
//       <div className="sf-admin-table-wrap">
//         <table className="sf-admin-table">
//           <thead>
//             <tr>
//               <th>Company</th>
//               <th>Applicant</th>
//               <th>Industry</th>
//               <th>Status</th>
//               <th>Actions</th>
//             </tr>
//           </thead>
//           <tbody>
//             {companies.map((company) => (
//               <tr key={company._id}>
//                 <td>
//                   <strong>{company.companyName}</strong>
//                   <br />
//                   {company.officialEmail}
//                 </td>
//                 <td>
//                   {company.userId?.name || "N/A"}
//                   <br />
//                   {company.userId?.email || ""}
//                 </td>
//                 <td>{company.industry}</td>
//                 <td>{company.verificationStatus}</td>
//                 <td>
//                   {company.verificationStatus === "pending" ? (
//                     <div className="sf-admin-actions">
//                       <button
//                         onClick={() =>
//                           handleCompanyReview(company._id, "approved")
//                         }
//                       >
//                         Approve
//                       </button>
//                       <button
//                         onClick={() =>
//                           handleCompanyReview(company._id, "rejected")
//                         }
//                       >
//                         Reject
//                       </button>
//                     </div>
//                   ) : (
//                     "Reviewed"
//                   )}
//                 </td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       </div>
//     )}
//   </>
// )}
//       </section>
//     </main>
//   </div>;
// }
// const loadCompanies = useCallback(async () => {
//   const data = await request("/companies");
//   setCompanies(data.companies || []);
// }, [request]);

// const handleCompanyReview = async (companyId, status) => {
//   try {
//     setError("");
//     setNotice("");

//     await request(`/companies/${companyId}/review`, {
//       method: "PATCH",
//       body: JSON.stringify({ status }),
//     });

//     await loadCompanies();
//     setNotice(`Company application ${status} successfully.`);
//   } catch (err) {
//     setError(err.message || "Could not review company application.");
//   }
// };
// function QuestionTable({ questions, onEdit, onDelete, onToggle }) {
//   if (!questions.length) return <div className="sf-admin-empty"><span>â˜·</span><b>No questions found</b><p>Create a question to start building your question bank.</p></div>;
//   return <div className="sf-admin-table-wrap"><table className="sf-admin-table"><thead><tr><th>QUESTION</th><th>SKILL / TOPIC</th><th>TYPE</th><th>LEVEL</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>{questions.map(q => <tr key={q._id}><td><b>{q.question}</b><small>{q.code ? "Includes code snippet" : `${q.points || 1} point(s)`}</small></td><td><span>{q.skill}</span><small>{q.topic}</small></td><td><span className="sf-admin-type">{q.type}</span></td><td>{q.difficulty}</td><td><span className={`sf-admin-status ${q.status === "published" ? "published" : "draft"}`}>{q.status || "published"}</span></td><td><div className="sf-admin-actions"><button title="Edit" onClick={() => onEdit(q)}>Edit</button><button title="Publish/draft" onClick={() => onToggle(q)}>{q.status === "published" ? "Unpublish" : "Publish"}</button><button className="danger" title="Delete" onClick={() => onDelete(q._id)}>Delete</button></div></td></tr>)}</tbody></table></div>;
// }
// export default AdminPanel;



import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminPanel.css";

import API_BASE from "../../config/api.js";
const API = `${API_BASE}/api/admin`;

const EMPTY = {
  skill: "JavaScript",
  topic: "Basics",
  type: "CONCEPT",
  question: "",
  code: "",
  options: ["", "", "", ""],
  correctAnswer: 0,
  difficulty: "MEDIUM",
  points: 1,
  status: "draft",
};

const TYPES = [
  "CONCEPT",
  "OUTPUT",
  "DEBUG",
  "CODING",
  "EXPLANATION",
  "MODIFICATION",
  "VARIANT",
];

const MCQ = ["CONCEPT", "OUTPUT", "DEBUG"];

function AdminPanel() {
  const navigate = useNavigate();
  const token = localStorage.getItem("skillforgeToken");

  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("skillforgeUser") || "{}");
    } catch {
      return {};
    }
  }, []);

  const [tab, setTab] = useState("overview");
  const [stats, setStats] = useState({
    questions: 0,
    users: 0,
    skills: 0,
    publishedQuestions: 0,
  });

  const [questions, setQuestions] = useState([]);
  const [companies, setCompanies] = useState([]);

  const [search, setSearch] = useState("");
  const [filterSkill, setFilterSkill] = useState("");

  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);

  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  // API REQUEST
  const request = useCallback(
    async (path, options = {}) => {
      const response = await fetch(`${API}${path}`, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          ...(options.headers || {}),
        },
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || `Request failed (${response.status})`
        );
      }

      return data;
    },
    [token]
  );

  // LOAD DASHBOARD STATS
  const loadStats = useCallback(async () => {
    const data = await request("/dashboard");
    setStats(data.stats);
  }, [request]);

  // LOAD QUESTIONS
  const loadQuestions = useCallback(async () => {
    const params = new URLSearchParams();

    if (search.trim()) {
      params.set("search", search.trim());
    }

    if (filterSkill) {
      params.set("skill", filterSkill);
    }

    const data = await request(`/questions?${params.toString()}`);
    setQuestions(data.questions || []);
  }, [request, search, filterSkill]);

  // LOAD COMPANY APPLICATIONS
  const loadCompanies = useCallback(async () => {
    const data = await request("/companies");
    setCompanies(data.companies || []);
  }, [request]);

  // APPROVE / REJECT COMPANY
  const handleCompanyReview = async (companyId, status) => {
    try {
      setError("");
      setNotice("");

      await request(`/companies/${companyId}/review`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });

      await loadCompanies();

      setNotice(`Company application ${status} successfully.`);
    } catch (err) {
      setError(
        err.message || "Could not review company application."
      );
    }
  };

  // INITIAL LOAD
  useEffect(() => {
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    if (user.role !== "admin") return;

    Promise.all([loadStats(), loadQuestions()]).catch((e) =>
      setError(e.message)
    );
  }, [token, user.role, navigate, loadStats, loadQuestions]);

  // FORM HELPERS
  const updateForm = (key, value) => {
    setForm((old) => ({ ...old, [key]: value }));
  };

  const resetForm = () => {
    setForm(EMPTY);
    setEditingId(null);
  };

  const startEdit = (q) => {
    setForm({
      ...EMPTY,
      ...q,
      options: Array.isArray(q.options)
        ? [...q.options, "", "", "", ""].slice(0, 4)
        : EMPTY.options,
    });

    setEditingId(q._id);
    setTab("questions");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // SAVE QUESTION
  const saveQuestion = async (e) => {
    e.preventDefault();

    setBusy(true);
    setError("");
    setNotice("");

    try {
      const payload = {
        ...form,
        options: MCQ.includes(form.type)
          ? form.options.map((v) => v.trim()).filter(Boolean)
          : [],
        correctAnswer: Number(form.correctAnswer),
        points: Number(form.points),
      };

      const data = await request(
        editingId ? `/questions/${editingId}` : "/questions",
        {
          method: editingId ? "PUT" : "POST",
          body: JSON.stringify(payload),
        }
      );

      setNotice(data.message || "Question saved successfully.");

      resetForm();

      await Promise.all([loadQuestions(), loadStats()]);
    } catch (e2) {
      setError(e2.message);
    } finally {
      setBusy(false);
    }
  };

  // DELETE QUESTION
  const deleteQuestion = async (id) => {
    if (!window.confirm("Delete this question permanently?")) {
      return;
    }

    try {
      await request(`/questions/${id}`, {
        method: "DELETE",
      });

      setNotice("Question deleted.");

      await Promise.all([loadQuestions(), loadStats()]);
    } catch (e) {
      setError(e.message);
    }
  };

  // PUBLISH / UNPUBLISH
  const togglePublish = async (q) => {
    const status =
      q.status === "published" ? "draft" : "published";

    try {
      await request(`/questions/${q._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });

      setNotice(`Question moved to ${status}.`);

      await Promise.all([loadQuestions(), loadStats()]);
    } catch (e) {
      setError(e.message);
    }
  };

  if (!token) return null;

  if (user.role !== "admin") {
    return (
      <main className="admin-denied">
        <h1>Admin access required</h1>
        <p>
          This account is not assigned the administrator role.
        </p>
        <button onClick={() => navigate("/dashboard")}>
          Back to dashboard
        </button>
      </main>
    );
  }

  return (
    <div className="sf-admin-shell">
      <aside className="sf-admin-sidebar">
        <div className="sf-admin-brand">
          <span className="sf-admin-logo">S</span>
          <span>
            <b>SkillForge</b>
            <small>ADMIN CONSOLE</small>
          </span>
        </div>

        <div className="sf-admin-label">WORKSPACE</div>

        <button
          className={tab === "overview" ? "active" : ""}
          onClick={() => setTab("overview")}
        >
          â–¦ <span>Overview</span>
        </button>

        <button
          className={tab === "questions" ? "active" : ""}
          onClick={() => setTab("questions")}
        >
          â˜· <span>Question bank</span>
        </button>

        <button
          className={tab === "companies" ? "active" : ""}
          onClick={() => {
            setTab("companies");
            setError("");
            loadCompanies().catch((err) =>
              setError(err.message)
            );
          }}
        >
          <span>Company Applications</span>
        </button>

        <div className="sf-admin-sidebar-bottom">
          <div className="sf-admin-avatar">
            {(user.name || "A").slice(0, 1).toUpperCase()}
          </div>

          <div>
            <b>{user.name || "Administrator"}</b>
            <small>Administrator</small>
          </div>

          <button
            title="Logout"
            onClick={() => {
              localStorage.removeItem("skillforgeToken");
              localStorage.removeItem("skillforgeUser");
              navigate("/login");
            }}
          >
            â‡¥
          </button>
        </div>
      </aside>

      <main className="sf-admin-main">
        <header className="sf-admin-topbar">
          <div>
            <span className="sf-admin-breadcrumb">
              Workspace /
            </span>{" "}
            <b>
              {tab === "overview"
                ? "Overview"
                : tab === "companies"
                ? "Company Applications"
                : "Question bank"}
            </b>
          </div>

          <div className="sf-admin-top-actions">
            <span className="sf-admin-live-dot" />
            System workspace

            <button onClick={() => navigate("/")}>
              View website â†’
            </button>
          </div>
        </header>

        <section className="sf-admin-content">
          <div className="sf-admin-heading">
            <div>
              <span className="sf-admin-eyebrow">
                SKILLFORGE MANAGEMENT
              </span>

              <h1>
                {tab === "overview"
                  ? "Admin overview"
                  : tab === "companies"
                  ? "Company Applications"
                  : "Question bank"}
              </h1>

              <p>
                {tab === "overview"
                  ? "Manage skill assessments and keep your question library healthy."
                  : tab === "companies"
                  ? "Review and manage company registration applications."
                  : "Create, review, publish and maintain assessment questions."}
              </p>
            </div>

            <button
              className="sf-admin-primary"
              onClick={() => {
                resetForm();
                setTab("questions");
              }}
            >
              + Add question
            </button>
          </div>

          {error && (
            <div className="sf-admin-alert error">
              {error}
              <button onClick={() => setError("")}>Ã—</button>
            </div>
          )}

          {notice && (
            <div className="sf-admin-alert success">
              {notice}
              <button onClick={() => setNotice("")}>Ã—</button>
            </div>
          )}

          {/* OVERVIEW */}
          {tab === "overview" && (
            <>
              <div className="sf-admin-stats">
                <article>
                  <span className="sf-stat-icon purple">â˜·</span>
                  <small>Total questions</small>
                  <strong>{stats.questions}</strong>
                  <em>In the question bank</em>
                </article>

                <article>
                  <span className="sf-stat-icon green">âœ“</span>
                  <small>Published questions</small>
                  <strong>{stats.publishedQuestions}</strong>
                  <em>
                    Available for use if assessment API filters
                    published status
                  </em>
                </article>

                <article>
                  <span className="sf-stat-icon blue">â™§</span>
                  <small>Registered users</small>
                  <strong>{stats.users}</strong>
                  <em>Across SkillForge</em>
                </article>

                <article>
                  <span className="sf-stat-icon orange">â—‡</span>
                  <small>Skills represented</small>
                  <strong>{stats.skills}</strong>
                  <em>Distinct selected skills</em>
                </article>
              </div>

              <section className="sf-admin-panel">
                <div className="sf-admin-panel-heading">
                  <div>
                    <h2>Recently updated questions</h2>
                    <p>
                      Latest items from your question library
                    </p>
                  </div>

                  <button
                    className="sf-admin-text-button"
                    onClick={() => setTab("questions")}
                  >
                    View question bank â†’
                  </button>
                </div>

                <QuestionTable
                  questions={questions.slice(0, 5)}
                  onEdit={startEdit}
                  onDelete={deleteQuestion}
                  onToggle={togglePublish}
                />
              </section>

              <div className="sf-admin-tip">
                <b>Before publishing</b>
                <p>
                  Check the skill, topic, question type, answer
                  index and difficulty. For MCQs, the correct
                  answer index starts at 0 (first option), 1
                  (second option), and so on.
                </p>
              </div>
            </>
          )}

          {/* QUESTION BANK */}
          {tab === "questions" && (
            <>
              <form
                className="sf-admin-form"
                onSubmit={saveQuestion}
              >
                <div className="sf-admin-panel-heading">
                  <div>
                    <h2>
                      {editingId
                        ? "Edit question"
                        : "Create a question"}
                    </h2>
                    <p>
                      Question content is stored in MongoDB
                      through the protected admin API.
                    </p>
                  </div>

                  {editingId && (
                    <button
                      type="button"
                      className="sf-admin-secondary"
                      onClick={resetForm}
                    >
                      Cancel edit
                    </button>
                  )}
                </div>

                <div className="sf-admin-form-grid">
                  <label>
                    Skill
                    <select
                      value={form.skill}
                      onChange={(e) =>
                        updateForm("skill", e.target.value)
                      }
                    >
                      {[
                        "JavaScript",
                        "React",
                        "HTML",
                        "CSS",
                        "Node.js",
                        "Express.js",
                        "MongoDB",
                        "SQL",
                        "C++",
                        "Java",
                        "Python",
                        "Data Structures & Algorithms",
                        "Git & GitHub",
                        "TypeScript",
                      ].map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Topic
                    <input
                      required
                      value={form.topic}
                      onChange={(e) =>
                        updateForm("topic", e.target.value)
                      }
                      placeholder="e.g. Variables and scope"
                    />
                  </label>

                  <label>
                    Question type
                    <select
                      value={form.type}
                      onChange={(e) =>
                        updateForm("type", e.target.value)
                      }
                    >
                      {TYPES.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Difficulty
                    <select
                      value={form.difficulty}
                      onChange={(e) =>
                        updateForm("difficulty", e.target.value)
                      }
                    >
                      {["EASY", "MEDIUM", "HARD"].map((d) => (
                        <option key={d}>{d}</option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Points
                    <input
                      type="number"
                      min="1"
                      value={form.points}
                      onChange={(e) =>
                        updateForm("points", e.target.value)
                      }
                    />
                  </label>

                  <label>
                    Visibility
                    <select
                      value={form.status}
                      onChange={(e) =>
                        updateForm("status", e.target.value)
                      }
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                    </select>
                  </label>
                </div>

                <label className="sf-admin-wide-label">
                  Question prompt
                  <textarea
                    required
                    rows="4"
                    value={form.question}
                    onChange={(e) =>
                      updateForm("question", e.target.value)
                    }
                    placeholder="Write a clear question or task statement..."
                  />
                </label>

                <label className="sf-admin-wide-label">
                  Code snippet <span>(optional)</span>
                  <textarea
                    rows="3"
                    className="sf-admin-code"
                    value={form.code}
                    onChange={(e) =>
                      updateForm("code", e.target.value)
                    }
                    placeholder="Paste code for output/debug questions, if needed"
                  />
                </label>

                {MCQ.includes(form.type) && (
                  <div className="sf-admin-options">
                    <div className="sf-admin-options-title">
                      <b>Answer options</b>
                      <small>
                        Correct answer is selected by index below.
                      </small>
                    </div>

                    {form.options.map((option, i) => (
                      <label key={i}>
                        Option {i + 1}
                        <input
                          value={option}
                          onChange={(e) =>
                            updateForm(
                              "options",
                              form.options.map((v, j) =>
                                i === j ? e.target.value : v
                              )
                            )
                          }
                          placeholder={`Enter option ${i + 1}`}
                          required={i < 2}
                        />
                      </label>
                    ))}

                    <label>
                      Correct option
                      <select
                        value={form.correctAnswer}
                        onChange={(e) =>
                          updateForm(
                            "correctAnswer",
                            Number(e.target.value)
                          )
                        }
                      >
                        {form.options.map((o, i) => (
                          <option
                            key={i}
                            value={i}
                            disabled={!o.trim()}
                          >
                            {`Option ${i + 1}${
                              o.trim()
                                ? ` â€” ${o.slice(0, 45)}`
                                : " (empty)"
                            }`}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                )}

                {!MCQ.includes(form.type) && (
                  <div className="sf-admin-tip compact">
                    This question type does not use MCQ options.
                    Add the evaluation rubric/expected answer to
                    the question workflow before using it in
                    auto-scored assessments.
                  </div>
                )}

                <div className="sf-admin-form-footer">
                  <span>
                    Fields marked by required prompts must be
                    filled.
                  </span>

                  <button
                    className="sf-admin-primary"
                    disabled={busy}
                  >
                    {busy
                      ? "Saving..."
                      : editingId
                      ? "Save changes"
                      : "Save question"}
                  </button>
                </div>
              </form>

              <section className="sf-admin-panel">
                <div className="sf-admin-panel-heading">
                  <div>
                    <h2>All questions</h2>
                    <p>
                      {questions.length} question(s) loaded
                    </p>
                  </div>
                </div>

                <div className="sf-admin-filters">
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search question or topic..."
                  />

                  <select
                    value={filterSkill}
                    onChange={(e) =>
                      setFilterSkill(e.target.value)
                    }
                  >
                    <option value="">All skills</option>
                    {[
                      ...new Set(questions.map((q) => q.skill)),
                    ]
                      .sort()
                      .map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                  </select>

                  <button
                    className="sf-admin-secondary"
                    onClick={() => {
                      setSearch("");
                      setFilterSkill("");
                    }}
                  >
                    Clear filters
                  </button>

                  <button
                    className="sf-admin-secondary"
                    onClick={() =>
                      loadQuestions().catch((e) =>
                        setError(e.message)
                      )
                    }
                  >
                    Refresh
                  </button>
                </div>

                <QuestionTable
                  questions={questions}
                  onEdit={startEdit}
                  onDelete={deleteQuestion}
                  onToggle={togglePublish}
                />
              </section>
            </>
          )}

          {/* COMPANY APPLICATIONS */}
          {tab === "companies" && (
            <section className="sf-admin-panel">
              <div className="sf-admin-panel-heading">
                <div>
                  <h2>Company Applications</h2>
                  <p>
                    Review and approve company registration
                    requests.
                  </p>
                </div>

                <button
                  className="sf-admin-secondary"
                  onClick={() =>
                    loadCompanies().catch((e) =>
                      setError(e.message)
                    )
                  }
                >
                  Refresh
                </button>
              </div>

              {companies.length === 0 ? (
                <div className="sf-admin-empty">
                  <b>No company applications found</b>
                  <p>
                    Company registration requests will appear
                    here.
                  </p>
                </div>
              ) : (
                <div className="sf-admin-table-wrap">
                  <table className="sf-admin-table">
                    <thead>
                      <tr>
                        <th>COMPANY</th>
                        <th>APPLICANT</th>
                        <th>INDUSTRY</th>
                        <th>STATUS</th>
                        <th>ACTIONS</th>
                      </tr>
                    </thead>

                    <tbody>
                      {companies.map((company) => (
                        <tr key={company._id}>
                          <td>
                            <b>{company.companyName}</b>
                            <small>{company.officialEmail}</small>
                          </td>

                          <td>
                            {company.userId?.name || "N/A"}
                            <small>
                              {company.userId?.email || ""}
                            </small>
                          </td>

                          <td>{company.industry}</td>

                          <td>
                            <span
                              className={`sf-admin-status ${
                                company.verificationStatus ===
                                "approved"
                                  ? "published"
                                  : "draft"
                              }`}
                            >
                              {company.verificationStatus}
                            </span>
                          </td>

                          <td>
                            {company.verificationStatus ===
                            "pending" ? (
                              <div className="sf-admin-actions">
                                <button
                                  disabled={busy}
                                  onClick={() =>
                                    handleCompanyReview(
                                      company._id,
                                      "approved"
                                    )
                                  }
                                >
                                  Approve
                                </button>

                                <button
                                  className="danger"
                                  disabled={busy}
                                  onClick={() =>
                                    handleCompanyReview(
                                      company._id,
                                      "rejected"
                                    )
                                  }
                                >
                                  Reject
                                </button>
                              </div>
                            ) : (
                              "Reviewed"
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}
        </section>
      </main>
    </div>
  );
}

// QUESTION TABLE
function QuestionTable({
  questions,
  onEdit,
  onDelete,
  onToggle,
}) {
  if (!questions.length) {
    return (
      <div className="sf-admin-empty">
        <span>â˜·</span>
        <b>No questions found</b>
        <p>
          Create a question to start building your question bank.
        </p>
      </div>
    );
  }

  return (
    <div className="sf-admin-table-wrap">
      <table className="sf-admin-table">
        <thead>
          <tr>
            <th>QUESTION</th>
            <th>SKILL / TOPIC</th>
            <th>TYPE</th>
            <th>LEVEL</th>
            <th>STATUS</th>
            <th>ACTIONS</th>
          </tr>
        </thead>

        <tbody>
          {questions.map((q) => (
            <tr key={q._id}>
              <td>
                <b>{q.question}</b>
                <small>
                  {q.code
                    ? "Includes code snippet"
                    : `${q.points || 1} point(s)`}
                </small>
              </td>

              <td>
                <span>{q.skill}</span>
                <small>{q.topic}</small>
              </td>

              <td>
                <span className="sf-admin-type">{q.type}</span>
              </td>

              <td>{q.difficulty}</td>

              <td>
                <span
                  className={`sf-admin-status ${
                    q.status === "published"
                      ? "published"
                      : "draft"
                  }`}
                >
                  {q.status || "published"}
                </span>
              </td>

              <td>
                <div className="sf-admin-actions">
                  <button
                    title="Edit"
                    onClick={() => onEdit(q)}
                  >
                    Edit
                  </button>

                  <button
                    title="Publish/draft"
                    onClick={() => onToggle(q)}
                  >
                    {q.status === "published"
                      ? "Unpublish"
                      : "Publish"}
                  </button>

                  <button
                    className="danger"
                    title="Delete"
                    onClick={() => onDelete(q._id)}
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default AdminPanel;


