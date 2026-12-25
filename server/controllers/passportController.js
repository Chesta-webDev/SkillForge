const mongoose = require("mongoose");

const User = require("../models/User");
const Journey = require("../models/Journey");
const Assessment = require("../models/Assessment");
const DailyAssessment = require("../models/DailyAssessment");
const FinalAssessment = require("../models/FinalAssessment");
const TopicMastery = require("../models/TopicMastery");
const SkillPassport = require("../models/SkillPassport");
const { createNotification } = require("../services/notificationService");

const calculatePercentage = (earned, possible) => {
  if (!possible || possible <= 0) return 0;
  return Math.round((earned / possible) * 100);
};

const getSkillPassport = async (req, res) => {
  try {
    const userId = req.user._id;

    const journey = await Journey.findOne({
      userId,
      status: "completed",
    }).sort({ completedAt: -1 });

    if (!journey) {
      return res.status(404).json({
        success: false,
        message: "Complete a learning journey to become eligible for a Skill Passport.",
      });
    }

    const finalAssessment = await FinalAssessment.findOne({
      userId,
      journeyId: journey._id,
      status: "completed",
    });

    if (!finalAssessment) {
      return res.status(403).json({
        success: false,
        message: "Complete your Final Assessment to receive your Skill Passport.",
      });
    }

    const user = await User.findById(userId).select("name email");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const initialAssessment = await Assessment.findOne({
      _id: journey.assessmentId,
      userId,
      status: "completed",
    }).select("score totalQuestions totalPoints completedAt");

    const dailyAssessments = await DailyAssessment.find({
      userId,
      journeyId: journey._id,
      status: "completed",
    }).select("score correctCount questions completedAt");

    const topicMastery = await TopicMastery.find({
      userId,
      journeyId: journey._id,
      skill: journey.skill,
    }).select(
      "topic initialScore masteryScore level totalAttempts correctAttempts trend lastPracticedAt reviewCount"
    );

    const dailyStats = dailyAssessments.reduce(
      (stats, assessment) => {
        stats.completedAssessments += 1;
        stats.questionsAttempted += assessment.questions.length;

        assessment.questions.forEach((question) => {
          stats.pointsEarned += question.pointsEarned || 0;
          stats.pointsPossible += question.pointsPossible || 0;

          if (question.isCorrect) {
            stats.correctAnswers += 1;
          }
        });

        return stats;
      },
      {
        completedAssessments: 0,
        questionsAttempted: 0,
        correctAnswers: 0,
        pointsEarned: 0,
        pointsPossible: 0,
      }
    );

    const initialScore = initialAssessment
      ? Number(initialAssessment.score) || 0
      : null;

    const dailyScore =
      dailyStats.pointsPossible > 0
        ? calculatePercentage(
            dailyStats.pointsEarned,
            dailyStats.pointsPossible
          )
        : null;

    const finalScore = Number(finalAssessment.score) || 0;

    const availableScores = [
      { score: initialScore, weight: 20 },
      { score: dailyScore, weight: 30 },
      { score: finalScore, weight: 50 },
    ].filter((item) => item.score !== null);

    const totalWeight = availableScores.reduce(
      (sum, item) => sum + item.weight,
      0
    );

    const overallScore = totalWeight
      ? Math.round(
          availableScores.reduce(
            (sum, item) => sum + item.score * item.weight,
            0
          ) / totalWeight
        )
      : 0;

    let passport = await SkillPassport.findOne({
      userId,
      journeyId: journey._id,
    });

    if (!passport) {
      passport = await SkillPassport.create({
        userId,
        journeyId: journey._id,
        skill: journey.skill,
      });

      await createNotification({
        userId,
        type: "PASSPORT_GENERATED",
        title: "Skill Passport Generated",
        message: `Your Skill Passport for ${journey.skill} has been generated successfully.`,
        metadata: {
          journeyId: journey._id,
          passportId: passport.passportId,
        },
      });
    }

    const durationDays =
      journey.startDate && journey.completedAt
        ? Math.max(
            1,
            Math.ceil(
              (new Date(journey.completedAt) -
                new Date(journey.startDate)) /
                (1000 * 60 * 60 * 24)
            )
          )
        : null;

    return res.status(200).json({
      success: true,
      message: "Skill Passport retrieved successfully.",
      passport: {
        passportId: passport.passportId,
        status: passport.status,
        issuedAt: passport.issuedAt,
        user: {
          name: user.name,
          email: user.email,
        },
        journey: {
          journeyId: journey._id,
          skill: journey.skill,
          durationDays,
          startDate: journey.startDate,
          completedAt: journey.completedAt,
        },
        performance: {
          overallScore,
          initialAssessment: {
            score: initialScore,
            totalQuestions: initialAssessment?.totalQuestions || 0,
          },
          dailyAssessment: {
            score: dailyScore,
            completedAssessments: dailyStats.completedAssessments,
            questionsAttempted: dailyStats.questionsAttempted,
            correctAnswers: dailyStats.correctAnswers,
          },
          finalAssessment: {
            score: finalScore,
            correctCount: finalAssessment.correctCount,
            totalQuestions: finalAssessment.totalQuestions,
          },
        },
        topicMastery: topicMastery.map((topic) => ({
          topic: topic.topic,
          initialScore: topic.initialScore,
          masteryScore: topic.masteryScore,
          level: topic.level,
          totalAttempts: topic.totalAttempts,
          correctAttempts: topic.correctAttempts,
          trend: topic.trend,
          lastPracticedAt: topic.lastPracticedAt,
          reviewCount: topic.reviewCount,
        })),
      },
    });
  } catch (error) {
    console.error("Get Skill Passport Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve Skill Passport.",
    });
  }
};

const verifySkillPassport = async (req, res) => {
  try {
    const { passportId } = req.params;

    if (!passportId || typeof passportId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Valid Passport ID is required.",
      });
    }

    const passport = await SkillPassport.findOne({
      passportId,
      status: "ACTIVE",
    }).select("passportId skill journeyId userId issuedAt");

    if (!passport) {
      return res.status(404).json({
        success: false,
        verified: false,
        message: "Passport not found or no longer active.",
      });
    }

    const [user, journey, finalAssessment] = await Promise.all([
      User.findById(passport.userId).select("name"),
      Journey.findOne({
        _id: passport.journeyId,
        userId: passport.userId,
        status: "completed",
      }).select("skill completedAt startDate"),
      FinalAssessment.findOne({
        userId: passport.userId,
        journeyId: passport.journeyId,
        status: "completed",
      }).select("_id"),
    ]);

    if (!user || !journey || !finalAssessment) {
      return res.status(404).json({
        success: false,
        verified: false,
        message: "Passport verification failed.",
      });
    }

    return res.status(200).json({
      success: true,
      verified: true,
      passport: {
        passportId: passport.passportId,
        name: user.name,
        skill: passport.skill,
        issuedAt: passport.issuedAt,
        journeyCompletedAt: journey.completedAt,
      },
    });
  } catch (error) {
    console.error("Verify Skill Passport Error:", error);

    return res.status(500).json({
      success: false,
      verified: false,
      message: "Unable to verify Skill Passport.",
    });
  }
};

module.exports = {
  getSkillPassport,
  verifySkillPassport,
};
