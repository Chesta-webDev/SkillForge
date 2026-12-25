// const Journey = require("../models/Journey");
// const Goal = require("../models/Goal");
// const Skill = require("../models/Skill");
// const Assessment = require("../models/Assessment");
// const DailyAssessment = require("../models/DailyAssessment");
// const getDashboard = async (req, res) => {
//   try {
//     const userId = req.user._id;


// const normalizeSkill = (value = "") =>
//   String(value)
//     .trim()
//     .toLowerCase()
//     .replace(/\.js$/i, "")
//     .replace(/\s+/g, "");

// const journey = await Journey.findOne({
//   userId,
//   status: "active",
// })
//   .sort({ updatedAt: -1, createdAt: -1 })
//   .lean();

// const currentSkill = journey?.skill || "";

// const [goal, allSkills, linkedAssessment, allAssessments,DailyAssessment] =

//   await Promise.all([
//     Goal.findOne({ userId }).lean(),

//     Skill.find({ userId }).lean(),

//     journey?.assessmentId
//       ? Assessment.findOne({
//           _id: journey.assessmentId,
//           userId,
//         })
//           .populate({
//             path: "questions.questionId",
//             select: "topic type points skill",
//           })
//           .lean()
//       : Promise.resolve(null),

//     Assessment.find({ userId })
//       .sort({ createdAt: 1 })
//       .populate({
//         path: "questions.questionId",
//         select: "topic type points skill",
//       })
//       .lean(),
//       DailyAssessment.find({
//   userId,
//   journeyId: journey?._id,
//   skill: { $regex: `^${currentSkill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
//   status: "completed",
// })
//   .sort({ createdAt: 1 })
//   .populate({
//     path: "questions.questionId",
//     select: "topic type points skill",
//   })
//   .lean(),
//   ]);
// const dailyAssessments = journey
//   ? await DailyAssessment.find({
//       userId,
//       journeyId: journey._id,
//       status: "completed",
//     }).sort({ completedAt: 1 }).lean()
//   : [];
// const selectedSkill =
//   allSkills.find(
//     (item) =>
//       normalizeSkill(item.skill) === normalizeSkill(currentSkill)
//   ) || null;

// const assessments = allAssessments.filter(
//   (item) =>
//     normalizeSkill(item.skill || "") === normalizeSkill(currentSkill)
// );

// if (
//   linkedAssessment &&
//   !assessments.some(
//     (item) => String(item._id) === String(linkedAssessment._id)
//   )
// ) {
//   assessments.push(linkedAssessment);
// }

// assessments.sort(
//   (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
// );

// const latestAssessment = linkedAssessment ||
//   (assessments.length ? assessments[assessments.length - 1] : null);
// const getAssessmentScore = (assessment) => {
//   const answers = (assessment.questions || []).filter((answer) => {
//     if (answer.questionId) {
//       return answer.evaluated === true ||
//         answer.isCorrect !== undefined && answer.isCorrect !== null;
//     }

//     return answer.pointsEarned !== undefined &&
//       answer.pointsEarned !== null;
//   });

//   if (!answers.length) return null;

//   const earned = answers.reduce(
//     (sum, answer) => sum + Number(answer.pointsEarned || 0),
//     0
//   );

//   const possible = answers.reduce(
//     (sum, answer) => sum + Number(
//       answer.pointsPossible ??
//       answer.questionId?.points ??
//       answer.points ??
//       1
//     ),
//     0
//   );

//   return possible > 0 ? Math.round((earned / possible) * 100) : null;
// };
//     const evaluated = assessments.flatMap((assessment) =>
//       (assessment.questions || []).filter((answer) => answer.evaluated && answer.questionId).map((answer) => ({
//         topic: answer.questionId.topic || "General",
//         pointsEarned: Number(answer.pointsEarned || 0),
//         maxPoints: Math.max(1, Number(answer.questionId.points || 1)),
//         isCorrect: Boolean(answer.isCorrect),
//         date: assessment.completedAt || assessment.createdAt,
//         assessmentId: String(assessment._id),
//       }))
//     );

