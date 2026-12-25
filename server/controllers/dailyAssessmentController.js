// const Journey = require("../models/Journey");
// const Skill = require("../models/Skill");
// const DailyQuestion = require("../models/DailyQuestion");
// const DailyAssessment = require("../models/DailyAssessment");
// const TopicMastery = require("../models/TopicMastery");
const { createNotification } = require("../services/notificationService");
// const dateKey = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;
// const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// async function syncTopicMastery(userId, journeyId, skill) {
//   const completedAssessments = await DailyAssessment.find({
//     userId,
//     journeyId,
//     status: "completed",
//   })
//     .sort({ completedAt: 1 })
//     .lean();

//   const topicHistory = new Map();

//   for (const assessment of completedAssessments) {
//     const dailyTopics = new Map();

//     for (const answer of assessment.questions || []) {
//       const topic = String(answer.topic || "General").trim();

//       if (!dailyTopics.has(topic)) {
//         dailyTopics.set(topic, {
//           earned: 0,
//           possible: 0,
//           attempts: 0,
//           correct: 0,
//         });
//       }

//       const stats = dailyTopics.get(topic);

//       stats.earned += Number(answer.pointsEarned || 0);
//       stats.possible += Number(answer.pointsPossible || 0);
//       stats.attempts += 1;

//       if (answer.isCorrect) {
//         stats.correct += 1;
//       }
//     }

//     for (const [topic, stats] of dailyTopics) {
//       if (!topicHistory.has(topic)) {
//         topicHistory.set(topic, {
//           totalEarned: 0,
//           totalPossible: 0,
//           totalAttempts: 0,
//           correctAttempts: 0,
//           dailyScores: [],
//         });
//       }

//       const history = topicHistory.get(topic);

//       history.totalEarned += stats.earned;
//       history.totalPossible += stats.possible;
//       history.totalAttempts += stats.attempts;
//       history.correctAttempts += stats.correct;

//       const dailyScore = stats.possible
//         ? Math.round((stats.earned / stats.possible) * 100)
//         : 0;

//       history.dailyScores.push(dailyScore);
//     }
//   }

//   const operations = [];

//   for (const [topic, history] of topicHistory) {
//     const masteryScore = history.totalPossible
//       ? Math.round(
//           (history.totalEarned / history.totalPossible) * 100
//         )
//       : null;

//     const scores = history.dailyScores;
//     const lastScore = scores[scores.length - 1] ?? null;
//     const previousScore =
//       scores.length > 1 ? scores[scores.length - 2] : null;

//     let level = "NOT_EVALUATED";

//     if (masteryScore !== null) {
//       if (masteryScore >= 85) level = "STRONG";
//       else if (masteryScore >= 70) level = "GOOD";
//       else if (masteryScore >= 40) level = "NEEDS_PRACTICE";
//       else level = "WEAK";
//     }

//     let trend = "NEW";

//     if (previousScore !== null && lastScore !== null) {
//       const difference = lastScore - previousScore;

//       if (difference > 5) trend = "IMPROVING";
//       else if (difference < -5) trend = "DECLINING";
//       else trend = "STABLE";
//     }

//     operations.push({
//       updateOne: {
//         filter: { userId, journeyId, skill, topic },
//         update: {
//           $set: {
//             masteryScore,
//             level,
//             totalAttempts: history.totalAttempts,
//             correctAttempts: history.correctAttempts,
//             totalPointsEarned: history.totalEarned,
//             totalPointsPossible: history.totalPossible,
//             dailyAssessmentCount: scores.length,
//             lastScore,
//             previousScore,
//             trend,
//             lastPracticedAt: new Date(),
//             lastUpdatedAt: new Date(),
//           },
//         },
//         upsert: true,
//       },
//     });
//   }

//   if (operations.length > 0) {
//     await TopicMastery.bulkWrite(operations);
//   }
// }

// const publicAssessment = (assessment) => ({
//   id: String(assessment._id), skill: assessment.skill, dayNumber: assessment.dayNumber,
//   difficulty: assessment.difficulty, status: assessment.status, score: assessment.score,
//   correctCount: assessment.correctCount, totalQuestions: assessment.questions.length,
//   questions: assessment.questions.map((answer, index) => ({
//     questionId: String(answer.questionId?._id || answer.questionId),
//     number: index + 1, topic: answer.topic, difficulty: answer.difficulty,
//     question: answer.questionId?.question || "", code: answer.questionId?.code || "",
//     options: answer.questionId?.options || [],
//     selectedAnswer: answer.selectedAnswer,
//     isCorrect: assessment.status === "completed" ? answer.isCorrect : undefined,
//   })),
// });

