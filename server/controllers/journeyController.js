// // const Journey = require("../models/Journey");

// // const saveJourney = async (req, res) => {
// //   try {
// //     const { duration } = req.body;

// //     if (!duration) {
// //       return res.status(400).json({
// //         success: false,
// //         message: "Please select journey duration.",
// //       });
// //     }

// //     // Check if user already has an active journey
// //     const existingJourney = await Journey.findOne({
// //       userId: req.user._id,
// //       status: "active",
// //     });

// //     if (existingJourney) {
// //       existingJourney.duration = duration;

// //       const startDate = existingJourney.startDate;
// //       const endDate = new Date(startDate);
// //       endDate.setDate(endDate.getDate() + Number(duration));

// //       existingJourney.endDate = endDate;

// //       await existingJourney.save();

// //       return res.status(200).json({
// //         success: true,
// //         message: "Journey updated successfully.",
// //         journey: existingJourney,
// //       });
// //     }

// //     // Create new journey
// //     const startDate = new Date();
// //     const endDate = new Date(startDate);

// //     endDate.setDate(endDate.getDate() + Number(duration));

// //     const newJourney = await Journey.create({
// //       userId: req.user._id,
// //       duration: Number(duration),
// //       status: "active",
// //       startDate,
// //       endDate,
// //     });

// //     return res.status(201).json({
// //       success: true,
// //       message: "Journey saved successfully.",
// //       journey: newJourney,
// //     });
// //   } catch (error) {
// //     console.error("Journey Save Error:", error);

// //     return res.status(500).json({
// //       success: false,
// //       message: "Server error while saving journey.",
// //     });
// //   }
// // };

// // const getJourney = async (req, res) => {
// //   try {
// //     const journey = await Journey.findOne({
// //       userId: req.user._id,
// //       status: "active",
// //     });
// //     return res.status(200).json({
// //       success: true,
// //       journey,
// //     });
// //   } catch (error) {
// //     console.error("Get Journey Error:", error);
// //     return res.status(500).json({
// //       success: false,
// //       message: "Server error while fetching journey.",
// //     });
// //   }
// // };
// // module.exports = {
// //   saveJourney,
// //   getJourney,
// // };
// const Payment = require("../models/Payment");
// const mongoose = require("mongoose");
// const Journey = require("../models/Journey");
// const Assessment = require("../models/Assessment");


// const saveJourney = async (req, res) => {
//   try {
//     const { duration, assessmentId, skill } = req.body;
//     const userId = req.user?._id;

//     if (![30, 60, 90].includes(Number(duration))) {
//       return res.status(400).json({
//         success: false,
//         message: "Duration must be 30, 60, or 90 days.",
//       });
//     }

//     if (!userId) {
//       return res.status(401).json({
//         success: false,
//         message: "Please log in again.",
//       });
//     }

//     // ADD THE PAYMENT CHECK HERE
//     if (Number(duration) === 90) {
//       const payment = await Payment.findOne({
//         userId,
//         plan: "MASTER_FORGE_90",
//         status: "paid",
//       }).lean();

//       if (!payment) {
//         return res.status(403).json({
//           success: false,
//           code: "MASTER_FORGE_PAYMENT_REQUIRED",
//           message:
//             "Complete Master Forge payment before starting the 90-day journey.",
//         });
//       }
//     }

//     // Your existing assessmentId validation
//     if (!assessmentId || !mongoose.Types.ObjectId.isValid(assessmentId)) {
//       return res.status(400).json({
//         success: false,
//         message: "A valid assessment ID is required.",
//       });
//     }

//     // Keep the rest of your existing code unchanged.

//     if (!skill || !skill.trim()) {
//       return res.status(400).json({
//         success: false,
//         message: "Please select a skill.",
//       });
//     }

//     // 2. Find this user's assessment
   
// const assessment = await Assessment.findById(assessmentId).populate({
//   path: "questions.questionId",
//   select: "skill topic stage type points",
// });

// if (!assessment) {
//   console.log("Assessment ID not found:", assessmentId);

//   return res.status(404).json({
//     success: false,
//     message: "Assessment ID does not exist in the database.",
//   });
// }

// if (String(assessment.userId) !== String(userId)) {
//   console.log("Assessment user mismatch:", {
//     assessmentUserId: String(assessment.userId),
//     loggedInUserId: String(userId),
//     assessmentId: String(assessment._id),
//   });

