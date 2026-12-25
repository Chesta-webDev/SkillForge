import React from "react";
import { Link } from "react-router-dom";
import Navbar from "../../components/common/Navbar";
import "./Home.css";

function Home() {
  return (
    <div className="home-page">
      {/* ================= HERO ================= */}

      <section className="home-hero">

        <div className="hero-content">

          <div className="hero-badge">
            <span className="hero-badge-dot"></span>
            Adaptive Skill Proof Platform
          </div>

          <h1>
            Don't just learn.
            <br />
            <span>Build proof of skill.</span>
          </h1>

          <p className="hero-description">
            SkillForge measures what you actually know, adapts
            your practice around your weaknesses, and validates
            your skills with evidence — not just completion.
          </p>

          <div className="hero-actions">

            <Link
              to="/signup"
              className="hero-primary-btn"
            >
              Start Your Journey
              <span>→</span>
            </Link>

            <Link
              to="/how-it-works"
              className="hero-secondary-btn"
            >
              See How It Works
              <span>↗</span>
            </Link>

          </div>

          <div className="hero-note">
            <span>✓</span>
            Assess your level before you start
          </div>

        </div>

        {/* Hero Visual */}

        <div className="hero-visual">

          <div className="hero-grid"></div>

          {/* Main Skill Card */}

          <div className="skill-profile-card">

            <div className="profile-top">

              <div>
                <span className="profile-label">
                  CURRENT SKILL PROFILE
                </span>

                <h3>JavaScript</h3>
              </div>

              <div className="profile-status">
                <span></span>
                Improving
              </div>

            </div>

            <div className="profile-score">

              <div className="score-circle">
                <div>
                  <strong>68</strong>
                  <span>/100</span>
                </div>
              </div>

              <div className="score-info">

                <span>Skill Progress</span>

                <div className="score-bar">
                  <div></div>
                </div>

                <small>
                  +18% since initial assessment
                </small>

              </div>

            </div>

            {/* Topics */}

            <div className="profile-topics">

              <div className="topic-row">
                <span>Variables & Functions</span>
                <strong>82%</strong>
              </div>

              <div className="topic-row">
                <span>Arrays & Objects</span>
                <strong>71%</strong>
              </div>

              <div className="topic-row">
                <span>Async JavaScript</span>
                <strong>54%</strong>
              </div>

              <div className="topic-row">
                <span>Problem Solving</span>
                <strong>63%</strong>
              </div>

            </div>

          </div>

          {/* Floating Challenge Card */}

          <div className="floating-challenge">

            <div className="challenge-icon">
              ⚡
            </div>

            <div>
              <span>Today's challenge</span>
              <strong>Async Patterns</strong>
            </div>

            <div className="challenge-arrow">
              →
            </div>

          </div>

          {/* Floating Mastery Card */}

          <div className="floating-mastery">

            <div className="mastery-check">
              ✓
            </div>

            <div>
              <span>Topic mastered</span>
              <strong>Functions</strong>
            </div>

          </div>

        </div>

      </section>


      {/* ================= TRUST / STATS ================= */}

      <section className="home-stats">

        <div className="stats-line"></div>

        <div className="stat-item">
          <strong>01</strong>
          <span>Initial Skill Assessment</span>
        </div>

        <div className="stat-item">
          <strong>02</strong>
          <span>Adaptive Practice</span>
        </div>

        <div className="stat-item">
          <strong>03</strong>
          <span>Evidence-Based Tracking</span>
        </div>

        <div className="stat-item">
          <strong>04</strong>
          <span>Final Skill Validation</span>
        </div>

        <div className="stats-line"></div>

      </section>


      {/* ================= PROBLEM ================= */}

      <section className="home-problem">

        <div className="section-heading">

          <span className="section-tag">
            THE PROBLEM
          </span>

          <h2>
            Finishing a course
            <br />
            doesn't prove mastery.
          </h2>

          <p>
            You can complete tutorials, solve familiar questions,
            and still struggle when faced with something new.
            SkillForge focuses on what happens beyond completion.
          </p>

        </div>

        <div className="problem-grid">

          <div className="problem-card">

            <div className="problem-number">
              01
            </div>

            <h3>Course Completion</h3>

            <p>
              Completing lessons tells you what you covered,
              not what you can actually solve independently.
            </p>

          </div>

          <div className="problem-card">

            <div className="problem-number">
              02
            </div>

            <h3>Static Practice</h3>

            <p>
              Everyone receives the same sequence even when
              their strengths and weaknesses are different.
            </p>

          </div>

          <div className="problem-card">

            <div className="problem-number">
              03
            </div>

            <h3>Familiar Problems</h3>

            <p>
              Repeating known patterns can create confidence
              without proving independent problem solving.
            </p>

          </div>

        </div>

      </section>


      {/* ================= HOW SKILLFORGE WORKS ================= */}

      <section className="home-process">

        <div className="section-heading centered">

          <span className="section-tag">
            THE SKILLFORGE METHOD
          </span>

          <h2>
            From learning
            <br />
            to <span>verified ability.</span>
          </h2>

          <p>
            SkillForge continuously evaluates your performance
            and changes the journey around your actual skill.
          </p>

        </div>

        <div className="process-container">

          <div className="process-line"></div>

          <div className="process-item">

            <div className="process-icon">
              01
            </div>

            <div className="process-content">
              <span>ASSESS</span>
              <h3>Know where you stand.</h3>
              <p>
                Start with concepts, output prediction,
                debugging, coding, and explanation tasks.
              </p>
            </div>

          </div>

          <div className="process-item">

            <div className="process-icon">
              02
            </div>

            <div className="process-content">
              <span>ADAPT</span>
              <h3>Build your own path.</h3>
              <p>
                Your strengths and weak areas shape what
                you practice next.
              </p>
            </div>

          </div>

          <div className="process-item">

            <div className="process-icon">
              03
            </div>

            <div className="process-content">
              <span>PRACTICE</span>
              <h3>Solve beyond repetition.</h3>
              <p>
                Daily challenges change with your difficulty,
                performance, and understanding.
              </p>
            </div>

          </div>

          <div className="process-item">

            <div className="process-icon">
              04
            </div>

            <div className="process-content">
              <span>TRACK</span>
              <h3>See skill evolve.</h3>
              <p>
                Track progress, independence, retention,
                attempts, hints, and mastery.
              </p>
            </div>

          </div>

          <div className="process-item">

            <div className="process-icon final">
              05
            </div>

            <div className="process-content">
              <span>PROVE</span>
              <h3>Validate what you know.</h3>
              <p>
                Finish with an unseen assessment designed
                to validate your actual ability.
              </p>
            </div>

          </div>

        </div>

      </section>


      {/* ================= SKILL DNA ================= */}

      <section className="home-dna">

        <div className="dna-visual">

          <div className="dna-orbit orbit-one"></div>
          <div className="dna-orbit orbit-two"></div>

          <div className="dna-center">
            <span>SKILL</span>
            <strong>DNA</strong>
          </div>

          <div className="dna-node node-one">
            <strong>82%</strong>
            <span>Logic</span>
          </div>

          <div className="dna-node node-two">
            <strong>64%</strong>
            <span>Debugging</span>
          </div>

          <div className="dna-node node-three">
            <strong>71%</strong>
            <span>Coding</span>
          </div>

          <div className="dna-node node-four">
            <strong>54%</strong>
            <span>Async</span>
          </div>

        </div>

        <div className="dna-content">

          <span className="section-tag">
            YOUR SKILL DNA
          </span>

          <h2>
            Not just a score.
            <br />
            <span>A map of your ability.</span>
          </h2>

          <p>
            SkillForge breaks your skill into measurable
            areas so you can understand exactly where you
            are strong, where you are improving, and where
            more practice is needed.
          </p>

          <Link
            to="/features"
            className="text-link"
          >
            Explore SkillForge Features
            <span>→</span>
          </Link>

        </div>

      </section>


      {/* ================= FINAL PROOF ================= */}

      <section className="home-proof">

        <div className="proof-card">

          <div className="proof-content">

            <span className="section-tag">
              THE END GOAL
            </span>

            <h2>
              Don't finish with
              <br />
              <span>“I think I know it.”</span>
            </h2>

            <p>
              Finish with evidence that shows how your skills
              changed from your first assessment to your final
              validation.
            </p>

            <div className="proof-points">

              <div>
                <span>✓</span>
                Initial vs Final Skill Score
              </div>

              <div>
                <span>✓</span>
                Independent Solve Rate
              </div>

              <div>
                <span>✓</span>
                Mastered & Developing Topics
              </div>

              <div>
                <span>✓</span>
                Final Assessment Result
              </div>

            </div>

          </div>

          <div className="proof-visual">

            <div className="passport-card">

              <div className="passport-header">
                <span>SKILLFORGE</span>
                <span>VERIFIED</span>
              </div>

              <div className="passport-title">
                <span>SKILL PASSPORT</span>
                <strong>JavaScript</strong>
              </div>

              <div className="passport-score">
                <strong>86</strong>
                <span>/100</span>
              </div>

              <div className="passport-growth">
                <span>Initial</span>
                <div className="growth-bar">
                  <div></div>
                </div>
                <strong>+28%</strong>
              </div>

              <div className="passport-footer">
                <span>Independent solving</span>
                <strong>84%</strong>
              </div>

            </div>

          </div>

        </div>

      </section>


      {/* ================= CTA ================= */}

      <section className="home-cta">

        <span className="section-tag">
          READY TO START?
        </span>

        <h2>
          Build the skill.
          <br />
          <span>Prove the skill.</span>
        </h2>

        <p>
          Start with an assessment. Let your journey
          adapt around you.
        </p>

        <Link
          to="/signup"
          className="cta-button"
        >
          Start Your Journey
          <span>→</span>
        </Link>

      </section>


      {/* ================= FOOTER ================= */}

      <footer className="home-footer">

        <div className="footer-brand">

          <Link to="/" className="footer-logo">
            <span>⚡</span>
            SkillForge
          </Link>

          <p>
            Build Skills. Prove Mastery.
          </p>

        </div>

        <div className="footer-links">

          <Link to="/how-it-works">
            How It Works
          </Link>

          <Link to="/features">
            Features
          </Link>

          <Link to="/about">
            About
          </Link>

          <Link to="/login">
            Login
          </Link>

        </div>

        <div className="footer-copy">
          © 2026 SkillForge
        </div>

      </footer>

    </div>
  );
}

export default Home;