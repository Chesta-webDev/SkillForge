import React from "react";
import { Link } from "react-router-dom";
import "./About.css";

function About() {
  return (
    <div className="about-page">

      {/* ================= HERO ================= */}

      <section className="about-hero">

        <div className="about-hero-content">

          <div className="about-badge">
            <span></span>
            ABOUT SKILLFORGE
          </div>

          <h1>
            Learning is easy to
            <br />
            <span>start.</span> Skill is harder
            <br />
            to prove.
          </h1>

          <p>
            SkillForge is built around a simple idea:
            completing courses or solving familiar problems
            doesn't necessarily prove that someone can actually
            use a skill independently.
          </p>

        </div>

        <div className="about-hero-mark">

          <div className="hero-ring ring-one"></div>
          <div className="hero-ring ring-two"></div>
          <div className="hero-ring ring-three"></div>

          <div className="hero-core">
            <span>SF</span>
          </div>

          <div className="hero-orbit orbit-one">
            <span>ASSESS</span>
          </div>

          <div className="hero-orbit orbit-two">
            <span>BUILD</span>
          </div>

          <div className="hero-orbit orbit-three">
            <span>PROVE</span>
          </div>

        </div>

      </section>


      {/* ================= PROBLEM ================= */}

      <section className="about-problem">

        <div className="about-section-heading">

          <div className="about-label">
            THE PROBLEM
          </div>

          <h2>
            Completion doesn't always
            <br />
            mean <span>competence.</span>
          </h2>

        </div>


        <div className="problem-grid">

          <div className="problem-card">

            <div className="problem-number">
              01
            </div>

            <h3>
              Course completion
            </h3>

            <p>
              Finishing a course can show that content was covered,
              but it doesn't necessarily show how independently
              the learner can apply it.
            </p>

          </div>


          <div className="problem-card">

            <div className="problem-number">
              02
            </div>

            <h3>
              Familiar problems
            </h3>

            <p>
              Repeatedly solving known questions can create a
              sense of progress without testing whether the
              underlying concept is truly understood.
            </p>

          </div>


          <div className="problem-card">

            <div className="problem-number">
              03
            </div>

            <h3>
              Static learning paths
            </h3>

            <p>
              Everyone does not begin with the same strengths
              or weaknesses. A fixed path may spend too much
              time on what someone already knows.
            </p>

          </div>

        </div>

      </section>


      {/* ================= SOLUTION ================= */}

      <section className="about-solution">

        <div className="solution-visual">

          <div className="solution-center">
            <span>SKILL</span>
            <strong>→</strong>
            <span>PROOF</span>
          </div>

          <div className="solution-circle circle-one"></div>
          <div className="solution-circle circle-two"></div>
          <div className="solution-circle circle-three"></div>

          <div className="solution-point point-one">
            <span>01</span>
            Assess
          </div>

          <div className="solution-point point-two">
            <span>02</span>
            Adapt
          </div>

          <div className="solution-point point-three">
            <span>03</span>
            Practice
          </div>

          <div className="solution-point point-four">
            <span>04</span>
            Track
          </div>

        </div>


        <div className="solution-content">

          <div className="about-label">
            THE SKILLFORGE APPROACH
          </div>

          <h2>
            Build skills through
            <span> evidence.</span>
          </h2>

          <p>
            SkillForge combines assessment, adaptive practice,
            progress tracking and final validation into one
            continuous journey.
          </p>

          <p>
            Instead of asking only whether a problem was solved,
            the platform can look at how the learner performed,
            how independently they solved it and whether the
            understanding remains over time.
          </p>

          <div className="solution-statement">
            <span>ASSESS</span>
            <i>→</i>
            <span>ADAPT</span>
            <i>→</i>
            <span>PRACTICE</span>
            <i>→</i>
            <span>PROVE</span>
          </div>

        </div>

      </section>


      {/* ================= PHILOSOPHY ================= */}

      <section className="about-philosophy">

        <div className="philosophy-inner">

          <div className="about-label">
            OUR PHILOSOPHY
          </div>

          <div className="big-statement">
            <span>We don't reward</span>
            <strong>completion.</strong>
            <span>We measure</span>
            <strong>competence.</strong>
          </div>

          <div className="statement-line"></div>

          <p>
            Every part of SkillForge is designed around the idea
            that real progress should leave measurable evidence.
          </p>

        </div>

      </section>


      {/* ================= WHAT MAKES IT DIFFERENT ================= */}

      <section className="about-difference">

        <div className="about-section-heading centered">

          <div className="about-label">
            WHAT MAKES SKILLFORGE DIFFERENT
          </div>

          <h2>
            Designed around
            <br />
            <span>demonstrated ability.</span>
          </h2>

        </div>


        <div className="difference-grid">

          <div className="difference-card">

            <div className="difference-icon">
              ◎
            </div>

            <h3>
              Starts with assessment
            </h3>

            <p>
              The journey begins by understanding the learner's
              current ability instead of assuming everyone starts
              from the same point.
            </p>

          </div>


          <div className="difference-card">

            <div className="difference-icon">
              ↗
            </div>

            <h3>
              Adapts continuously
            </h3>

            <p>
              Challenge selection and difficulty can change
              according to performance and developing skill levels.
            </p>

          </div>


          <div className="difference-card">

            <div className="difference-icon">
              ◇
            </div>

            <h3>
              Measures independence
            </h3>

            <p>
              Performance can include attempts, hints, time,
              understanding and independent problem solving.
            </p>

          </div>


          <div className="difference-card">

            <div className="difference-icon">
              ✓
            </div>

            <h3>
              Ends with validation
            </h3>

            <p>
              The final assessment introduces unseen problems
              to evaluate whether the learner can apply the skill
              beyond familiar practice.
            </p>

          </div>

        </div>

      </section>


      {/* ================= VISION ================= */}

      <section className="about-vision">

        <div className="vision-card">

          <div className="vision-content">

            <div className="about-label">
              THE VISION
            </div>

            <h2>
              Make skill
              <br />
              <span>measurable.</span>
            </h2>

            <p>
              SkillForge is designed to move learning from
              completion-based progress toward evidence-based
              skill development.
            </p>

            <p>
              Over time, this can create a clearer way for learners
              to understand their abilities and represent what
              they have actually demonstrated.
            </p>

            <Link to="/signup" className="about-primary-btn">
              Start Building Skills <span>→</span>
            </Link>

          </div>


          <div className="vision-visual">

            <div className="vision-grid"></div>

            <div className="vision-bars">

              <div>
                <span>LEARNING</span>
                <i style={{ width: "42%" }}></i>
              </div>

              <div>
                <span>PRACTICE</span>
                <i style={{ width: "65%" }}></i>
              </div>

              <div>
                <span>UNDERSTANDING</span>
                <i style={{ width: "78%" }}></i>
              </div>

              <div>
                <span>PROOF</span>
                <i style={{ width: "91%" }}></i>
              </div>

            </div>

            <div className="vision-score">
              <small>SKILL EVIDENCE</small>
              <strong>91%</strong>
              <span>Verified Progress</span>
            </div>

          </div>

        </div>

      </section>


      {/* ================= CTA ================= */}

      <section className="about-cta">

        <div className="about-cta-glow"></div>

        <div className="about-cta-content">

          <div className="about-badge">
            <span></span>
            YOUR SKILL JOURNEY STARTS HERE
          </div>

          <h2>
            Learn it.
            <br />
            Practice it.
            <br />
            <span>Prove it.</span>
          </h2>

          <p>
            Build a personalized journey around what you
            actually know and what you need to improve.
          </p>

          <Link to="/signup" className="about-primary-btn">
            Start Your Journey <span>→</span>
          </Link>

        </div>

      </section>

    </div>
  );
}

export default About;