//   return res.status(403).json({
//     success: false,
//     message: "This assessment belongs to a different user. Please submit a new assessment while logged in.",
//   });
// }

//     if (!["completed", "incomplete"].includes(assessment.status)) {
//       return res.status(400).json({
//         success: false,
//         message: "Please submit your assessment before creating a journey.",
//       });
//     }

//     // Use the skill saved with the assessment as the trusted value.
//     const assessmentSkill = assessment.skill;

//     if (
//       assessmentSkill &&
//       assessmentSkill.trim().toLowerCase() !== skill.trim().toLowerCase()
//     ) {
//       return res.status(400).json({
//         success: false,
//         message: "The selected skill does not match this assessment.",
//       });
//     }

//     // 3. Group evaluated answers by topic
//     const topicStats = new Map();

//     for (const answer of assessment.questions || []) {
//       const question =
//         answer.questionId && typeof answer.questionId === "object"
//           ? answer.questionId
//           : null;

//       if (!question) continue;

//       const topic = question.topic || question.stage || "General";
//       const key = topic.trim();

//       if (!topicStats.has(key)) {
//         topicStats.set(key, {
//           topic: key,
//           earned: 0,
//           possible: 0,
//           evaluatedCount: 0,
//         });
//       }

//       const stats = topicStats.get(key);

//       // Never treat an unevaluated answer as incorrect.
//    const maxPoints = Number(question.points ?? 1);

// if (
//   answer.evaluated === true &&
//   Number.isFinite(Number(answer.pointsEarned)) &&
//   Number.isFinite(maxPoints) &&
//   maxPoints > 0
// ) {
//   stats.earned += Number(answer.pointsEarned);
//   stats.possible += maxPoints;
//   stats.evaluatedCount += 1;
// }
//     }

//     // 4. Create a topic-wise learning plan
//     const learningPlan = Array.from(topicStats.values()).map((stats) => {
//       if (stats.evaluatedCount === 0 || stats.possible === 0) {
//         return {
//           topic: stats.topic,
//           score: null,
//           level: "NOT_EVALUATED",
//           recommendedFocus: "Complete an evaluated task for this topic",
//         };
//       }

//       const score = Math.round((stats.earned / stats.possible) * 100);

//       let level;
//       let recommendedFocus;

//       if (score >= 85) {
//         level = "STRONG";
//         recommendedFocus = "Attempt advanced problems and apply the skill";
//       } else if (score >= 70) {
//         level = "GOOD";
//         recommendedFocus = "Practice mixed questions to strengthen accuracy";
//       } else if (score >= 40) {
//         level = "NEEDS_PRACTICE";
//         recommendedFocus = "Revise concepts and solve guided practice tasks";
//       } else {
//         level = "WEAK";
//         recommendedFocus = "Rebuild fundamentals and practise basic tasks";
//       }

//       return {
//         topic: stats.topic,
//         score,
//         level,
//         recommendedFocus,
//       };
//     });
//      // Only one active learning journey per user.
// // Cancel journeys for other skills before activating this one.
// await Journey.updateMany(
//   {
//     userId,
//     status: "active",
//     skill: {
//       $ne: assessmentSkill || skill.trim(),
//     },
//   },
//   {
//     $set: { status: "cancelled" },
//   }
// );

// const targetSkill = assessmentSkill || skill.trim();

// await Journey.updateMany(
//   {
//     userId,
//     status: "active",
//     skill: { $ne: targetSkill },
//   },
//   {
//     $set: { status: "cancelled" },
//   }
// );

//     // 5. Save or update this user's active journey for this skill
//     const durationDays = Number(duration);
//     const startDate = new Date();
//     const endDate = new Date(startDate);
//     endDate.setDate(endDate.getDate() + durationDays);

//     let journey = await Journey.findOne({
//       userId,
//       status: "active",
//       skill: assessmentSkill || skill.trim(),
//     });

//     const journeyData = {
//       userId,
//       skill: assessmentSkill || skill.trim(),
//       assessmentId: assessment._id,
//       duration: durationDays,
//       learningPlan,
//       planGeneratedAt: new Date(),
//       status: "active",
//       startDate,
//       endDate,
//     };

