// const Skill = require("../models/Skill");

// // CREATE / UPDATE SKILL SELECTION
// const saveSkill = async (req, res) => {
//   try {
//     const { skill, topics } = req.body;

//     if (!skill) {
//       return res.status(400).json({
//         success: false,
//         message: "Please select a skill.",
//       });
//     }

//     const existingSkill = await Skill.findOne({
//       userId: req.user._id,
//     });

//     if (existingSkill) {
//       existingSkill.skill = skill;
//       existingSkill.topics = topics || [];

//       await existingSkill.save();

//       return res.status(200).json({
//         success: true,
//         message: "Skill selection updated successfully.",
//         skill: existingSkill,
//       });
//     }

//     const newSkill = await Skill.create({
//       userId: req.user._id,
//       skill,
//       topics: topics || [],
//     });

//     return res.status(201).json({
//       success: true,
//       message: "Skill selection saved successfully.",
//       skill: newSkill,
//     });
//   } catch (error) {
//     console.error("Skill Save Error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Server error while saving skill.",
//     });
//   }
// };

// // GET USER SKILL
// const getSkill = async (req, res) => {
//   try {
//     const skill = await Skill.findOne({
//       userId: req.user._id,
//     });

//     return res.status(200).json({
//       success: true,
//       skill,
//     });
//   } catch (error) {
//     console.error("Get Skill Error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Server error while fetching skill.",
//     });
//   }
// };

// module.exports = {
//   saveSkill,
//   getSkill,
// };

const Skill = require("../models/Skill");
const Journey = require("../models/Journey");

// ==========================================
// CREATE / UPDATE SKILL SELECTION
// ==========================================

const saveSkill = async (req, res) => {
  try {
    const { skill, topics } = req.body;
    const userId = req.user?._id;

    // 1. Verify logged-in user
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Please log in again.",
      });
    }

    // 2. Validate skill
    if (!skill || typeof skill !== "string" || !skill.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid skill.",
      });
    }

    // 3. Validate topics
    if (topics !== undefined && !Array.isArray(topics)) {
      return res.status(400).json({
        success: false,
        message: "Topics must be an array.",
      });
    }

    // 4. CHECK ACTIVE JOURNEY
    // User cannot change skill selection
    // while an active journey exists.

    const activeJourney = await Journey.findOne({
      userId,
      status: "active",
    }).lean();

    if (activeJourney) {
      return res.status(403).json({
        success: false,
        code: "ACTIVE_JOURNEY_LOCKED",
        message:
          "Your current journey is active. You cannot change your skill until your journey is completed.",
        journey: activeJourney,
      });
    }

    // 5. Find existing skill selection
    const existingSkill = await Skill.findOne({
      userId,
    });

    // 6. Update existing skill
    if (existingSkill) {
      existingSkill.skill = skill.trim();
      existingSkill.topics = topics || [];

      await existingSkill.save();

      return res.status(200).json({
        success: true,
        message: "Skill selection updated successfully.",
        skill: existingSkill,
      });
    }

    // 7. Create new skill selection
    const newSkill = await Skill.create({
      userId,
      skill: skill.trim(),
      topics: topics || [],
    });

    return res.status(201).json({
      success: true,
      message: "Skill selection saved successfully.",
      skill: newSkill,
    });

  } catch (error) {
    console.error("Skill Save Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while saving skill.",
    });
  }
};


// ==========================================
// GET USER SKILL
// ==========================================

const getSkill = async (req, res) => {
  try {
    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Please log in again.",
      });
    }

    const skill = await Skill.findOne({
      userId,
    });

    return res.status(200).json({
      success: true,
      skill,
    });

  } catch (error) {
    console.error("Get Skill Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching skill.",
    });
  }
};


module.exports = {
  saveSkill,
  getSkill,
};
