import React from "react";
import { Link } from "react-router-dom";
import "./Features.css";

function Features() {
  return (
    <div className="features-page">

      {/* HERO */}
      <section className="features-hero">

        <div className="features-hero-content">

          <div className="features-badge">
            <span></span>
            BUILT FOR REAL SKILL DEVELOPMENT
          </div>

          <h1>
            Features that turn
            <br />
            <span>practice into proof.</span>
          </h1>

          <p>
            SkillForge doesn't just give you problems to solve.
            It understands your ability, adapts your journey,
            measures your progress and validates your skills.
          </p>

          <div className="features-hero-actions">
            <Link to="/signup" className="features-primary-btn">
              Start Your Journey <span>→</span>
            </Link>

            <Link to="/how-it-works" className="features-outline-btn">
              See How It Works
            </Link>
          </div>

        </div>


        {/* HERO PRODUCT VISUAL */}

        <div className="features-hero-visual">

          <div className="visual-glow"></div>

          <div className="skill-panel">

            <div className="skill-panel-header">
              <div>
                <small>YOUR SKILL PROFILE</small>
                <h3>JavaScript</h3>
              </div>

              <div className="profile-status">
                ● ACTIVE
              </div>
            </div>

            <div className="profile-score">
              <div>
                <strong>78%</strong>
                <span>Current Skill Score</span>
              </div>

              <div className="growth">
                +24%
                <small>growth</small>
              </div>
            </div>

            <div className="feature-progress">
              <div>
                <span>Concepts</span>
                <b>86%</b>
              </div>

              <div className="feature-progress-bar">
                <i style={{ width: "86%" }}></i>
              </div>
            </div>

            <div className="feature-progress">
              <div>
                <span>Problem Solving</span>
                <b>74%</b>
              </div>

              <div className="feature-progress-bar">
                <i style={{ width: "74%" }}></i>
              </div>
            </div>

            <div className="feature-progress">
              <div>
                <span>Debugging</span>
                <b>61%</b>
              </div>

              <div className="feature-progress-bar">
                <i style={{ width: "61%" }}></i>
              </div>
            </div>

            <div className="profile-footer">
              <span>Next recommended</span>
              <strong>Debugging →</strong>
            </div>

          </div>

        </div>

      </section>


      {/* FEATURE INTRO */}

      <section className="feature-intro">

        <div className="feature-section-label">
          THE SKILLFORGE SYSTEM
        </div>

        <h2>
          One platform.
          <br />
          <span>Multiple layers of skill evidence.</span>
        </h2>

        <p>
          Every feature works together to answer one important question:
          <strong> can you actually perform the skill?</strong>
        </p>

      </section>


      {/* CORE FEATURES */}

      <section className="core-features">

        {/* ADAPTIVE LEARNING */}

        <div className="large-feature adaptive-feature">

          <div className="large-feature-content">

            <div className="feature-icon purple-icon">
              ↗
            </div>

            <div className="feature-label">
              ADAPTIVE ENGINE
            </div>

            <h3>
              Your next challenge
              <span> changes with you.</span>
            </h3>

            <p>
              SkillForge continuously evaluates your performance and
              adjusts the next topic, difficulty and challenge based
              on your actual progress.
            </p>

            <div className="adapt-flow">

              <div>Performance</div>
              <span>→</span>
              <div>Analysis</div>
              <span>→</span>
              <div>Next Challenge</div>

            </div>

          </div>

          <div className="adaptive-visual">

            <div className="adapt-card">
              <small>LAST ATTEMPT</small>
              <strong>92%</strong>
              <span>Arrays — Easy</span>
            </div>

            <div className="adapt-arrow">
              ↓
            </div>

            <div className="adapt-card active-adapt">
              <small>NEXT CHALLENGE</small>
              <strong>HARD</strong>
              <span>Arrays — Advanced</span>
            </div>

          </div>

        </div>


        {/* SKILL DNA */}

        <div className="medium-feature">

          <div className="feature-icon blue-icon">
            ◈
          </div>

          <div className="feature-label">
            SKILL DNA
          </div>

          <h3>
            Understand your
            <span> actual strengths.</span>
          </h3>

          <p>
            Get a topic-level profile showing what you know,
            what you're improving and where you need practice.
          </p>

          <div className="dna-mini">

            <div>
              <span>Functions</span>
              <b>82%</b>
            </div>

            <div>
              <span>Arrays</span>
              <b>67%</b>
            </div>

            <div>
              <span>Debugging</span>
              <b>43%</b>
            </div>

          </div>

        </div>


        {/* DAILY CHALLENGES */}

        <div className="medium-feature">

          <div className="feature-icon orange-icon">
            ◆
          </div>

          <div className="feature-label">
            DAILY PRACTICE
          </div>

          <h3>
            Practice with
            <span> purpose.</span>
          </h3>

          <p>
            Daily challenges are selected according to your
            current skill state instead of following a fixed sequence.
          </p>

          <div className="challenge-mini">

            <div className="challenge-mini-top">
              <span>DAY 24</span>
              <b>HARD</b>
            </div>

            <strong>
              Debug this JavaScript function.
            </strong>

            <div className="challenge-mini-bottom">
              <span>15 min</span>
              <span>Debugging</span>
            </div>

          </div>

        </div>


        {/* UNDERSTANDING VERIFICATION */}

        <div className="medium-feature verification-feature">

          <div className="feature-icon green-icon">
            ✓
          </div>

          <div className="feature-label">
            UNDERSTANDING CHECK
          </div>

          <h3>
            Correct code doesn't
            <span> automatically mean mastery.</span>
          </h3>

          <p>
            After solving a problem, SkillForge can test whether
            you actually understand the solution.
          </p>

          <div className="verification-flow">

            <span>Solution</span>
            <b>+</b>
            <span>Why?</span>
            <b>+</b>
            <span>Modify</span>

          </div>

        </div>


        {/* SKILL DECAY */}

        <div className="medium-feature">

          <div className="feature-icon pink-icon">
            ↻
          </div>

          <div className="feature-label">
            RETENTION
          </div>

          <h3>
            Skills shouldn't
            <span> disappear after learning.</span>
          </h3>

          <p>
            If a previously strong topic starts losing recall,
            SkillForge can bring it back into your revision cycle.
          </p>

          <div className="retention-line">

            <span>Learned</span>

            <div className="retention-track">
              <i></i>
            </div>

            <span>Revise</span>

          </div>

        </div>


        {/* ANALYTICS */}

        <div className="large-feature analytics-feature">

          <div className="analytics-content">

            <div className="feature-icon cyan-icon">
              ◒
            </div>

            <div className="feature-label">
              PROGRESS ANALYTICS
            </div>

            <h3>
              See how your skill
              <span> evolves over time.</span>
            </h3>

            <p>
              Track your growth through performance, consistency,
              independent solving, attempts and skill progression.
            </p>

            <div className="analytics-stats">

              <div>
                <strong>42</strong>
                <span>Problems Solved</span>
              </div>

              <div>
                <strong>91%</strong>
                <span>Independent Solves</span>
              </div>

              <div>
                <strong>24%</strong>
                <span>Skill Growth</span>
              </div>

            </div>

          </div>

          <div className="analytics-chart">

            <div className="chart-grid"></div>

            <div className="chart-path">
              <span></span>
              <span></span>
              <span></span>
              <span></span>
              <span></span>
              <span></span>
            </div>

            <div className="chart-days">
              <span>Day 1</span>
              <span>Day 20</span>
              <span>Day 40</span>
              <span>Day 60</span>
            </div>

          </div>

        </div>


        {/* FINAL ASSESSMENT */}

        <div className="medium-feature">

          <div className="feature-icon violet-icon">
            ◎
          </div>

          <div className="feature-label">
            FINAL VALIDATION
          </div>

          <h3>
            Prove what you learned
            <span> with unseen problems.</span>
          </h3>

          <p>
            Your final assessment checks your ability without simply
            repeating the problems you practiced.
          </p>

          <div className="validation-badge">
            <span>✓</span>
            UNSEEN ASSESSMENT
          </div>

        </div>


        {/* SKILL PASSPORT */}

        <div className="medium-feature passport-feature">

          <div className="feature-icon gold-icon">
            ID
          </div>

          <div className="feature-label">
            SKILL PASSPORT
          </div>

          <h3>
            Turn your progress into
            <span> portable proof.</span>
          </h3>

          <p>
            Your verified results can be represented through a
            Skill Passport containing your demonstrated abilities.
          </p>

          <div className="passport-mini">

            <div className="passport-mini-top">
              <span>SKILLFORGE</span>
              <b>VERIFIED</b>
            </div>

            <strong>JavaScript</strong>

            <div>
              <span>Verified Score</span>
              <b>87%</b>
            </div>

          </div>

        </div>

      </section>


      {/* PHILOSOPHY */}

      <section className="feature-philosophy">

        <div className="philosophy-card">

          <div className="quote-mark">“</div>

          <div>
            <div className="feature-section-label">
              THE SKILLFORGE PHILOSOPHY
            </div>

            <h2>
              We don't reward
              <br />
              <span>completion.</span>
            </h2>

            <p>
              We measure competence through evidence.
            </p>
          </div>

        </div>

      </section>


      {/* CTA */}

      <section className="features-cta">

        <div className="features-cta-glow"></div>

        <div className="features-cta-content">

          <div className="features-badge">
            <span></span>
            BUILD YOUR SKILL PROFILE
          </div>

          <h2>
            Ready to see what
            <br />
            <span>you can actually do?</span>
          </h2>

          <p>
            Start your assessment and let SkillForge build
            a journey around your ability.
          </p>

          <Link to="/signup" className="features-primary-btn">
            Start My Journey <span>→</span>
          </Link>

        </div>

      </section>

    </div>
  );
}

export default Features;