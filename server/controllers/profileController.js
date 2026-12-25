
const User = require("../models/User");


const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select("-password -__v");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      user: {
        _id: user._id,
        name: user.name || "",
        email: user.email || "",
        bio: user.bio || "",
        skills: user.skills || [],
        learningGoal: user.learningGoal || "",
      },
    });
  } catch (error) {
    console.error("Get profile error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to load profile.",
    });
  }
};


const updateProfile = async (req, res) => {
  try {
    const { name, bio, learningGoal } = req.body;

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name is required.",
      });
    }

    if (name.trim().length > 80) {
      return res.status(400).json({
        success: false,
        message: "Name cannot exceed 80 characters.",
      });
    }

    if (bio !== undefined && typeof bio !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid bio.",
      });
    }

    if (learningGoal !== undefined &&
        typeof learningGoal !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid learning goal.",
      });
    }

    if (typeof bio === "string" && bio.length > 500) {
      return res.status(400).json({
        success: false,
        message: "Bio cannot exceed 500 characters.",
      });
    }

    if (
      typeof learningGoal === "string" &&
      learningGoal.length > 300
    ) {
      return res.status(400).json({
        success: false,
        message: "Learning goal cannot exceed 300 characters.",
      });
    }

    const updates = {
      name: name.trim(),
    };

    if (bio !== undefined) updates.bio = bio.trim();
    if (learningGoal !== undefined) {
      updates.learningGoal = learningGoal.trim();
    }
const user = await User.findByIdAndUpdate(
  req.user._id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    ).select("-password -__v");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user: {
        _id: user._id,
        name: user.name || "",
        email: user.email || "",
        bio: user.bio || "",
        skills: user.skills || [],
        learningGoal: user.learningGoal || "",
      },
    });
  } catch (error) {
    console.error("Update profile error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update profile.",
    });
  }
};

module.exports = {
  getProfile,
  updateProfile,
};