// async function getOrCreateToday(userId) {
//   const journey = await Journey.findOne({ userId, status: "active" }).sort({ createdAt: -1 });
//  console.log(
//   "JOURNEY LEARNING PLAN:",
//   JSON.stringify(journey?.learningPlan, null, 2)
// );
//  if (!journey) return { journey: null, assessment: null };
//   const today = new Date();
//   const dayNumber = Math.min(Number(journey.duration || 1), Math.max(1, Math.floor((today - new Date(journey.startDate || today)) / 86400000) + 1));
//   const key = dateKey(today);
//   let assessment = await DailyAssessment.findOne({ userId, journeyId: journey._id, dateKey: key }).populate("questions.questionId", "question code options");
//   if (assessment) return { journey, assessment };

//   const skillDoc = await Skill.findOne({ userId }).lean();
//   const skill = skillDoc?.skill;
//   if (!skill) throw Object.assign(new Error("Choose a skill before starting daily practice."), { statusCode: 400 });

//   const previous = await DailyAssessment.find({ userId, journeyId: journey._id, status: "completed" }).sort({ completedAt: -1 }).limit(1).lean();
//   const lastScore = previous[0]?.score;
//   const difficulty = lastScore == null ? "EASY" : lastScore < 50 ? "EASY" : lastScore < 80 ? "MEDIUM" : "HARD";
//   const history = await DailyAssessment.find({ userId, journeyId: journey._id }).select("questions.questionId").lean();
//   const seen = [...new Set(history.flatMap((item) => item.questions.map((q) => String(q.questionId))))];
// const normalizedSkill = String(skill)
//   .trim()
//   .replace(/\.js$/i, "");

// const baseMatch = {
//   status: "PUBLISHED",
//   skill: {
//     $regex: `^${escapeRegex(normalizedSkill)}(?:\\.js)?$`,
//     $options: "i",
//   },
// }; 
//   const unusedFilter = seen.length ? { _id: { $nin: seen } } : {};
//   let candidates = await DailyQuestion.find({ ...baseMatch, ...unusedFilter, difficulty }).lean();
//   if (candidates.length < 5) candidates = await DailyQuestion.find({ ...baseMatch, ...unusedFilter }).lean();
//   // If the bank is exhausted, recycle only after all unseen questions have been used.
//   if (!candidates.length) candidates = await DailyQuestion.find(baseMatch).lean();
//   if (!candidates.length) throw Object.assign(new Error(`No questions found for ${skill}. Add questions to the question bank first.`), { statusCode: 404 });

//   // Mix topics and difficulties; cap the daily set at five questions.
//   candidates.sort(() => Math.random() - 0.5);
//   const selected = candidates.slice(0, Math.min(5, candidates.length));
//   const docs = selected.map((q) => ({ questionId: q._id, selectedAnswer: null, isCorrect: false, pointsEarned: 0, pointsPossible: Math.max(1, Number(q.points || 1)), topic: q.topic, difficulty: q.difficulty }));
//   try {
//     assessment = await DailyAssessment.create({ userId, journeyId: journey._id, skill, dayNumber, dateKey: key, difficulty, questions: docs });
//   } catch (error) {
//     if (error.code !== 11000) throw error;
//     assessment = await DailyAssessment.findOne({ userId, journeyId: journey._id, dateKey: key });
//   }
//   assessment = await DailyAssessment.findById(assessment._id).populate("questions.questionId", "question code options");
//   return { journey, assessment };
// }

// const getToday = async (req, res) => {
//   try {
//     const { journey, assessment } = await getOrCreateToday(req.user._id);
//     if (!journey) return res.status(200).json({ success: true, journey: null, assessment: null, message: "Start a journey to unlock daily practice." });
//     return res.json({ success: true, journey: { duration: journey.duration, startDate: journey.startDate }, assessment: publicAssessment(assessment) });
//   } catch (error) {
//     console.error("Daily assessment load error:", error);
//     return res.status(error.statusCode || 500).json({ success: false, message: error.message || "Could not load today's practice." });
//   }
// };

