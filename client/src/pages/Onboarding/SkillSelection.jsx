import React, { useState,useEffect} from "react";
import { useNavigate } from "react-router-dom";
import "./SkillSelection.css";
import API_BASE from "../../config/api.js";

function SkillSelection() {
  const navigate = useNavigate();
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
          data.message || "Unable to verify your journey."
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
      console.error("Active Journey Check:", error);
      setError(
        "Unable to verify your current journey. Please refresh and try again."
      );
    } finally {
      setCheckingJourney(false);
    }
  };

  checkActiveJourney();
}, [navigate]);
  const [selectedSkill, setSelectedSkill] = useState("");
  const [selectedTopics, setSelectedTopics] = useState([]);
  const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
  const skills = [
  {
    id: "javascript",
    name: "JavaScript",
    short: "JS",
    level: "Web Development",
    color: "yellow",
    topics: [
      "Variables & Data Types",
      "Operators",
      "Conditionals",
      "Loops",
      "Functions",
      "Scope & Closures",
      "Arrays",
      "Objects",
      "DOM Manipulation",
      "ES6+",
      "Destructuring",
      "Promises",
      "Async/Await",
      "Error Handling",
      "APIs",
      "Event Loop",
      "Problem Solving",
    ],
  },

  {
    id: "react",
    name: "React",
    short: "RE",
    level: "Frontend Development",
    color: "cyan",
    topics: [
      "Components",
      "JSX",
      "Props",
      "State",
      "Events",
      "Conditional Rendering",
      "Lists & Keys",
      "Forms",
      "useState",
      "useEffect",
      "useRef",
      "useMemo",
      "useCallback",
      "Custom Hooks",
      "React Router",
      "API Integration",
      "Context API",
      "State Management",
      "Performance Optimization",
    ],
  },

  {
    id: "html",
    name: "HTML",
    short: "HT",
    level: "Web Fundamentals",
    color: "orange",
    topics: [
      "HTML Basics",
      "Semantic HTML",
      "Headings & Paragraphs",
      "Links & Images",
      "Lists",
      "Tables",
      "Forms",
      "Input Types",
      "Audio & Video",
      "HTML5",
      "Accessibility",
      "SEO Basics",
    ],
  },

  {
    id: "css",
    name: "CSS",
    short: "CS",
    level: "Web Fundamentals",
    color: "blue",
    topics: [
      "CSS Basics",
      "Selectors",
      "Box Model",
      "Colors & Backgrounds",
      "Typography",
      "Display",
      "Positioning",
      "Flexbox",
      "Grid",
      "Responsive Design",
      "Media Queries",
      "Transitions",
      "Animations",
      "Pseudo Classes",
      "CSS Variables",
    ],
  },

  {
    id: "node",
    name: "Node.js",
    short: "ND",
    level: "Backend Development",
    color: "green",
    topics: [
      "Node Fundamentals",
      "Modules",
      "NPM",
      "File System",
      "Events",
      "Asynchronous Programming",
      "Express.js",
      "Routing",
      "REST APIs",
      "Middleware",
      "Authentication",
      "Authorization",
      "Error Handling",
      "Environment Variables",
      "API Security",
    ],
  },

  {
    id: "express",
    name: "Express.js",
    short: "EX",
    level: "Backend Development",
    color: "green",
    topics: [
      "Express Basics",
      "Routing",
      "Route Parameters",
      "Query Parameters",
      "Middleware",
      "Custom Middleware",
      "REST APIs",
      "Controllers",
      "Error Handling",
      "Authentication",
      "Authorization",
      "API Validation",
      "CORS",
    ],
  },

  {
    id: "mongodb",
    name: "MongoDB",
    short: "DB",
    level: "Database",
    color: "purple",
    topics: [
      "MongoDB Basics",
      "Databases & Collections",
      "Documents",
      "CRUD Operations",
      "Queries",
      "Operators",
      "Schema Design",
      "Mongoose",
      "Models",
      "Validation",
      "Relationships",
      "Aggregation",
      "Indexes",
      "Transactions",
    ],
  },

  {
    id: "sql",
    name: "SQL",
    short: "SQL",
    level: "Database",
    color: "cyan",
    topics: [
      "SQL Basics",
      "SELECT",
      "WHERE",
      "ORDER BY",
      "GROUP BY",
      "Aggregate Functions",
      "Joins",
      "Subqueries",
      "Constraints",
      "Primary & Foreign Keys",
      "Normalization",
      "Indexes",
      "Transactions",
    ],
  },

  {
    id: "cpp",
    name: "C++",
    short: "C+",
    level: "Programming & DSA",
    color: "blue",
    topics: [
      "C++ Basics",
      "Variables & Data Types",
      "Operators",
      "Conditionals",
      "Loops",
      "Functions",
      "Arrays",
      "Strings",
      "Pointers",
      "References",
      "OOP",
      "STL",
      "Vectors",
      "Stacks & Queues",
      "Problem Solving",
    ],
  },

  {
    id: "java",
    name: "Java",
    short: "JV",
    level: "Programming",
    color: "orange",
    topics: [
      "Java Basics",
      "Variables & Data Types",
      "Operators",
      "Conditionals",
      "Loops",
      "Methods",
      "Arrays",
      "Strings",
      "OOP",
      "Inheritance",
      "Polymorphism",
      "Collections",
      "Exception Handling",
      "Generics",
      "Streams",
      "Multithreading",
      "Problem Solving",
    ],
  },

  {
    id: "python",
    name: "Python",
    short: "PY",
    level: "Programming",
    color: "purple",
    topics: [
      "Python Basics",
      "Variables & Data Types",
      "Operators",
      "Conditionals",
      "Loops",
      "Functions",
      "Lists",
      "Tuples",
      "Sets",
      "Dictionaries",
      "OOP",
      "Modules",
      "File Handling",
      "Exceptions",
      "List Comprehension",
      "Problem Solving",
    ],
  },

  {
    id: "dsa",
    name: "Data Structures & Algorithms",
    short: "DS",
    level: "Problem Solving",
    color: "red",
    topics: [
      "Time & Space Complexity",
      "Arrays",
      "Strings",
      "Linked Lists",
      "Stacks",
      "Queues",
      "Hashing",
      "Recursion",
      "Searching",
      "Sorting",
      "Trees",
      "Binary Search Trees",
      "Heaps",
      "Graphs",
      "Greedy Algorithms",
      "Dynamic Programming",
      "Backtracking",
    ],
  },

  {
    id: "git",
    name: "Git & GitHub",
    short: "GH",
    level: "Development Tools",
    color: "orange",
    topics: [
      "Git Basics",
      "Repository",
      "git init",
      "git clone",
      "git add",
      "git commit",
      "git push",
      "git pull",
      "Branches",
      "Merge",
      "Merge Conflicts",
      "GitHub",
      "Pull Requests",
      "Collaboration",
    ],
  },

  {
    id: "typescript",
    name: "TypeScript",
    short: "TS",
    level: "Programming",
    color: "blue",
    topics: [
      "TypeScript Basics",
      "Types",
      "Interfaces",
      "Type Aliases",
      "Enums",
      "Functions",
      "Generics",
      "Classes",
      "Union & Intersection Types",
      "Type Narrowing",
      "Modules",
      "TypeScript with React",
    ],
  },
];

  const activeSkill = skills.find(
    (skill) => skill.id === selectedSkill
  );

  const handleSkillSelect = (skill) => {
    setSelectedSkill(skill.id);
    setSelectedTopics([]);
  };

  const toggleTopic = (topic) => {
    setSelectedTopics((prev) =>
      prev.includes(topic)
        ? prev.filter((item) => item !== topic)
        : [...prev, topic]
    );
  };