//     const groupByTopic = new Map();
//     evaluated.forEach((answer) => {
//       const item = groupByTopic.get(answer.topic) || { topic: answer.topic, earned: 0, possible: 0, attempts: 0, correct: 0 };
//       item.earned += answer.pointsEarned;
//       item.possible += answer.maxPoints;
//       item.attempts += 1;
//       if (answer.isCorrect) item.correct += 1;
//       groupByTopic.set(answer.topic, item);
//     });
//     const topicProgress = [...groupByTopic.values()].map((item) => ({
//       topic: item.topic,
//       score: item.possible ? Math.round((item.earned / item.possible) * 100) : null,
//       attempts: item.attempts,
//       correct: item.correct,
//     }));

//     const assessmentScores = assessments.map((assessment) => {
//       const answers = (assessment.questions || []).filter((answer) => answer.evaluated && answer.questionId);
//       const possible = answers.reduce((sum, answer) => sum + Math.max(1, Number(answer.questionId.points || 1)), 0);
//       const earned = answers.reduce((sum, answer) => sum + Number(answer.pointsEarned || 0), 0);
//       return answers.length && possible ? Math.round((earned / possible) * 100) : null;
//     });
//     const scoredAssessments = assessmentScores.filter((score) => score !== null);
//     const initialSkillScore = scoredAssessments.length ? scoredAssessments[0] : null;
//     const currentSkillScore = scoredAssessments.length ? scoredAssessments[scoredAssessments.length - 1] : null;
//     const problemsAttempted = assessments.reduce((sum, assessment) =>
//       sum + (assessment.questions || []).filter((answer) => ["SUBMITTED", "EVALUATED"].includes(answer.status)).length, 0);
//     const problemsSolved = assessments.reduce((sum, assessment) =>
//       sum + (assessment.questions || []).filter((answer) => answer.evaluated && answer.isCorrect).length, 0);

//     const activeDates = new Set();
//     assessments.forEach((assessment) => {
//       const date = assessment.completedAt || assessment.createdAt;
//       if (date) activeDates.add(new Date(date).toISOString().slice(0, 10));
//     });

//     const duration = Number(journey?.duration || 60);
//     const startDate = journey?.startDate ? new Date(journey.startDate) : null;
//     const elapsedDays = startDate ? Math.floor((Date.now() - startDate.getTime()) / 86400000) + 1 : 1;
//     const currentDay = journey ? Math.min(duration, Math.max(1, elapsedDays)) : 1;
//     const pendingAssessments = assessments.filter((assessment) =>
//       (assessment.questions || []).some((answer) => !answer.evaluated && ["SUBMITTED", "NOT_ATTEMPTED"].includes(answer.status))
//     ).length;

//     const sortedTopics = [...topicProgress].sort((a, b) => (a.score ?? 101) - (b.score ?? 101));
//     return res.json({
//       success: true,
//       dashboard: {
//         user: { name: req.user.name, role: req.user.role },
//         journey: journey ? { ...journey, duration, currentDay } : null,
//         goal: goal ? { goal: goal.goal, reason: goal.reason, target: goal.target } : null,
//         selectedSkill: selectedSkill ? { skill: selectedSkill.skill, topics: selectedSkill.topics || [] } : null,
//         hasInitialAssessment: assessments.length > 0,
//         latestAssessment: latestAssessment ? {
//           id: String(latestAssessment._id),
//           skill: latestAssessment.skill,
//           status: latestAssessment.status,
//           completedAt: latestAssessment.completedAt,
//           createdAt: latestAssessment.createdAt,
//           totalQuestions: latestAssessment.totalQuestions || (latestAssessment.questions || []).length,
//           evaluationStatus: (latestAssessment.questions || []).some((answer) => !answer.evaluated) ? "PENDING" : "EVALUATED",
//         } : null,
//         evaluationPending: pendingAssessments > 0,
//         initialSkillScore,
//         currentSkillScore,
//         scoredAssessmentCount: scoredAssessments.length,
//         topicProgress: sortedTopics,
//         recommendedTopic: sortedTopics[0]?.topic || (selectedSkill?.topics || [])[0] || null,
//         problemsAttempted,
//         problemsSolved,
//         assessmentsSubmitted: assessments.filter((assessment) => assessment.status !== "in-progress").length,
//         daysActive: activeDates.size,
//         hintsUsed: null,
//         independentSolves: null,
//         evaluatedResponses: evaluated.length,
//       },
//     });
//   } catch (error) {
//     console.error("Dashboard aggregation error:", error);
//     return res.status(500).json({ success: false, message: "Unable to build your dashboard." });
//   }
// };