//     if (journey) {
//       Object.assign(journey, journeyData);
//       await journey.save();
//     } else {
//       journey = await Journey.create(journeyData);
//     }

//     return res.status(200).json({
//       success: true,
//       message: "Personalized learning journey saved successfully.",
//       journey,
//     });
//   } catch (error) {
//     console.error("Journey Save Error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Server error while saving journey.",
//     });
//   }
// };

// const getJourney = async (req, res) => {
//   try {
//     const userId = req.user?._id;

//     if (!userId) {
//       return res.status(401).json({
//         success: false,
//         message: "Please log in again.",
//       });
//     }

//     const journey = await Journey.findOne({
//       userId,
//       status: "active",
//     }).sort({ updatedAt: -1 });

//     return res.status(200).json({
//       success: true,
//       journey,
//     });
//   } catch (error) {
//     console.error("Get Journey Error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Server error while fetching journey.",
//     });
//   }
// };

// module.exports = {
//   saveJourney,
//   getJourney,
// };


const Payment = require("../models/Payment");
const mongoose = require("mongoose");
const Journey = require("../models/Journey");
const Assessment = require("../models/Assessment");
const TopicMastery = require("../models/TopicMastery");
const { createNotification } = require("../services/notificationService");
// ==========================================
// SAVE JOURNEY
// ==========================================

const saveJourney = async (req, res) => {
  try {
    const { duration, assessmentId, skill } = req.body;
    const userId = req.user?._id;

    // 1. Validate logged-in user
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Please log in again.",
      });
    }

    // 2. Validate duration
    const durationDays = Number(duration);

    if (![30, 60, 90].includes(durationDays)) {
      return res.status(400).json({
        success: false,
        message: "Duration must be 30, 60, or 90 days.",
      });
    }

    // 3. Validate skill
    if (!skill || !skill.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please select a skill.",
      });
    }

    // 4. Validate assessment ID
    if (
      !assessmentId ||
      !mongoose.Types.ObjectId.isValid(assessmentId)
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid assessment ID is required.",
      });
    }

    // 5. CHECK ACTIVE JOURNEY LOCK
    // A user cannot start another journey
    // until the current journey is completed.

    const existingJourney = await Journey.findOne({
      userId,
      status: "active",
    });

    if (existingJourney) {
      return res.status(403).json({
        success: false,
        code: "ACTIVE_JOURNEY_EXISTS",
        message:
          "You already have an active journey. Complete your current journey before starting another one.",
        journey: existingJourney,
      });
    }

    // 6. Verify Master Forge payment
    if (durationDays === 90) {
      const payment = await Payment.findOne({
        userId,
        plan: "MASTER_FORGE_90",
        status: "paid",
      }).lean();

      if (!payment) {
        return res.status(403).json({
          success: false,
          code: "MASTER_FORGE_PAYMENT_REQUIRED",
          message:
            "Complete Master Forge payment before starting the 90-day journey.",
        });
      }
    }

    // 7. Find and populate assessment
    const assessment = await Assessment.findById(
      assessmentId
    ).populate({
      path: "questions.questionId",
      select: "skill topic stage type points",
    });

    if (!assessment) {
      return res.status(404).json({
        success: false,
        message: "Assessment ID does not exist in the database.",
      });
    }

    // 8. Verify assessment ownership
    if (String(assessment.userId) !== String(userId)) {
      return res.status(403).json({
        success: false,
        message:
          "This assessment belongs to a different user.",
      });
    }

    // 9. Verify assessment status
    if (!["completed", "incomplete"].includes(assessment.status)) {
      return res.status(400).json({
        success: false,
        message:
          "Please submit your assessment before creating a journey.",
      });
    }

    // 10. Verify selected skill
    const assessmentSkill = assessment.skill;

    if (
      assessmentSkill &&
      assessmentSkill.trim().toLowerCase() !==
        skill.trim().toLowerCase()
    ) {
      return res.status(400).json({
        success: false,
        message:
          "The selected skill does not match this assessment.",
      });
    }

    // 11. Group evaluated answers by topic
    const topicStats = new Map();

    for (const answer of assessment.questions || []) {
      const question =
        answer.questionId &&
        typeof answer.questionId === "object"
          ? answer.questionId
          : null;

      if (!question) continue;

      const topic = question.topic || question.stage || "General";
      const key = topic.trim();

      if (!topicStats.has(key)) {
        topicStats.set(key, {
          topic: key,
          earned: 0,
          possible: 0,
          evaluatedCount: 0,
        });
      }

      const stats = topicStats.get(key);

      const maxPoints = Number(question.points ?? 1);

      // Do not treat unevaluated answers as incorrect
      if (
        answer.evaluated === true &&
        Number.isFinite(Number(answer.pointsEarned)) &&
        Number.isFinite(maxPoints) &&
        maxPoints > 0
      ) {
        stats.earned += Number(answer.pointsEarned);
        stats.possible += maxPoints;
        stats.evaluatedCount += 1;
      }
    }

    // 12. Generate personalized learning plan
    const learningPlan = Array.from(
      topicStats.values()
    ).map((stats) => {
      if (
        stats.evaluatedCount === 0 ||
        stats.possible === 0
      ) {
        return {
          topic: stats.topic,
          score: null,
          level: "NOT_EVALUATED",
          recommendedFocus:
            "Complete an evaluated task for this topic",
        };
      }

      const score = Math.round(
        (stats.earned / stats.possible) * 100
      );

      let level;
      let recommendedFocus;

      if (score >= 85) {
        level = "STRONG";
        recommendedFocus =
          "Attempt advanced problems and apply the skill";
      } else if (score >= 70) {
        level = "GOOD";
        recommendedFocus =
          "Practice mixed questions to strengthen accuracy";
      } else if (score >= 40) {
        level = "NEEDS_PRACTICE";
        recommendedFocus =
          "Revise concepts and solve guided practice tasks";
      } else {
        level = "WEAK";
        recommendedFocus =
          "Rebuild fundamentals and practise basic tasks";
      }

      return {
        topic: stats.topic,
        score,
        level,
        recommendedFocus,
      };
    });

    // 13. Calculate journey dates
    const startDate = new Date();
    const endDate = new Date(startDate);

    endDate.setDate(
      endDate.getDate() + durationDays
    );

    // 14. Create NEW journey
    // Never update or cancel an existing journey.

   // 14. Create NEW journey