// const submitToday = async (req, res) => {
//   try {
//     const { assessmentId, answers } = req.body;
//     if (!assessmentId || !Array.isArray(answers)) return res.status(400).json({ success: false, message: "assessmentId and answers are required." });
//     const assessment = await DailyAssessment.findOne({ _id: assessmentId, userId: req.user._id });
//     if (!assessment) return res.status(404).json({ success: false, message: "Daily assessment not found." });
//     if (assessment.status === "completed") return res.status(409).json({ success: false, message: "Today's assessment is already submitted.", assessmentId: assessment._id });
//     const incoming = new Map(answers.map((a) => [String(a.questionId), Number(a.selectedAnswer)]));
//     const questionIds = assessment.questions.map((a) => a.questionId);
//     const questions = await DailyQuestion.find({ _id: { $in: questionIds } }).lean();
//     const questionMap = new Map(questions.map((q) => [String(q._id), q]));
//     let earned = 0, possible = 0, correctCount = 0;
//     for (const answer of assessment.questions) {
//       const q = questionMap.get(String(answer.questionId));
//       if (!q) continue;
//       const selected = incoming.get(String(answer.questionId));
//       answer.selectedAnswer = Number.isInteger(selected) && selected >= 0 && selected < (q.options || []).length ? selected : null;
//       answer.isCorrect = answer.selectedAnswer !== null && answer.selectedAnswer === Number(q.correctAnswer);
//       answer.pointsPossible = Math.max(1, Number(q.points || 1));
//       answer.pointsEarned = answer.isCorrect ? answer.pointsPossible : 0;
//       earned += answer.pointsEarned; possible += answer.pointsPossible;
//       if (answer.isCorrect) correctCount++;
//     }
//     assessment.score = possible ? Math.round((earned / possible) * 100) : 0;
//     assessment.correctCount = correctCount;
//     assessment.status = "completed";
//     assessment.completedAt = new Date();
//     await assessment.save();
//     const journey = await Journey.findById(assessment.journeyId);

// if (journey) {
//   try {
//     await syncTopicMastery(
//       req.user._id,
//       journey._id,
//       journey.skill
//     );
//   } catch (masteryError) {
//     console.error(
//       "TopicMastery sync error:",
//       masteryError
//     );
//   }
// }
//     return res.json({ success: true, assessmentId: String(assessment._id), score: assessment.score, correctCount, totalQuestions: assessment.questions.length, message: "Daily practice evaluated and saved." });
//   } catch (error) {
//     console.error("Daily assessment submit error:", error);
//     return res.status(500).json({ success: false, message: "Could not evaluate today's answers." });
//   }
// };

// const getResult = async (req, res) => {
//   try {
//     const filter = { userId: req.user._id, status: "completed" };
//     if (req.query.assessmentId) filter._id = req.query.assessmentId;
//     const assessment = await DailyAssessment.findOne(filter).sort({ completedAt: -1 }).populate("questions.questionId", "question code options correctAnswer");
//     if (!assessment) return res.status(404).json({ success: false, message: "No completed daily result found yet." });
//     const previous = await DailyAssessment.find({ userId: req.user._id, journeyId: assessment.journeyId, status: "completed", completedAt: { $lt: assessment.completedAt } }).sort({ completedAt: -1 }).limit(1).lean();
//     const previousScore = previous[0]?.score ?? null;
//     const difference = previousScore == null ? null : assessment.score - previousScore;
//     const nextDifficulty = assessment.score < 50 ? "EASY" : assessment.score < 80 ? "MEDIUM" : "HARD";
//     return res.json({ success: true, result: {
//       id: String(assessment._id), skill: assessment.skill, dayNumber: assessment.dayNumber,
//       score: assessment.score, correctCount: assessment.correctCount, totalQuestions: assessment.questions.length,
//       completedAt: assessment.completedAt, difficulty: assessment.difficulty, previousScore,
//       scoreChange: difference, nextDifficulty,
//       message: previousScore == null ? "Your daily baseline is saved. Tomorrow's practice will adapt to this result." : difference > 0 ? "You improved compared with your previous daily assessment. Let's build on that progress." : difference === 0 ? "Your score is steady. Focused practice will help strengthen these topics." : "This result shows which topics need more practice. Tomorrow's questions will target your current level.",
//       answers: assessment.questions.map((a) => ({ question: a.questionId?.question || "", topic: a.topic, difficulty: a.difficulty, options: a.questionId?.options || [], selectedAnswer: a.selectedAnswer, correctAnswer: a.questionId?.correctAnswer ?? null, isCorrect: a.isCorrect, pointsEarned: a.pointsEarned, pointsPossible: a.pointsPossible })),
//     } });
//   } catch (error) {
//     console.error("Daily result error:", error);
//     return res.status(500).json({ success: false, message: "Could not load daily result." });
//   }
// };