// module.exports = { getDashboard };


const Journey = require("../models/Journey");
const Goal = require("../models/Goal");
const Skill = require("../models/Skill");
const Assessment = require("../models/Assessment");
const DailyAssessment = require("../models/DailyAssessment");

// Normalize skill names so "Express.js", "express js" etc.
// can be compared more reliably.
const normalizeSkill = (value = "") =>
  String(value)
    .trim()
    .toLowerCase()
    .replace(/\.js\b/g, "")
    .replace(/[^a-z0-9]/g, "");

const getAnswerMaxPoints = (answer) =>
  Math.max(
    1,
    Number(
      answer?.maxPoints ??
      answer?.questionId?.points ??
      answer?.pointsPossible ??
      1
    )
  );
const getAnswerEarnedPoints = (answer) =>
  Math.max(0, Number(answer?.pointsEarned ?? 0));

const calculatePercentage = (earned, possible) =>
  possible > 0
    ? Math.round((earned / possible) * 100)
    : null;

const getDateKey = (value) => {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return null;

  return date.toISOString().slice(0, 10);
};

const getAssessmentPercentage = (assessment) => {
  const answers = (assessment.questions || []).filter((answer) => {
    // Initial assessment answers must be evaluated.
    // Daily assessment answers are scored when completed.
    if (assessment.source === "daily") return true;

    return answer.evaluated && answer.questionId;
  });

  if (!answers.length) return null;

  let earned = 0;
  let possible = 0;

  for (const answer of answers) {
    earned += getAnswerEarnedPoints(answer);
    possible += getAnswerMaxPoints(answer);
  }

  return calculatePercentage(earned, possible);
};