const journey = await Journey.create({
  userId,
  skill: assessmentSkill || skill.trim(),
  assessmentId: assessment._id,
  duration: durationDays,
  learningPlan,
  planGeneratedAt: new Date(),
  status: "active",
  startDate,
  endDate,
});

// 15. Initialize TopicMastery records
try {
  const masteryRecords = learningPlan.map((item) => ({
    userId,
    journeyId: journey._id,
    skill: journey.skill,
    topic: item.topic,
    initialScore: item.score,
    masteryScore: item.score,
    level: item.level,
    totalAttempts: 0,
    correctAttempts: 0,
    totalPointsEarned: 0,
    totalPointsPossible: 0,
    dailyAssessmentCount: 0,
    lastScore: null,
    previousScore: null,
    trend: "NEW",
    lastPracticedAt: null,
    lastUpdatedAt: new Date(),
  }));

  if (masteryRecords.length > 0) {
    await TopicMastery.insertMany(masteryRecords);
  }
} catch (masteryError) {
  // Roll back the newly created journey if initialization fails
  await TopicMastery.deleteMany({ journeyId: journey._id });
     await Journey.deleteOne({ _id: journey._id });

  throw masteryError;
}

await createNotification({
  userId,
  type: "JOURNEY_UPDATE",
  title: "Learning Journey Started",
  message: `Your ${durationDays}-day ${journey.skill} learning journey has been created.`,
  metadata: {
    journeyId: journey._id,
    skill: journey.skill,
    duration: durationDays,
  },
});

  } catch (error) {
    console.error("Journey Save Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while saving journey.",
    });
  
};}


// ==========================================
// GET ACTIVE JOURNEY
// ==========================================

const getJourney = async (req, res) => {
  try {
    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Please log in again.",
      });
    }

    const journey = await Journey.findOne({
      userId,
      status: "active",
    }).sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      journey,
      isLocked: Boolean(journey),
      message: journey
        ? "You already have an active journey."
        : "You can start a new journey.",
    });

  } catch (error) {
    console.error("Get Journey Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching journey.",
    });
  }
};


module.exports = {
  saveJourney,
  getJourney,
};
