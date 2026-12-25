
const Journey = require("../models/Journey");
const Skill = require("../models/Skill");
const Assessment = require("../models/Assessment");
const Question = require("../models/Question");
const DailyMission = require("../models/DailyMission");
const TopicMastery = require("../models/TopicMastery");
const dateKeyFor = (date = new Date()) => {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const escapeRegex = (value = "") =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

async function getOrCreateTodayMission(userId) {
  const journey = await Journey.findOne({
    userId,
    status: "active",
  }).sort({ createdAt: -1 });

  if (!journey) {
    return { journey: null, mission: null };
  }

  const now = new Date();
  const start = journey.startDate
    ? new Date(journey.startDate)
    : now;

  const dayNumber = Math.min(
    Number(journey.duration || 1),
    Math.max(1, Math.floor((now - start) / 86400000) + 1)
  );

  const dateKey = dateKeyFor(now);
  const skill = String(journey.skill || "General Skills").trim();

  let mission = await DailyMission.findOne({
    userId,
    journeyId: journey._id,
    dateKey,
  });

const [skillDoc, assessments, availableQuestion, masteryRecords] = await Promise.all([
    Skill.findOne({ userId }).lean(),

    Assessment.find({
      userId,
      skill: { $regex: `^${escapeRegex(skill)}$`, $options: "i" },
    })
      .sort({ createdAt: -1 })
      .populate({
        path: "questions.questionId",
        select: "topic skill points",
      })
      .lean(),

  Question.findOne({
  skill: { $regex: `^${escapeRegex(skill)}$`, $options: "i" },
}).lean(),

TopicMastery.find({
  userId,
  journeyId: journey._id,
  skill: { $regex: `^${escapeRegex(skill)}$`, $options: "i" },
}).lean(),
  ]);

  const scores = new Map();

  assessments.forEach((assessment) => {
    (assessment.questions || []).forEach((answer) => {
      if (!answer.evaluated || !answer.questionId) return;

      const topic = answer.questionId.topic || "General";
      const current = scores.get(topic) || {
        earned: 0,
        possible: 0,
      };

      current.earned += Number(answer.pointsEarned || 0);
    current.possible += Math.max(
  1,
  Number(answer.maxPoints ?? answer.questionId.points ?? 1)
);
      scores.set(topic, current);
    });
  });

  const weakestTopic = [...scores.entries()]
    .map(([topic, score]) => ({
      topic,
      percent: score.possible
        ? (score.earned / score.possible) * 100
        : 100,
    }))
    .sort((a, b) => a.percent - b.percent)[0]?.topic;

  const savedTopics = Array.isArray(skillDoc?.topics)
    ? skillDoc.topics.filter(Boolean)
    : [];

  const topic = weakestTopic || savedTopics[0] || "Fundamentals";
const revisionIntervals = {
  WEAK: 1,
  NEEDS_PRACTICE: 2,
  GOOD: 5,
  STRONG: 10,
  NOT_EVALUATED: 1,
};

const dueTopics = masteryRecords
  .map((record) => {
    const interval =
      revisionIntervals[record.level] || 1;

    // Initialize schedules for older mastery records
    const nextReviewAt = record.nextReviewAt
      ? new Date(record.nextReviewAt)
      : new Date(
          new Date(record.lastPracticedAt || now).getTime() +
            interval * 86400000
        );

    return {
      record,
      interval,
      nextReviewAt,
    };
  })
  .filter((item) => item.nextReviewAt <= now)
  .sort(
    (a, b) =>
      a.nextReviewAt - b.nextReviewAt ||
      a.record.masteryScore - b.record.masteryScore
  );

const revisionTopic = dueTopics[0]?.record.topic || topic;
const scheduleUpdates = masteryRecords
  .filter((record) => !record.nextReviewAt)
  .map((record) => {
    const interval =
      revisionIntervals[record.level] || 1;

    const nextReviewAt = new Date(
      new Date(record.lastPracticedAt || now).getTime() +
        interval * 86400000
    );

    return TopicMastery.updateOne(
      { _id: record._id, nextReviewAt: null },
      {
        $set: {
          reviewIntervalDays: interval,
          nextReviewAt,
        },
      }
    );
  });

if (scheduleUpdates.length) {
  await Promise.all(scheduleUpdates);
}
  const newTasks = [
    {
      key: `learn-${dayNumber}`,
      type: "LEARN",
      topic,
      title: `Review ${topic}`,
      description: `Revise ${topic} concepts for ${skill}.`,
      status: "NOT_STARTED",
    },
    {
      key: `practice-${dayNumber}`,
      type: "PRACTICE",
      topic,
      title: `Practice ${skill}`,
      description: availableQuestion
        ? `Attempt ${skill} questions, focusing on ${topic}.`
        : `Review ${topic} and practise your ${skill} concepts.`,
      status: "NOT_STARTED",
    },
   {
  key: `review-${dayNumber}`,
  type: "REVIEW",
  topic: revisionTopic,
  title: `Revise ${revisionTopic}`,
  description: dueTopics.length
    ? `Your ${revisionTopic} revision is due. Review its concepts and practise what you have learned.`
    : `Review ${revisionTopic} concepts to strengthen your ${skill} skills.`,
  status: "NOT_STARTED",
},
  ];
if (mission) {
  const sameSkill =
    String(mission.skill || "").trim().toLowerCase() ===
    skill.toLowerCase();

  const sameDay = mission.dayNumber === dayNumber;
  const existingTasks = mission.tasks || [];

  const tasksNeedRefresh =
    existingTasks.length !== newTasks.length ||
    newTasks.some((newTask) => {
      const oldTask = existingTasks.find(
        (task) => task.type === newTask.type
      );

      return (
        !oldTask ||
        oldTask.title !== newTask.title ||
        oldTask.description !== newTask.description ||
        oldTask.topic !== newTask.topic
      );
    });

  if (!sameSkill || !sameDay || tasksNeedRefresh) {
    mission.skill = skill;
    mission.dayNumber = dayNumber;

    for (const newTask of newTasks) {
      const oldTask = mission.tasks.find(
        (task) => task.type === newTask.type
      );

    if (oldTask) {
  // Never overwrite an already completed review task
  if (
    oldTask.type === "REVIEW" &&
    oldTask.status === "COMPLETED"
  ) {
    continue;
  }

  oldTask.key = newTask.key;
  oldTask.title = newTask.title;
  oldTask.description = newTask.description;
  oldTask.topic = newTask.topic;
} else {
  mission.tasks.push(newTask);
}
    }

    await mission.save();
  }

  return { journey, mission };
}

  try {
    mission = await DailyMission.create({
      userId,
      journeyId: journey._id,
      dayNumber,
      dateKey,
      skill,
      tasks: newTasks,
    });
  } catch (error) {
    if (error.code !== 11000) throw error;

    mission = await DailyMission.findOne({
      userId,
      journeyId: journey._id,
      dateKey,
    });
  }

  return { journey, mission };
}

const getTodayMission = async (req, res) => {
  try {
    const { journey, mission } = await getOrCreateTodayMission(
      req.user._id
    );

    if (!journey) {
      return res.status(200).json({
        success: true,
        journey: null,
        mission: null,
        message: "Start a journey to get today's mission.",
      });
    }

    return res.json({
      success: true,
      journey: {
        id: journey._id,
        skill: journey.skill,
        duration: journey.duration,
        startDate: journey.startDate,
      },
      mission,
    });
  } catch (error) {
    console.error("Today's mission error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not load today's mission.",
    });
  }
};