async function getDashboard(req, res) {
  try {
    const userId = req.user._id;

    // 1. Find the user's latest active journey.
    const journey = await Journey.findOne({
      userId,
      status: "active",
    })
      .sort({ updatedAt: -1, createdAt: -1 })
      .lean();

    const currentSkill = journey?.skill || "";
    const normalizedCurrentSkill = normalizeSkill(currentSkill);

    // 2. Fetch the data required by the dashboard.
    const [goal, userSkills, linkedAssessment, allAssessments] =
      await Promise.all([
        Goal.findOne({ userId }).sort({ updatedAt: -1 }).lean(),

        Skill.find({ userId }).lean(),

        journey?.assessmentId
          ? Assessment.findById(journey.assessmentId)
              .populate(
                "questions.questionId",
                "topic type points skill"
              )
              .lean()
          : Promise.resolve(null),

        Assessment.find({ userId })
          .populate(
            "questions.questionId",
            "topic type points skill"
          )
          .sort({ createdAt: 1 })
          .lean(),
      ]);

    const selectedSkill =
      userSkills.find(
        (skill) =>
          normalizeSkill(skill.name || skill.skill) ===
          normalizedCurrentSkill
      ) || null;

    // 3. Keep initial assessments limited to the active journey's skill.
    const initialAssessments = allAssessments.filter(
      (assessment) =>
        normalizeSkill(assessment.skill) === normalizedCurrentSkill
    );

    if (
      linkedAssessment &&
      normalizeSkill(linkedAssessment.skill) === normalizedCurrentSkill &&
      !initialAssessments.some(
        (assessment) =>
          String(assessment._id) === String(linkedAssessment._id)
      )
    ) {
      initialAssessments.push(linkedAssessment);
    }

    initialAssessments.sort(
      (a, b) =>
        new Date(a.createdAt || 0) - new Date(b.createdAt || 0)
    );

    const latestAssessment =
      linkedAssessment ||
      initialAssessments[initialAssessments.length - 1] ||
      null;

    // 4. Fetch completed daily assessments for this active journey.
    const dailyAssessments = journey
      ? await DailyAssessment.find({
          userId,
          journeyId: journey._id,
          status: "completed",
          skill: currentSkill,
        })
          .sort({ completedAt: 1, createdAt: 1 })
          .lean()
      : [];

    // 5. Convert evaluated initial-assessment answers into a common format.
    const evaluated = initialAssessments.flatMap((assessment) =>
      (assessment.questions || [])
        .filter((answer) => answer.evaluated && answer.questionId)
        .map((answer) => ({
          topic: answer.questionId.topic || "General",
          pointsEarned: getAnswerEarnedPoints(answer),
          maxPoints: getAnswerMaxPoints(answer),
          isCorrect: Boolean(answer.isCorrect),
          date: assessment.completedAt || assessment.createdAt,
          assessmentId: String(assessment._id),
          source: "initial",
        }))
    );

    // 6. Convert daily-assessment answers into the same format.
    const dailyEvaluated = dailyAssessments.flatMap((assessment) =>
      (assessment.questions || []).map((answer) => ({
        topic: answer.topic || "General",
        pointsEarned: getAnswerEarnedPoints(answer),
        maxPoints: Math.max(1, Number(answer.pointsPossible || 1)),
        isCorrect: Boolean(answer.isCorrect),
        date: assessment.completedAt || assessment.createdAt,
        assessmentId: String(assessment._id),
        dayNumber: assessment.dayNumber,
        source: "daily",
      }))
    );

    // Combined evidence for topic mastery and performance metrics.
    const allEvaluated = [...evaluated, ...dailyEvaluated];

    // 7. Calculate topic mastery using both assessment types.
    const topicMap = new Map();

    for (const answer of allEvaluated) {
      const topic = answer.topic || "General";

      if (!topicMap.has(topic)) {
        topicMap.set(topic, {
          topic,
          earned: 0,
          possible: 0,
          attempted: 0,
          solved: 0,
        });
      }

      const entry = topicMap.get(topic);

      entry.earned += answer.pointsEarned;
      entry.possible += answer.maxPoints;
      entry.attempted += 1;

      if (answer.isCorrect) {
        entry.solved += 1;
      }
    }

    const topicProgress = [...topicMap.values()]
      .map((entry) => ({
        topic: entry.topic,
        score: calculatePercentage(entry.earned, entry.possible),
        pointsEarned: entry.earned,
        pointsPossible: entry.possible,
        attempted: entry.attempted,
        solved: entry.solved,
      }))
      .sort((a, b) => (a.score ?? 0) - (b.score ?? 0));

    const recommendedTopic =
      topicProgress.find(
        (topic) => topic.score !== null && topic.score < 80
      )?.topic ||
      topicProgress[0]?.topic ||
      null;

    // 8. Calculate scored initial assessments.
    const initialScores = initialAssessments
      .map((assessment) => ({
        id: String(assessment._id),
        date: assessment.completedAt || assessment.createdAt,
        score: getAssessmentPercentage({
          ...assessment,
          source: "initial",
        }),
        source: "initial",
      }))
      .filter((item) => item.score !== null)
      .sort(
        (a, b) =>
          new Date(a.date || 0) - new Date(b.date || 0)
      );

    // 9. Calculate daily-assessment scores.
    const dailyScores = dailyAssessments
      .map((assessment) => ({
        id: String(assessment._id),
        date: assessment.completedAt || assessment.createdAt,
        score: getAssessmentPercentage({
          ...assessment,
          source: "daily",
        }),
        source: "daily",
      }))
      .filter((item) => item.score !== null)
      .sort(
        (a, b) =>
          new Date(a.date || 0) - new Date(b.date || 0)
      );

    // Merge both score timelines.
    const combinedScores = [...initialScores, ...dailyScores].sort(
      (a, b) =>
        new Date(a.date || 0) - new Date(b.date || 0)
    );

    // The first scored initial assessment is the true baseline.
    const initialSkillScore = initialScores.length
      ? initialScores[0].score
      : null;

    // The most recent scored assessment becomes the current score.
    const currentSkillScore = combinedScores.length
      ? combinedScores[combinedScores.length - 1].score
      : null;

    const scoredAssessmentCount = combinedScores.length;

    // 10. Count attempted and correctly solved questions.
    const initialAttempted = initialAssessments.reduce(
      (total, assessment) =>
        total +
        (assessment.questions || []).filter((answer) => {
          const status = String(answer.status || "").toUpperCase();

          return (
            status === "SUBMITTED" ||
            status === "EVALUATED" ||
            answer.evaluated
          );
        }).length,
      0
    );

    const dailyAttempted = dailyAssessments.reduce(
      (total, assessment) =>
        total + (assessment.questions || []).length,
      0
    );

    const problemsAttempted = initialAttempted + dailyAttempted;

    const problemsSolved = allEvaluated.filter(
      (answer) => answer.isCorrect
    ).length;

    // 11. Count submitted assessments.
    const submittedInitialCount = initialAssessments.filter(
      (assessment) =>
        ["SUBMITTED", "COMPLETED", "EVALUATED"].includes(
          String(assessment.status || "").toUpperCase()
        ) ||
        Boolean(assessment.completedAt)
    ).length;

    const assessmentsSubmitted =
      submittedInitialCount + dailyAssessments.length;

    // 12. Count unique active days across both assessment types.
    const activeDates = new Set();

    for (const assessment of initialAssessments) {
      const dateKey = getDateKey(
        assessment.completedAt || assessment.createdAt
      );

      if (dateKey) activeDates.add(dateKey);
    }

    for (const assessment of dailyAssessments) {
      const dateKey = getDateKey(
        assessment.completedAt || assessment.createdAt
      );

      if (dateKey) activeDates.add(dateKey);
    }

    const daysActive = activeDates.size;

    // 13. Calculate journey progress.
    const duration = Number(journey?.duration || 60);

    const startDate = journey?.createdAt
      ? new Date(journey.createdAt)
      : null;

    const elapsedDays = startDate
      ? Math.floor(
          (Date.now() - startDate.getTime()) / (1000 * 60 * 60 * 24)
        )
      : 0;

    const currentDay = journey
      ? Math.min(duration, Math.max(1, elapsedDays + 1))
      : 1;

    // 14. Check whether initial assessment evaluation is pending.
    const evaluationPending = initialAssessments.some(
      (assessment) =>
        !assessment.completedAt &&
        (assessment.questions || []).some(
          (answer) =>
            answer.status === "SUBMITTED" && !answer.evaluated
        )
    );

    // 15. Preserve the dashboard response shape used by the frontend.
    return res.status(200).json({
      success: true,
      dashboard: {
        user: {
          _id: req.user._id,
          name: req.user.name,
          email: req.user.email,
        },

        journey: journey
          ? {
              ...journey,
              currentDay,
              duration,
              startDate: journey.createdAt || null,
            }
          : null,

        goal: goal || null,
        selectedSkill,
        hasInitialAssessment: initialAssessments.length > 0,
        latestAssessment,
        evaluationPending,

        initialSkillScore,
        currentSkillScore,
        scoredAssessmentCount,

        topicProgress,
        recommendedTopic,

        problemsAttempted,
        problemsSolved,
        assessmentsSubmitted,
        daysActive,

        // These remain null until the app records these metrics.
        hintsUsed: null,
        independentSolves: null,

        // Evidence from both initial and daily assessments.
        evaluatedResponses: allEvaluated,

        // Useful for future score graphs and journey timelines.
        assessmentHistory: combinedScores,

        dailyAssessmentCount: dailyAssessments.length,
      },
    });
  } catch (error) {
    console.error("Dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to build your dashboard.",
    });
  }
}

module.exports = { getDashboard };