// module.exports = { getToday, submitToday, getResult };

const Journey = require("../models/Journey");
const Skill = require("../models/Skill");
const DailyQuestion = require("../models/DailyQuestion");
const DailyAssessment = require("../models/DailyAssessment");
const TopicMastery = require("../models/TopicMastery");


const {
  getEvaluator,
} = require("../services/evaluators/evaluatorRegistry");

const REQUIRED_QUESTIONS = {
  MCQ: 2,
  CODING: 2,
  DEBUG: 1,
};

const dateKey = (date = new Date()) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const normalizeQuestionType = (type) =>
  type === "CONCEPT" ? "MCQ" : type;

const shuffle = (items) =>
  [...items].sort(() => Math.random() - 0.5);

const normalizeSkill = (skill) => {
  const normalized = String(skill).trim().replace(/\.js$/i, "");

  if (/^(cpp|c\+\+)$/i.test(normalized)) {
    return "C++";
  }

  return normalized;
};
const isEvaluatorAvailable = (evaluatorName) => {
  try {
    getEvaluator(evaluatorName);
    return true;
  } catch {
    return false;
  }
};
async function syncTopicMastery(userId, journeyId, skill) {
  const completedAssessments = await DailyAssessment.find({
    userId,
    journeyId,
    status: "completed",
  })
    .sort({ completedAt: 1 })
    .lean();

  const topicHistory = new Map();

  for (const assessment of completedAssessments) {
    const dailyTopics = new Map();

    for (const answer of assessment.questions || []) {
      const topic = String(answer.topic || "General").trim();

      if (!dailyTopics.has(topic)) {
        dailyTopics.set(topic, {
          earned: 0,
          possible: 0,
          attempts: 0,
          correct: 0,
        });
      }

      const stats = dailyTopics.get(topic);

      stats.earned += Number(answer.pointsEarned || 0);
      stats.possible += Number(answer.pointsPossible || 0);
      stats.attempts += 1;

      if (answer.isCorrect) stats.correct += 1;
    }

    for (const [topic, stats] of dailyTopics) {
      if (!topicHistory.has(topic)) {
        topicHistory.set(topic, {
          totalEarned: 0,
          totalPossible: 0,
          totalAttempts: 0,
          correctAttempts: 0,
          dailyScores: [],
        });
      }

      const history = topicHistory.get(topic);

      history.totalEarned += stats.earned;
      history.totalPossible += stats.possible;
      history.totalAttempts += stats.attempts;
      history.correctAttempts += stats.correct;

      history.dailyScores.push(
        stats.possible
          ? Math.round((stats.earned / stats.possible) * 100)
          : 0
      );
    }
  }

  const operations = [];

  for (const [topic, history] of topicHistory) {
    const masteryScore = history.totalPossible
      ? Math.round(
          (history.totalEarned / history.totalPossible) * 100
        )
      : null;

    const scores = history.dailyScores;
    const lastScore = scores[scores.length - 1] ?? null;
    const previousScore =
      scores.length > 1 ? scores[scores.length - 2] : null;

    let level = "NOT_EVALUATED";

    if (masteryScore !== null) {
      if (masteryScore >= 85) level = "STRONG";
      else if (masteryScore >= 70) level = "GOOD";
      else if (masteryScore >= 40) level = "NEEDS_PRACTICE";
      else level = "WEAK";
    }

    let trend = "NEW";

    if (previousScore !== null && lastScore !== null) {
      const difference = lastScore - previousScore;

      if (difference > 5) trend = "IMPROVING";
      else if (difference < -5) trend = "DECLINING";
      else trend = "STABLE";
    }

    operations.push({
      updateOne: {
        filter: { userId, journeyId, skill, topic },
        update: {
          $set: {
            masteryScore,
            level,
            totalAttempts: history.totalAttempts,
            correctAttempts: history.correctAttempts,
            totalPointsEarned: history.totalEarned,
            totalPointsPossible: history.totalPossible,
            dailyAssessmentCount: scores.length,
            lastScore,
            previousScore,
            trend,
           lastPracticedAt:
  completedAssessments[completedAssessments.length - 1]?.completedAt || new Date(),
            lastUpdatedAt: new Date(),
          },
        },
        upsert: true,
      },
    });
  }

  if (operations.length) {
    await TopicMastery.bulkWrite(operations);
  }
}