const handleContinue = async () => {
  if (!selectedSkill) return;

  setLoading(true);
  setError("");

  try {
    const token = localStorage.getItem("skillforgeToken");

    if (!token) {
      setError("Please login first.");
      setLoading(false);
      return;
    }

    const response = await fetch(`${API_BASE}/api/skills`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        skill: selectedSkill,
        topics: selectedTopics,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to save skill.");
    }

    navigate("/InitialAssesment");
  } catch (error) {
    console.error("Skill Save Error:", error);
    setError(error.message || "Something went wrong.");
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="skill-page">

      {/* Background */}
      <div className="skill-bg-grid"></div>
      <div className="skill-glow skill-glow-one"></div>
      <div className="skill-glow skill-glow-two"></div>

      {/* Header */}
      <header className="skill-header">

        <div
          className="skill-brand"
          onClick={() => navigate("/")}
        >
          <span className="skill-brand-icon">âš¡</span>
          <span>SkillForge</span>
        </div>

        <div className="skill-progress-wrapper">

          <div className="skill-progress-info">
            <span>JOURNEY SETUP</span>
            <span>02 / 03</span>
          </div>

          <div className="skill-progress-track">
            <div className="skill-progress-fill"></div>
          </div>

        </div>

        <button
          className="skill-exit"
          onClick={() => navigate("/")}
        >
          Exit
        </button>

      </header>

      {/* Main */}
      <main className="skill-main">

        {/* Intro */}
        <section className="skill-intro">

          <div className="skill-step-tag">
            <span></span>
            STEP 02
          </div>

          <h1>
            Choose your
            <span> battlefield.</span>
          </h1>

          <p>
            Select the skill you want to prove. SkillForge will
            assess your current ability before creating your
            personalized journey.
          </p>

          <div className="skill-info-box">

            <div className="skill-info-icon">
              â—‡
            </div>

            <div>
              <strong>Don't know your level?</strong>
              <span>
                That's exactly why the initial assessment exists.
                You don't need to choose your difficulty.
              </span>
            </div>

          </div>

        </section>

        {/* Selection Area */}
        <section className="skill-selection-area">

          <div className="skill-selection-card">

            {/* Skill list */}
            <div className="skill-list-section">

              <div className="skill-section-heading">
                <div>
                  <span>AVAILABLE SKILLS</span>
                  <h2>What do you want to master?</h2>
                </div>

                <span className="skill-count">
                  {skills.length} skills
                </span>
              </div>

              <div className="skill-grid">

                {skills.map((skill) => (

                  <button
                    type="button"
                    key={skill.id}
                    className={`skill-option ${
                      selectedSkill === skill.id
                        ? "selected"
                        : ""
                    }`}
                    onClick={() => handleSkillSelect(skill)}
                  >

                    <div
                      className={`skill-symbol ${skill.color}`}
                    >
                      {skill.short}
                    </div>

                    <div className="skill-option-content">
                      <strong>{skill.name}</strong>
                      <span>{skill.level}</span>
                    </div>

                    <div className="skill-option-check">
                      {selectedSkill === skill.id ? "âœ“" : "ï¼‹"}
                    </div>

                  </button>

                ))}

              </div>

            </div>

            {/* Selected skill */}
            <div className="selected-skill-section">

              {!activeSkill ? (

                <div className="empty-skill-state">

                  <div className="empty-skill-orbit">
                    <div>â—‡</div>
                  </div>

                  <h3>Select a skill</h3>

                  <p>
                    Choose one from the list to see the
                    areas SkillForge can evaluate.
                  </p>

                </div>

              ) : (

                <div className="active-skill-content">

                  <div className="active-skill-header">

                    <div>
                      <span className="active-label">
                        SELECTED SKILL
                      </span>

                      <h2>{activeSkill.name}</h2>

                      <p>{activeSkill.level}</p>
                    </div>

                    <div
                      className={`active-symbol ${activeSkill.color}`}
                    >
                      {activeSkill.short}
                    </div>

                  </div>

                  <div className="topic-heading">

                    <div>
                      <span>ASSESSMENT AREAS</span>
                      <h3>
                        What may be tested
                      </h3>
                    </div>

                    <span>
                      {selectedTopics.length}/
                      {activeSkill.topics.length}
                    </span>

                  </div>

                  <div className="topic-list">

                    {activeSkill.topics.map((topic) => (

                      <button
                        type="button"
                        key={topic}
                        className={`topic-chip ${
                          selectedTopics.includes(topic)
                            ? "active"
                            : ""
                        }`}
                        onClick={() => toggleTopic(topic)}
                      >
                        <span>
                          {selectedTopics.includes(topic)
                            ? "âœ“"
                            : "â—‹"}
                        </span>

                        {topic}
                      </button>

                    ))}

                  </div>

                  <p className="topic-note">
                    You can select areas you want to focus on.
                    SkillForge may still test additional areas
                    to accurately measure your skill.
                  </p>

                </div>

              )}

            </div>

          </div>

          {/* Footer */}
          <div className="skill-footer">
      
            <div className="skill-footer-note">
              <span>â—Ž</span>
              Your selection can be refined later.
            </div>
             {error && (
  <p  style={{
      color: "#ff6b6b",
      fontSize: "14px",
      marginBottom: "10px",
    }}className="skill-error">
    {error}
  </p>
)}
          <button
  className={`skill-continue ${
    selectedSkill ? "ready" : ""
  }`}
disabled={!selectedSkill || loading || checkingJourney}
  onClick={handleContinue}
>
 {checkingJourney
  ? "Checking journey..."
  : loading
    ? "Saving..."
    : "Continue"}
  <span>{loading ? "..." : "â†’"}</span>
</button>

          </div>

          {/* Bottom steps */}
          <div className="skill-bottom-steps">

            <span className="active">01</span>

            <div className="active-line"></div>

            <span className="active">02</span>

            <div></div>

            <span>03</span>

          </div>

        </section>

      </main>

    </div>
  );
}

export default SkillSelection;
