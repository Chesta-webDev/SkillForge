const WeeklyCheckIn = require("../models/WeeklyCheckIn");

function getWeekKey(date = new Date()) {
  const monday = new Date(date);
  monday.setHours(0, 0, 0, 0);

  const day = monday.getDay();
  const daysSinceMonday = (day + 6) % 7;
  monday.setDate(monday.getDate() - daysSinceMonday);

  return [
    monday.getFullYear(),
    String(monday.getMonth() + 1).padStart(2, "0"),
    String(monday.getDate()).padStart(2, "0"),
  ].join("-");
}

const getWeeklyCheckIn = async (req, res) => {
  try {
    const checkIn = await WeeklyCheckIn.findOne({
      userId: req.user._id,
      weekKey: getWeekKey(),
    }).lean();

    return res.json({
      success: true,
      checkIn,
    });
  } catch (error) {
    console.error("Get weekly check-in error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not load weekly check-in.",
    });
  }
};

const saveWeeklyCheckIn = async (req, res) => {
  try {
    const { hardestTopic, confidence, consistency, reflection } =
      req.body;

    if (
      typeof hardestTopic !== "string" ||
      !hardestTopic.trim() ||
      hardestTopic.trim().length > 120
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid hardest topic is required.",
      });
    }

    const validRating = (value) =>
      Number.isInteger(value) && value >= 1 && value <= 5;

    if (!validRating(confidence) || !validRating(consistency)) {
      return res.status(400).json({
        success: false,
        message: "Confidence and consistency must be between 1 and 5.",
      });
    }

    if (
      reflection !== undefined &&
      (typeof reflection !== "string" || reflection.length > 1000)
    ) {
      return res.status(400).json({
        success: false,
        message: "Reflection must be text of at most 1000 characters.",
      });
    }

    const checkIn = await WeeklyCheckIn.findOneAndUpdate(
      {
        userId: req.user._id,
        weekKey: getWeekKey(),
      },
      {
        $set: {
          hardestTopic: hardestTopic.trim(),
          confidence,
          consistency,
          reflection: (reflection || "").trim(),
        },
        $setOnInsert: {
          userId: req.user._id,
          weekKey: getWeekKey(),
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    return res.json({
      success: true,
      message: "Weekly reflection saved successfully.",
      checkIn,
    });
  } catch (error) {
    console.error("Save weekly check-in error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not save your reflection.",
    });
  }
};

module.exports = {
  getWeeklyCheckIn,
  saveWeeklyCheckIn,
};