function publicAssessment(assessment) {
  return {
    id: String(assessment._id),
    skill: assessment.skill,
    dayNumber: assessment.dayNumber,
    difficulty: assessment.difficulty,
    status: assessment.status,
    score: assessment.score,
    correctCount: assessment.correctCount,
    totalQuestions: assessment.questions.length,

    questions: assessment.questions.map((answer, index) => {
      const question = answer.questionId;
      const type = normalizeQuestionType(
        answer.questionType || question?.type || "CONCEPT"
      );

      return {
        questionId: String(question?._id || answer.questionId),
        number: index + 1,
        type,
        topic: answer.topic,
        subtopic: question?.subtopic || "",
        difficulty: answer.difficulty,
        question: question?.question || "",
        code: question?.code || "",
        starterCode: question?.starterCode || "",
        options: type === "MCQ" ? question?.options || [] : [],
        evaluator: question?.evaluator || "MCQ",
        supportedLanguages: question?.supportedLanguages || [],
        selectedAnswer: answer.selectedAnswer,
        submittedCode: answer.submittedCode || "",
        language: answer.language || "",
        isCorrect:
          assessment.status === "completed"
            ? answer.isCorrect
            : undefined,
        feedback:
          assessment.status === "completed"
            ? answer.feedback
            : undefined,
        testCasesPassed:
          assessment.status === "completed"
            ? answer.testCasesPassed
            : undefined,
        totalTestCases:
          assessment.status === "completed"
            ? answer.totalTestCases
            : undefined,
      };
    }),
  };
}

async function selectQuestions(skill, seenIds, difficulty) {
  const normalized = normalizeSkill(skill);

  const baseMatch = {
    status: "PUBLISHED",
    skill: {
      $regex: `^${escapeRegex(normalized)}(?:\\.js)?$`,
      $options: "i",
    },
  };

  const selected = [];

  for (const [type, requiredCount] of Object.entries(
    REQUIRED_QUESTIONS
  )) {
    const typeFilter =
      type === "MCQ"
        ? { type: { $in: ["MCQ", "CONCEPT"] } }
        : { type };

const validQuestions = (questions) =>
  questions.filter((question) => {
    const normalizedType = normalizeQuestionType(question.type);

    if (normalizedType !== type) return false;

    // MCQ evaluation remains unchanged.
    if (type === "MCQ") {
      return (
        Number.isInteger(Number(question.correctAnswer)) &&
        question.correctAnswer !== null &&
        (question.options || []).length >= 2
      );
    }

    // Coding and Debug questions need a registered evaluator.
    if (!isEvaluatorAvailable(question.evaluator)) {
      return false;
    }

    // Judge0-specific requirements.
    if (question.evaluator === "JUDGE0") {
      return (
        Array.isArray(question.testCases) &&
        question.testCases.length > 0 &&
        Array.isArray(question.supportedLanguages) &&
        question.supportedLanguages.length > 0
      );
    }

    return true;
  });

    const unseenFilter = seenIds.length
      ? { _id: { $nin: seenIds } }
      : {};

    let candidates = await DailyQuestion.find({
      ...baseMatch,
      ...typeFilter,
      ...unseenFilter,
      difficulty,
    }).lean();

    candidates = validQuestions(candidates);

    if (candidates.length < requiredCount) {
      let additional = await DailyQuestion.find({
        ...baseMatch,
        ...typeFilter,
        ...unseenFilter,
      }).lean();

      additional = validQuestions(additional);
      candidates = additional;
    }

    // Recycle only after all valid questions of this type are used.
   
// Recycle questions when unseen questions are insufficient.
if (candidates.length < requiredCount) {
  candidates = await DailyQuestion.find({
    ...baseMatch,
    ...typeFilter,
  }).lean();

  candidates = validQuestions(candidates);
}


    if (candidates.length < requiredCount) {
      throw Object.assign(
        new Error(
          `${skill} ke liye ${type} questions insufficient hain. Required: ${requiredCount}, available: ${candidates.length}.`
        ),
        { statusCode: 400 }
      );
    }

    selected.push(...shuffle(candidates).slice(0, requiredCount));
  }

  return shuffle(selected);
}

