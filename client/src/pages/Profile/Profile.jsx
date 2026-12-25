
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./Profile.css";
import API_BASE from "../../config/api.js";

const API_URL = `${API_BASE}/api/v1/user/profile`;

const Profile = () => {
  const navigate = useNavigate();

  const [user, setUser] = useState({
    name: "",
    email: "",
    bio: "",
    skills: [],
    learningGoal: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem("skillforgeToken");

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(API_URL, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setUser({
          name: response.data.user.name || "",
          email: response.data.user.email || "",
          bio: response.data.user.bio || "",
          skills: response.data.user.skills || [],
          learningGoal: response.data.user.learningGoal || "",
        });
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Profile load nahi ho paya. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [token, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setUser((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await axios.put(
        API_URL,
        {
          name: user.name.trim(),
          bio: user.bio,
          learningGoal: user.learningGoal,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const updatedUser = response.data.user;
      setUser((previous) => ({
        ...previous,
        ...updatedUser,
      }));

      // Keep the cached user details in sync.
      const savedUser = JSON.parse(
        localStorage.getItem("skillforgeUser") || "{}"
      );

      localStorage.setItem(
        "skillforgeUser",
        JSON.stringify({
          ...savedUser,
          name: updatedUser.name,
          email: updatedUser.email,
          bio: updatedUser.bio,
          skills: updatedUser.skills,
          learningGoal: updatedUser.learningGoal,
        })
      );

      setEditing(false);
      setSuccess("Profile updated successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Profile save nahi hua. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="profile-status">Loading your profile...</div>;
  }

  if (error && !user.email) {
    return (
      <div className="profile-status">
        <p>{error}</p>
        <button onClick={() => navigate("/dashboard")}>
          Back to Dashboard
        </button>
      </div>
    );
  }

  const initial = user.name?.trim()?.charAt(0)?.toUpperCase() || "U";

  return (
    <main className="profile-page">
      <div className="profile-topbar">
        <button
          className="profile-back"
          onClick={() => navigate("/dashboard")}
        >
          â† Dashboard
        </button>
        <span className="profile-brand">SkillForge</span>
      </div>

      <section className="profile-heading">
        <div className="profile-avatar">{initial}</div>

        <div className="profile-heading-text">
          <p className="profile-eyebrow">YOUR ACCOUNT</p>
          <h1>My Profile</h1>
          <p>Manage your personal details and learning goals.</p>
        </div>

        {!editing && (
          <button
            className="profile-primary-btn"
            onClick={() => {
              setSuccess("");
              setError("");
              setEditing(true);
            }}
          >
            Edit Profile
          </button>
        )}
      </section>

      {error && <div className="profile-message error">{error}</div>}
      {success && <div className="profile-message success">{success}</div>}

      <form onSubmit={handleSave}>
        <section className="profile-card">
          <div className="profile-section-heading">
            <div>
              <h2>Personal Information</h2>
              <p>Your basic account details.</p>
            </div>
            <span className="profile-section-icon">ðŸ‘¤</span>
          </div>

          <div className="profile-grid">
            <label>
              Full Name
              <input
                name="name"
                value={user.name}
                onChange={handleChange}
                disabled={!editing || saving}
                required
                maxLength={80}
                placeholder="Enter your full name"
              />
            </label>

            <label>
              Email Address
              <input
                type="email"
                value={user.email}
                disabled
                readOnly
              />
              <small>Email is managed by your account.</small>
            </label>

            <label className="profile-full">
              About Me
              <textarea
                name="bio"
                value={user.bio}
                onChange={handleChange}
                disabled={!editing || saving}
                maxLength={500}
                rows={4}
                placeholder="Tell us about yourself..."
              />
            </label>
          </div>
        </section>

        <section className="profile-card">
          <div className="profile-section-heading">
            <div>
              <h2>Learning Journey</h2>
              <p>Your skills and learning goals.</p>
            </div>
            <span className="profile-section-icon">ðŸŽ¯</span>
          </div>

          <div className="profile-grid">
            <label className="profile-full">
              Learning Goal
              <textarea
                name="learningGoal"
                value={user.learningGoal}
                onChange={handleChange}
                disabled={!editing || saving}
                maxLength={300}
                rows={3}
                placeholder="What do you want to achieve?"
              />
            </label>
          </div>

          <div className="profile-skills">
            <h3>My Skills</h3>
            <div className="profile-skill-list">
              {user.skills.length > 0 ? (
                user.skills.map((skill, index) => (
                  <span key={`${skill}-${index}`} className="profile-skill">
                    {skill}
                  </span>
                ))
              ) : (
                <p>
                  No skills added yet. Your selected skills will appear here
                  when available in your account.
                </p>
              )}
            </div>
          </div>
        </section>

        {editing && (
          <div className="profile-actions">
            <button
              type="button"
              className="profile-cancel-btn"
              disabled={saving}
              onClick={() => {
                setEditing(false);
                setError("");
                setSuccess("");
                window.location.reload();
              }}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="profile-primary-btn"
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        )}
      </form>
    </main>
  );
};

export default Profile;

