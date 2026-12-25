const Goal = require("../models/Goal");

// =========================
// CREATE / UPDATE GOAL
// =========================
const createGoal = async (req, res) => {
  try {
    const { goal, reason, target } = req.body;

    if (!goal || !reason || !target) {
      return res.status(400).json({
        success: false,
        message: "Please complete all goal fields.",
      });
    }

    // Check if this user already has a goal
    const existingGoal = await Goal.findOne({
      userId: req.user._id,
    });

    // If goal already exists → update it
    if (existingGoal) {
      existingGoal.goal = goal;
      existingGoal.reason = reason;
      existingGoal.target = target;

      await existingGoal.save();

      return res.status(200).json({
        success: true,
        message: "Goal updated successfully.",
        goal: existingGoal,
      });
    }

    // Otherwise create a new goal
    const newGoal = await Goal.create({
      userId: req.user._id,
      goal,
      reason,
      target,
    });

    return res.status(201).json({
      success: true,
      message: "Goal saved successfully.",
      goal: newGoal,
    });

  } catch (error) {
    console.error("Goal Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while saving goal.",
    });
  }
};


// =========================
// GET USER GOAL
// =========================
const getGoal = async (req, res) => {
  try {
    const goal = await Goal.findOne({
      userId: req.user._id,
    });

    return res.status(200).json({
      success: true,
      goal,
    });

  } catch (error) {
    console.error("Get Goal Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching goal.",
    });
  }
};


module.exports = {
  createGoal,
  getGoal,
};