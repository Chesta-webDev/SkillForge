import React from "react";
import { Link } from "react-router-dom";
import "./HowItWorks.css";

function HowItWorks() {
  return (
    <div className="how-page">

      {/* HERO */}
      <section className="how-hero">
        <div className="how-hero-content">

          <div className="how-badge">
            <span></span>
            HOW SKILLFORGE WORKS
          </div>

          <h1>
            Don't just learn.
            <br />
            <span>Build proof of skill.</span>
          </h1>

          <p>
            SkillForge starts by understanding what you already know,
            builds a personalized learning journey, tracks your real
            performance, and finally validates what you can actually do.
          </p>

          <div className="how-hero-buttons">
            <Link to="/signup" className="how-primary-btn">
              Start Your Journey <span>→</span>
            </Link>

            <Link to="/" className="how-secondary-btn">
              Back to Home
            </Link>
          </div>

        </div>

        {/* Journey Visualization */}
        <div className="journey-visual">

          <div className="journey-line"></div>

          <div className="journey-node active">
            <div className="node-icon">01</div>
            <div className="node-info">
              <strong>Assess</strong>
              <small>Know your level</small>
            </div>
          </div>

          <div className="journey-node">
            <div className="node-icon">02</div>
            <div className="node-info">
              <strong>Adapt</strong>
              <small>Build your path</small>
            </div>
          </div>

          <div className="journey-node">
            <div className="node-icon">03</div>
            <div className="node-info">
              <strong>Practice</strong>
              <small>Improve daily</small>
            </div>
          </div>

          <div className="journey-node">
            <div className="node-icon">04</div>
            <div className="node-info">
              <strong>Track</strong>
              <small>Measure growth</small>
            </div>
          </div>

          <div className="journey-node final-node">
            <div className="node-icon">05</div>
            <div className="node-info">
              <strong>Prove</strong>
              <small>Validate mastery</small>
            </div>
          </div>

        </div>
      </section>


      {/* INTRO */}
      <section className="process-intro">

        <div className="section-label">
          THE PROCESS
        </div>

        <h2>
          Your journey is built around
          <span> evidence.</span>
        </h2>

        <p>
          Instead of simply counting completed lessons, SkillForge
          continuously evaluates your understanding, problem-solving,
          independence and consistency.
        </p>

      </section>


      {/* STEP 01 */}
      <section className="process-section">

        <div className="process-number">
          01
        </div>

        <div className="process-content">

          <div className="process-text">
            <div className="step-tag">ASSESS</div>

            <h2>
              First, we discover
              <span> where you actually stand.</span>
            </h2>

            <p>
              Your journey begins with an initial skill assessment.
              It goes beyond simple MCQs and checks different forms
              of technical understanding.
            </p>

            <ul>
              <li>Concept understanding</li>
              <li>Output prediction</li>
              <li>Debugging ability</li>
              <li>Coding problems</li>
              <li>Code modification</li>
              <li>Explanation-based questions</li>
            </ul>
          </div>

          <div className="process-card assessment-card">

            <div className="card-top">
              <span>INITIAL ASSESSMENT</span>
              <span className="live-dot">● LIVE</span>
            </div>

            <div className="assessment-score">
              <strong>64</strong>
              <span>/ 100</span>
            </div>

            <div className="assessment-bars">

              <div>
                <span>Concepts</span>
                <div className="bar">
                  <i style={{ width: "78%" }}></i>
                </div>
              </div>

              <div>
                <span>Problem Solving</span>
                <div className="bar">
                  <i style={{ width: "61%" }}></i>
                </div>
              </div>

              <div>
                <span>Debugging</span>
                <div className="bar">
                  <i style={{ width: "43%" }}></i>
                </div>
              </div>

            </div>

          </div>

        </div>
      </section>


      {/* STEP 02 */}
      <section className="process-section reverse">

        <div className="process-number">
          02
        </div>

        <div className="process-content">

          <div className="process-text">
            <div className="step-tag">ADAPT</div>

            <h2>
              Your weak areas become
              <span> your learning path.</span>
            </h2>

            <p>
              SkillForge creates a skill profile from your assessment
              and uses it to decide what you should practice next.
            </p>

            <div className="mini-highlight">
              <strong>Skill DNA</strong>
              <span>
                A topic-level picture of your current ability.
              </span>
            </div>
          </div>

          <div className="process-card skill-dna-card">

            <div className="dna-header">
              <span>YOUR SKILL DNA</span>
              <span>UPDATED NOW</span>
            </div>

            <div className="skill-row">
              <div>
                <span>Variables & Data Types</span>
                <small>Strong</small>
              </div>
              <div className="skill-progress">
                <i style={{ width: "86%" }}></i>
              </div>
              <b>86%</b>
            </div>

            <div className="skill-row">
              <div>
                <span>Functions</span>
                <small>Improving</small>
              </div>
              <div className="skill-progress">
                <i style={{ width: "67%" }}></i>
              </div>
              <b>67%</b>
            </div>

            <div className="skill-row">
              <div>
                <span>Arrays</span>
                <small>Developing</small>
              </div>
              <div className="skill-progress">
                <i style={{ width: "48%" }}></i>
              </div>
              <b>48%</b>
            </div>

            <div className="skill-row">
              <div>
                <span>Debugging</span>
                <small>Needs Practice</small>
              </div>
              <div className="skill-progress">
                <i style={{ width: "34%" }}></i>
              </div>
              <b>34%</b>
            </div>

          </div>

        </div>
      </section>


      {/* STEP 03 */}
      <section className="process-section">

        <div className="process-number">
          03
        </div>

        <div className="process-content">

          <div className="process-text">
            <div className="step-tag">PRACTICE</div>

            <h2>
              Every challenge is designed
              <span> around your progress.</span>
            </h2>

            <p>
              Daily challenges adapt according to your performance.
              As your ability improves, the difficulty changes with you.
            </p>

            <div className="challenge-pills">
              <span>Easy</span>
              <span>Medium</span>
              <span className="active-pill">Hard</span>
              <span>Expert</span>
            </div>
          </div>

          <div className="process-card challenge-card">

            <div className="challenge-header">
              <span>DAY 18</span>
              <span>HARD</span>
            </div>

            <h3>
              Find the first non-repeating
              character in a string.
            </h3>

            <div className="challenge-meta">
              <span>JavaScript</span>
              <span>Arrays</span>
              <span>15 min</span>
            </div>

            <div className="challenge-footer">
              <span>Difficulty adapted ↑</span>
              <span>→</span>
            </div>

          </div>

        </div>
      </section>


      {/* STEP 04 */}
      <section className="process-section reverse">

        <div className="process-number">
          04
        </div>

        <div className="process-content">

          <div className="process-text">
            <div className="step-tag">TRACK</div>

            <h2>
              We measure more than
              <span> correct answers.</span>
            </h2>

            <p>
              SkillForge tracks the evidence behind your performance,
              helping distinguish between memorization and genuine
              independent problem solving.
            </p>

            <div className="tracking-grid">
              <span>Accuracy</span>
              <span>Attempts</span>
              <span>Time</span>
              <span>Hints Used</span>
              <span>Independence</span>
              <span>Consistency</span>
            </div>
          </div>

          <div className="process-card tracking-card">

            <div className="tracking-header">
              <span>SKILL EVOLUTION</span>
              <span>60 DAYS</span>
            </div>

            <div className="fake-chart">

              <div className="chart-line">
                <span style={{ left: "5%", bottom: "25%" }}></span>
                <span style={{ left: "20%", bottom: "31%" }}></span>
                <span style={{ left: "35%", bottom: "43%" }}></span>
                <span style={{ left: "50%", bottom: "48%" }}></span>
                <span style={{ left: "65%", bottom: "67%" }}></span>
                <span style={{ left: "80%", bottom: "76%" }}></span>
                <span style={{ left: "95%", bottom: "88%" }}></span>
              </div>

              <div className="chart-labels">
                <span>Day 1</span>
                <span>Day 20</span>
                <span>Day 40</span>
                <span>Day 60</span>
              </div>

            </div>

          </div>

        </div>
      </section>


      {/* STEP 05 */}
      <section className="process-section final-process">

        <div className="process-number">
          05
        </div>

        <div className="process-content">

          <div className="process-text">
            <div className="step-tag">PROVE</div>

            <h2>
              Finish with an assessment
              <span> you haven't seen before.</span>
            </h2>

            <p>
              At the end of your journey, SkillForge evaluates your
              skills through an unseen final assessment. Your result
              is based on the evidence collected throughout the journey.
            </p>

            <div className="proof-list">
              <span>✓ Concepts</span>
              <span>✓ Debugging</span>
              <span>✓ Coding</span>
              <span>✓ Modification</span>
              <span>✓ Independent solving</span>
            </div>
          </div>

          <div className="passport-preview">

            <div className="passport-top">
              <div className="passport-logo">⚡</div>
              <span>SKILLFORGE</span>
            </div>

            <div className="passport-title">
              <small>VERIFIED SKILL</small>
              <h3>JavaScript</h3>
            </div>

            <div className="passport-score">
              <strong>87%</strong>
              <span>Verified Skill Score</span>
            </div>

            <div className="passport-details">
              <div>
                <small>JOURNEY</small>
                <b>60 Days</b>
              </div>

              <div>
                <small>STATUS</small>
                <b>Mastered</b>
              </div>

              <div>
                <small>INDEPENDENCE</small>
                <b>91%</b>
              </div>
            </div>

            <div className="verified">
              ✓ VERIFIED
            </div>

          </div>

        </div>
      </section>


      {/* FINAL CTA */}
      <section className="how-cta">

        <div className="cta-glow"></div>

        <div className="cta-content">

          <div className="how-badge">
            <span></span>
            READY TO START?
          </div>

          <h2>
            Stop counting courses.
            <br />
            <span>Start proving skills.</span>
          </h2>

          <p>
            Build your skill profile, follow your personalized journey,
            and create evidence of what you can actually do.
          </p>

          <Link to="/signup" className="how-primary-btn">
            Build My Skill Journey <span>→</span>
          </Link>

        </div>

      </section>

    </div>
  );
}

export default HowItWorks;