const updateMissionTask = async (req, res) => {
  try {
    const { taskId, status } = req.body;

    if (
      !taskId ||
      !["IN_PROGRESS", "COMPLETED", "NOT_STARTED"].includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid taskId and status are required.",
      });
    }

    const { mission } = await getOrCreateTodayMission(req.user._id);

    if (!mission) {
      return res.status(404).json({
        success: false,
        message: "No active journey found.",
      });
    }

    const task = mission.tasks.id(taskId);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found.",
      });
    }

  const wasCompleted = task.status === "COMPLETED";
const completedNow =
  task.type === "REVIEW" &&
  status === "COMPLETED" &&
  !wasCompleted;

task.status = status;

task.startedAt =
  status === "NOT_STARTED"
    ? null
    : task.startedAt || new Date();

task.completedAt =
  status === "COMPLETED" ? new Date() : null;

// Schedule the next revision only on first completion
if (completedNow) {
  const mastery = await TopicMastery.findOne({
    userId: req.user._id,
    journeyId: mission.journeyId,
    skill: {
      $regex: `^${escapeRegex(mission.skill)}$`,
      $options: "i",
    },
    topic: task.topic,
  });

  if (mastery) {
    const intervals = {
      WEAK: 1,
      NEEDS_PRACTICE: 2,
      GOOD: 5,
      STRONG: 10,
      NOT_EVALUATED: 1,
    };

    const interval = intervals[mastery.level] || 1;
    const reviewedAt = new Date();

    mastery.lastReviewedAt = reviewedAt;
    mastery.reviewCount = (mastery.reviewCount || 0) + 1;
    mastery.reviewIntervalDays = interval;
    mastery.nextReviewAt = new Date(
      reviewedAt.getTime() + interval * 86400000
    );

    await mastery.save();
  }
}

    await mission.save();

    return res.json({ success: true, mission });
  } catch (error) {
    console.error("Update mission task error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not save task progress.",
    });
  }
};

module.exports = {
  getTodayMission,
  updateMissionTask,
};
