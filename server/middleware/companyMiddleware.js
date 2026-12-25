
const Company = require("../models/Company");

const companyOnly = async (req, res, next) => {
  try {
    if (!req.user || req.user.role !== "company") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Company account required.",
      });
    }

    const company = await Company.findOne({
      userId: req.user._id,
      verificationStatus: "approved",
    });

    if (!company) {
      return res.status(403).json({
        success: false,
        message: "Your company account is not approved.",
      });
    }

    req.company = company;
    next();
  } catch (error) {
    console.error("Company authorization error:", error);
    return res.status(500).json({
      success: false,
      message: "Could not verify company access.",
    });
  }
};

module.exports = companyOnly;