async function getOrCreateToday(userId) {
  const journey = await Journey.findOne({
    userId,
    status: "active",
  }).sort({ createdAt: -1 });

  if (!journey) {
    return { journey: null, assessment: null };
  }

  const today = new Date();

  const dayNumber = Math.min(
    Number(journey.duration || 1),
    Math.max(
      1,
      Math.floor(
        (today - new Date(journey.startDate || today)) / 86400000
      ) + 1
    )
  );

  const key = dateKey(today);

  let assessment = await DailyAssessment.findOne({
    userId,
    journeyId: journey._id,
    dateKey: key,
  }).populate(
    "questions.questionId",
    "question code options type subtopic starterCode evaluator supportedLanguages"
  );

  if (assessment) {
    return { journey, assessment };
  }

  const skillDoc = await Skill.findOne({ userId }).lean();
  const skill = skillDoc?.skill;

  if (!skill) {
    throw Object.assign(
      new Error("Choose a skill before starting daily practice."),
      { statusCode: 400 }
    );
  }

  const previous = await DailyAssessment.find({
    userId,
    journeyId: journey._id,
    status: "completed",
  })
    .sort({ completedAt: -1 })
    .limit(1)
    .lean();

  const lastScore = previous[0]?.score;

  const difficulty =
    lastScore == null
      ? "EASY"
      : lastScore < 50
        ? "EASY"
        : lastScore < 80
          ? "MEDIUM"
          : "HARD";

  const history = await DailyAssessment.find({
    userId,
    journeyId: journey._id,
  })
    .select("questions.questionId")
    .lean();

  const seen = [
    ...new Set(
      history.flatMap((item) =>
        item.questions.map((question) =>
          String(question.questionId)
        )
      )
    ),
  ];

  const selected = await selectQuestions(skill, seen, difficulty);

  const docs = selected.map((question) => ({
    questionId: question._id,
    questionType: normalizeQuestionType(question.type),
    selectedAnswer: null,
    submittedCode: "",
    language: "",
    submittedAnswer: null,
    isCorrect: false,
    evaluationStatus: "PENDING",
    testCasesPassed: 0,
    totalTestCases: 0,
    feedback: "",
    pointsEarned: 0,
    pointsPossible: Math.max(1, Number(question.points || 1)),
    topic: question.topic,
    difficulty: question.difficulty,
  }));

  try {
    assessment = await DailyAssessment.create({
      userId,
      journeyId: journey._id,
      skill,
      dayNumber,
      dateKey: key,
      difficulty,
      questions: docs,
    });
  } catch (error) {
    if (error.code !== 11000) throw error;

    assessment = await DailyAssessment.findOne({
      userId,
      journeyId: journey._id,
      dateKey: key,
    });
  }

  assessment = await DailyAssessment.findById(
    assessment._id
  ).populate(
    "questions.questionId",
    "question code options type subtopic starterCode evaluator supportedLanguages"
  );

  return { journey, assessment };
}

const getToday = async (req, res) => {
  try {
    const { journey, assessment } = await getOrCreateToday(
      req.user._id
    );

    if (!journey) {
      return res.status(200).json({
        success: true,
        journey: null,
        assessment: null,
        message: "Start a journey to unlock daily practice.",
      });
    }

    return res.json({
      success: true,
      journey: {
        duration: journey.duration,
        startDate: journey.startDate,
      },
      assessment: publicAssessment(assessment),
    });
  } catch (error) {
    console.error("Daily assessment load error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message:
        error.message || "Could not load today's practice.",
    });
  }
};

