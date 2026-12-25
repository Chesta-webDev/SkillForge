import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import "./SkillPassport.css";

const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const SkillPassport = ({ passport, verification }) => {
  const [qrCode, setQrCode] = useState("");
  const [qrError, setQrError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const generateQR = async () => {
      if (!passport?.passportId) return;

      try {
        const appUrl = window.location.origin;

const verificationUrl =
  `${appUrl}/passport/verify/${encodeURIComponent(
    passport.passportId
  )}`;

        const image = await QRCode.toDataURL(verificationUrl, {
          width: 220,
          margin: 2,
          errorCorrectionLevel: "H",
          color: {
            dark: "#111827",
            light: "#ffffff",
          },
        });

        if (!cancelled) {
          setQrCode(image);
          setQrError("");
        }
      } catch {
        if (!cancelled) {
          setQrError("QR code generate nahi ho paya.");
        }
      }
    };

    generateQR();

    return () => {
      cancelled = true;
    };
  }, [passport?.passportId]);

  if (verification) {
    return (
      <section className="passport-verification-card">
        <div className="passport-verified-icon">?</div>
        <p className="passport-eyebrow">SKILLFORGE VERIFICATION</p>
        <h1>Skill Passport Verified</h1>
        <p className="passport-muted">
          This passport is active and its completion record has been verified.
        </p>

        <div className="passport-verification-details">
          <div>
            <span>Holder</span>
            <strong>{verification.name}</strong>
          </div>
          <div>
            <span>Verified Skill</span>
            <strong>{verification.skill}</strong>
          </div>
          <div>
            <span>Passport ID</span>
            <strong className="passport-id">{verification.passportId}</strong>
          </div>
          <div>
            <span>Issued On</span>
            <strong>{formatDate(verification.issuedAt)}</strong>
          </div>
          <div>
            <span>Journey Completed</span>
            <strong>{formatDate(verification.journeyCompletedAt)}</strong>
          </div>
        </div>

        <p className="passport-verification-note">
          Verification confirms the SkillForge learning journey and Final
          Assessment completion. It is not an external accreditation.
        </p>
      </section>
    );
  }

  if (!passport) return null;

  const { user, journey, performance, topicMastery = [] } = passport;

  const scoreCards = [
    {
      title: "Initial Assessment",
      score: performance.initialAssessment.score,
      detail: `${performance.initialAssessment.totalQuestions} questions`,
    },
    {
      title: "Daily Assessment",
      score: performance.dailyAssessment.score,
      detail: `${performance.dailyAssessment.completedAssessments} completed`,
    },
    {
      title: "Final Assessment",
      score: performance.finalAssessment.score,
      detail: `${performance.finalAssessment.correctCount}/${performance.finalAssessment.totalQuestions} correct`,
    },
  ];

  const achievements = [
    {
      title: "Journey Completed",
      description: "Successfully completed the learning journey.",
      earned: true,
    },
    {
      title: "Final Assessment Passed",
      description: "Completed the final skill assessment.",
      earned: true,
    },
    {
      title: "Daily Practice",
      description: "Completed at least one daily assessment.",
      earned: performance.dailyAssessment.completedAssessments > 0,
    },
    {
      title: "Topic Progress",
      description: "Built topic-wise mastery records.",
      earned: topicMastery.length > 0,
    },
  ];

  return (
    <div className="skill-passport">
      <section className="passport-hero">
        <div>
          <p className="passport-eyebrow">SKILLFORGE | VERIFIED SKILL RECORD</p>
          <h1>Skill Passport</h1>
          <p className="passport-muted">
            A record of your learning journey and demonstrated performance.
          </p>
        </div>
        <span className="passport-active-status">
          {passport.status === "ACTIVE" ? "? Active" : passport.status}
        </span>
      </section>

      <section className="passport-identity-card">
        <div className="passport-avatar">
          {(user.name || "U").charAt(0).toUpperCase()}
        </div>

        <div className="passport-identity-info">
          <p className="passport-eyebrow">PASSPORT HOLDER</p>
          <h2>{user.name}</h2>
          <p>{user.email}</p>
          <div className="passport-skill-tag">{journey.skill}</div>
        </div>

        <div className="passport-id-block">
          <span>Passport ID</span>
          <strong>{passport.passportId}</strong>
          <span>Issued: {formatDate(passport.issuedAt)}</span>
        </div>
      </section>

      <section className="passport-score-banner">
        <div>
          <p className="passport-eyebrow">OVERALL SKILL SCORE</p>
          <h2>{performance.overallScore}%</h2>
          <p>Calculated from available assessment performance.</p>
        </div>
        <div className="passport-score-ring">
          <span>{performance.overallScore}%</span>
        </div>
      </section>

      <section className="passport-section">
        <div className="passport-section-heading">
          <div>
            <h2>Verified Performance</h2>
            <p>Your recorded assessment results.</p>
          </div>
        </div>

        <div className="passport-score-grid">
          {scoreCards.map((item) => (
            <article className="passport-score-card" key={item.title}>
              <span>{item.title}</span>
              <strong>
                {item.score === null || item.score === undefined
                  ? "N/A"
                  : `${item.score}%`}
              </strong>
              <small>{item.detail}</small>
            </article>
          ))}
        </div>

        <div className="passport-practice-summary">
          <div>
            <strong>{performance.dailyAssessment.questionsAttempted}</strong>
            <span>Daily questions</span>
          </div>
          <div>
            <strong>{performance.dailyAssessment.correctAnswers}</strong>
            <span>Correct answers</span>
          </div>
          <div>
            <strong>{performance.dailyAssessment.completedAssessments}</strong>
            <span>Completed assessments</span>
          </div>
        </div>
      </section>

      <section className="passport-section">
        <div className="passport-section-heading">
          <div>
            <h2>Learning Journey</h2>
            <p>Your completed learning timeline.</p>
          </div>
        </div>

        <div className="passport-journey-grid">
          <div>
            <span>Skill</span>
            <strong>{journey.skill}</strong>
          </div>
          <div>
            <span>Duration</span>
            <strong>
              {journey.durationDays
                ? `${journey.durationDays} days`
                : "Not available"}
            </strong>
          </div>
          <div>
            <span>Started On</span>
            <strong>{formatDate(journey.startDate)}</strong>
          </div>
          <div>
            <span>Completed On</span>
            <strong>{formatDate(journey.completedAt)}</strong>
          </div>
        </div>
      </section>

      <section className="passport-section">
        <div className="passport-section-heading">
          <div>
            <h2>Topic Mastery</h2>
            <p>Topic-wise progress recorded during your journey.</p>
          </div>
        </div>

        {topicMastery.length === 0 ? (
          <p className="passport-empty">
            No topic mastery records are available yet.
          </p>
        ) : (
          <div className="passport-topic-list">
            {topicMastery.map((topic, index) => (
              <article className="passport-topic-card" key={`${topic.topic}-${index}`}>
                <div className="passport-topic-top">
                  <strong>{topic.topic}</strong>
                  <span className={`mastery-level ${String(topic.level || "").toLowerCase()}`}>
                    {(topic.level || "NOT_EVALUATED").replaceAll("_", " ")}
                  </span>
                </div>

                <div className="passport-progress-track">
                  <div
                    className="passport-progress-fill"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(0, Number(topic.masteryScore) || 0)
                      )}%`,
                    }}
                  />
                </div>

                <div className="passport-topic-meta">
                  <span>Mastery: {topic.masteryScore ?? 0}%</span>
                  <span>Attempts: {topic.totalAttempts ?? 0}</span>
                  <span>Trend: {topic.trend || "NEW"}</span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="passport-section">
        <div className="passport-section-heading">
          <div>
            <h2>Achievements</h2>
            <p>Milestones derived from your recorded activity.</p>
          </div>
        </div>

        <div className="passport-achievement-grid">
          {achievements.map((achievement) => (
            <article
              className={`passport-achievement ${
                achievement.earned ? "earned" : "locked"
              }`}
              key={achievement.title}
            >
              <span className="passport-achievement-icon">
                {achievement.earned ? "?" : "?"}
              </span>
              <div>
                <strong>{achievement.title}</strong>
                <p>{achievement.description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="passport-section passport-qr-section">
        <div>
          <p className="passport-eyebrow">PUBLIC VERIFICATION</p>
          <h2>Verify this Skill Passport</h2>
          <p className="passport-muted">
            Scan this QR code to check the passport's active verification
            status.
          </p>
          <p className="passport-verification-note">
            The QR code contains only the public verification link.
          </p>
        </div>

        <div className="passport-qr-box">
          {qrCode ? (
            <img src={qrCode} alt="Skill Passport verification QR code" />
          ) : (
            <span>{qrError || "Generating QR code..."}</span>
          )}
        </div>
      </section>

      <p className="passport-disclaimer">
        SkillForge records learning activity and assessment performance.
        This Passport is a platform-issued record, not a government certificate
        or external professional accreditation.
      </p>
    </div>
  );
};

export default SkillPassport;