const submitToday = async (req, res) => {
  try {
    const { assessmentId, answers } = req.body;

    if (!assessmentId || !Array.isArray(answers)) {
      return res.status(400).json({
        success: false,
        message: "assessmentId and answers are required.",
      });
    }

    const assessment = await DailyAssessment.findOne({
      _id: assessmentId,
      userId: req.user._id,
    });

    if (!assessment) {
      return res.status(404).json({
        success: false,
        message: "Daily assessment not found.",
      });
    }

    if (assessment.status === "completed") {
      return res.status(409).json({
        success: false,
        message: "Today's assessment is already submitted.",
        assessmentId: assessment._id,
      });
    }

    const incoming = new Map(
      answers.map((answer) => [
        String(answer.questionId),
        answer,
      ])
    );

    const questionIds = assessment.questions.map(
      (answer) => answer.questionId
    );

    const questions = await DailyQuestion.find({
      _id: { $in: questionIds },
    }).lean();

    const questionMap = new Map(
      questions.map((question) => [
        String(question._id),
        question,
      ])
    );

    let earned = 0;
    let possible = 0;
    let correctCount = 0;
    let runnerErrors = 0;

    for (const answer of assessment.questions) {
      const question = questionMap.get(
        String(answer.questionId)
      );

      if (!question) continue;

      const submitted = incoming.get(
        String(answer.questionId)
      ) || {};

      const type = normalizeQuestionType(question.type);

      answer.pointsPossible = Math.max(
        1,
        Number(question.points || 1)
      );

      answer.isCorrect = false;
      answer.pointsEarned = 0;
      answer.feedback = "";
      answer.evaluationStatus = "EVALUATED";

      if (type === "MCQ") {
        const selected = Number(submitted.selectedAnswer);

        answer.selectedAnswer =
          Number.isInteger(selected) &&
          selected >= 0 &&
          selected < (question.options || []).length
            ? selected
            : null;

        answer.isCorrect =
          answer.selectedAnswer !== null &&
          answer.selectedAnswer === Number(question.correctAnswer);

        answer.pointsEarned = answer.isCorrect
          ? answer.pointsPossible
          : 0;
    
      } else if (
        type === "CODING" ||
        type === "DEBUG"
      ) {
        const sourceCode = String(
          submitted.submittedCode || ""
        );

        const language = String(
          submitted.language || ""
        ).toLowerCase();

        answer.submittedCode = sourceCode;
        answer.language = language;

        const supportedLanguages =
          (question.supportedLanguages || []).map((item) =>
            String(item).toLowerCase()
          );

        if (!sourceCode.trim()) {
          answer.feedback = "Code submission is empty.";
          answer.evaluationStatus = "EVALUATED";
        } else if (sourceCode.length > 20000) {
          answer.feedback = "Code exceeds the allowed size.";
          answer.evaluationStatus = "EVALUATED";
        } else if (
          supportedLanguages.length > 0 &&
          !supportedLanguages.includes(language)
        ) {
          answer.feedback = "Selected language is not supported.";
          answer.evaluationStatus = "EVALUATED";
        } else {
          try {
            const evaluator = getEvaluator(question.evaluator);

            if (
              question.evaluator === "JUDGE0" &&
              !question.testCases?.length
            ) {
              throw new Error("JUDGE0 test cases are missing.");
            }

            const result = await evaluator.evaluate({
              sourceCode,
              language,
              testCases: (question.testCases || []).map((testCase) => ({
                input: testCase.input || "",
                expectedOutput: testCase.expectedOutput,
              })),
              question,
              submitted,
            });

            if (!result || !result.evaluated) {
              answer.evaluationStatus = "RUNNER_ERROR";
              answer.feedback =
                result?.reason || "Code evaluation service failed.";
              runnerErrors++;
            } else {
              const results = result.results || [];

              const passed = results.filter(
                (item) => item.passed
              ).length;

              const total =
                results.length || question.testCases?.length || 0;

              answer.testCasesPassed = passed;
              answer.totalTestCases = total;

              answer.isCorrect =
                total > 0 && passed === total;

              answer.pointsEarned = total
                ? Math.round(
                    (passed / total) * answer.pointsPossible
                  )
                : 0;

              answer.feedback = answer.isCorrect
                ? "All test cases passed."
                : `${passed} out of ${total} test cases passed.`;
            }
          } catch (evaluationError) {
            console.error(
              "Question evaluation error:",
              evaluationError
            );

            answer.evaluationStatus = "RUNNER_ERROR";
            answer.feedback =
              "Evaluation service is temporarily unavailable.";
            runnerErrors++;
          }
        }
      } else {
        answer.evaluationStatus = "RUNNER_ERROR";
        answer.feedback = "Unsupported question type.";
        runnerErrors++;
      }


      if (answer.isCorrect) correctCount++;

      earned += answer.pointsEarned;
      possible += answer.pointsPossible;
    }

    // Keep the assessment open if the evaluation service failed.
    if (runnerErrors > 0) {
      await assessment.save();

      return res.status(503).json({
        success: false,
        evaluationPending: true,
        message:
          "Some answers could not be evaluated because the evaluation service is unavailable. Please retry.",
        runnerErrors,
      });
    }

    assessment.score = possible
      ? Math.round((earned / possible) * 100)
      : 0;

    assessment.correctCount = correctCount;
    assessment.status = "completed";
    assessment.completedAt = new Date();

    await assessment.save();

    await createNotification({
      userId: req.user._id,
      type: "DAILY_PRACTICE_COMPLETED",
      title: "Daily Practice Completed",
      message: `You completed Day ${assessment.dayNumber} practice with a score of ${assessment.score}%.`,
      metadata: {
        assessmentId: assessment._id,
        journeyId: assessment.journeyId,
        score: assessment.score,
      },
    });

    const journey = await Journey.findById(
      assessment.journeyId
    );

    if (journey) {
      try {
        await syncTopicMastery(
          req.user._id,
          journey._id,
          journey.skill
        );
      } catch (masteryError) {
        console.error(
          "TopicMastery sync error:",
          masteryError
        );
      }
    }

    return res.json({
      success: true,
      assessmentId: String(assessment._id),
      score: assessment.score,
      correctCount,
      totalQuestions: assessment.questions.length,
      message: "Daily practice evaluated and saved.",
    });
  } catch (error) {
    console.error("Daily assessment submit error:", error);

    return res.status(500).json({
      success: false,
      message:
        error.message || "Could not evaluate today's answers.",
    });
  }
};

const getResult = async (req, res) => {
  try {
    const filter = {
      userId: req.user._id,
      status: "completed",
    };

    if (req.query.assessmentId) {
      filter._id = req.query.assessmentId;
    }

    const assessment = await DailyAssessment.findOne(filter)
      .sort({ completedAt: -1 })
      .populate(
        "questions.questionId",
        "question code options correctAnswer type starterCode"
      );

    if (!assessment) {
      return res.status(404).json({
        success: false,
        message: "No completed daily result found yet.",
      });
    }

    const previous = await DailyAssessment.find({
      userId: req.user._id,
      journeyId: assessment.journeyId,
      status: "completed",
      completedAt: { $lt: assessment.completedAt },
    })
      .sort({ completedAt: -1 })
      .limit(1)
      .lean();

    const previousScore = previous[0]?.score ?? null;

    const difference =
      previousScore == null
        ? null
        : assessment.score - previousScore;

    const nextDifficulty =
      assessment.score < 50
        ? "EASY"
        : assessment.score < 80
          ? "MEDIUM"
          : "HARD";

    return res.json({
      success: true,
      result: {
        id: String(assessment._id),
        skill: assessment.skill,
        dayNumber: assessment.dayNumber,
        score: assessment.score,
        correctCount: assessment.correctCount,
        totalQuestions: assessment.questions.length,
        completedAt: assessment.completedAt,
        difficulty: assessment.difficulty,
        previousScore,
        scoreChange: difference,
        nextDifficulty,

        message:
          previousScore == null
            ? "Your daily baseline is saved. Tomorrow's practice will adapt to this result."
            : difference > 0
              ? "You improved compared with your previous daily assessment."
              : difference === 0
                ? "Your score is steady. Focused practice will help strengthen these topics."
                : "This result shows which topics need more practice.",

        answers: assessment.questions.map((answer) => ({
          question: answer.questionId?.question || "",
          code: answer.questionId?.code || "",
          topic: answer.topic,
          difficulty: answer.difficulty,
          type: normalizeQuestionType(
            answer.questionType ||
              answer.questionId?.type ||
              "CONCEPT"
          ),
          options: answer.questionId?.options || [],
          selectedAnswer: answer.selectedAnswer,
          correctAnswer:
            answer.questionId?.correctAnswer ?? null,
          submittedCode: answer.submittedCode || "",
          language: answer.language || "",
          isCorrect: answer.isCorrect,
          evaluationStatus: answer.evaluationStatus,
          testCasesPassed: answer.testCasesPassed,
          totalTestCases: answer.totalTestCases,
          feedback: answer.feedback,
          pointsEarned: answer.pointsEarned,
          pointsPossible: answer.pointsPossible,
        })),
      },
    });
  } catch (error) {
    console.error("Daily result error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not load daily result.",
    });
  }
};

module.exports = {
  getToday,
  submitToday,
  getResult,
};
