const CandidateAssessment = require("../models/CandidateAssessment");
const Company = require("../models/Company");
const JobProfile = require("../models/JobProfile");
const Assessment = require("../models/Assessment");
const registerCompany = async (req, res) => {
  try {
    const {
      companyName,
      officialEmail,
      website = "",
      industry,
      description = "",
    } = req.body;

    if (!req.user.isEmailVerified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your email before applying.",
      });
    }

    if (req.user.role !== "student") {
      return res.status(403).json({
        success: false,
        message: "Only student accounts can apply for company access.",
      });
    }

    if (
      !companyName?.trim() ||
      !officialEmail?.trim() ||
      !industry?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Company name, official email and industry are required.",
      });
    }

    const existing = await Company.findOne({
      userId: req.user._id,
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "You have already submitted a company application.",
        status: existing.verificationStatus,
      });
    }

    const company = await Company.create({
      userId: req.user._id,
      companyName: companyName.trim(),
      officialEmail: officialEmail.trim().toLowerCase(),
      website: website.trim(),
      industry: industry.trim(),
      description: description.trim(),
      verificationStatus: "pending",
    });

    return res.status(201).json({
      success: true,
      message: "Company application submitted for admin verification.",
      company,
    });
  } catch (error) {
    console.error("Company registration error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not submit company application.",
    });
  }
};




const createJobProfile = async (req, res) => {
  try {
    const {
      jobTitle,
      description,
      requiredSkills = [],
      experienceLevel = "fresher",
      minimumExperience = 0,
      eligibilityCriteria = "",
      location = "Remote",
      applicationDeadline = null,
    } = req.body;

    if (!jobTitle?.trim() || !description?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Job title and description are required.",
      });
    }

    const job = await JobProfile.create({
      companyId: req.company._id,
      jobTitle: jobTitle.trim(),
      description: description.trim(),
      requiredSkills,
      experienceLevel,
      minimumExperience,
      eligibilityCriteria,
      location,
      applicationDeadline,
      status: "active",
    });

    return res.status(201).json({
      success: true,
      message: "Job profile created successfully.",
      job,
    });
  } catch (error) {
    console.error("Create job profile error:", error);
    return res.status(500).json({
      success: false,
      message: "Could not create job profile.",
    });
  }
};

const listCompanyJobs = async (req, res) => {
  try {
    const jobs = await JobProfile.find({
      companyId: req.company._id,
    }).sort({ createdAt: -1 });

    return res.json({
      success: true,
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    console.error("List company jobs error:", error);
    return res.status(500).json({
      success: false,
      message: "Could not load company jobs.",
    });
  }
};

const updateJobStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["active", "closed", "draft"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job status.",
      });
    }

    const job = await JobProfile.findOneAndUpdate(
      {
        _id: req.params.id,
        companyId: req.company._id,
      },
      { status },
      { new: true, runValidators: true }
    );

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job profile not found.",
      });
    }

    return res.json({
      success: true,
      message: "Job status updated successfully.",
      job,
    });
  } catch (error) {
    console.error("Update job status error:", error);
    return res.status(500).json({
      success: false,
      message: "Could not update job status.",
    });
  }
};

const inviteCandidate = async (req, res) => {
  try {
    const { candidateId } = req.body;

    if (!candidateId) {
      return res.status(400).json({
        success: false,
        message: "Candidate ID is required.",
      });
    }

    const User = require("../models/User");
    const candidate = await User.findOne({
      _id: candidateId,
      role: "student",
      isEmailVerified: true,
    }).select("_id");

    if (!candidate) {
      return res.status(404).json({
        success: false,
        message: "Verified student candidate not found.",
      });
    }

    const job = await JobProfile.findOne({
      _id: req.params.jobId,
      companyId: req.company._id,
      status: "active",
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Active job profile not found.",
      });
    }

    const invitation = await CandidateAssessment.create({
      candidateId: candidate._id,
      companyId: req.company._id,
      jobProfileId: job._id,
      status: "invited",
    });

    return res.status(201).json({
      success: true,
      message: "Candidate invited successfully.",
      invitation,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Candidate has already been invited for this job.",
      });
    }

    console.error("Invite candidate error:", error);
    return res.status(500).json({
      success: false,
      message: "Could not invite candidate.",
    });
  }
};


const respondToInvitation = async (req, res) => {
  try {
    const { consent } = req.body;

    if (!["granted", "declined"].includes(consent)) {
      return res.status(400).json({
        success: false,
        message: "Consent must be granted or declined.",
      });
    }

    const invitation = await CandidateAssessment.findOne({
      _id: req.params.invitationId,
      candidateId: req.user._id,
      status: "invited",
      candidateConsent: "pending",
    });

    if (!invitation) {
      return res.status(404).json({
        success: false,
        message: "Pending invitation not found.",
      });
    }

    invitation.candidateConsent = consent;
    invitation.consentedAt = new Date();

    await invitation.save();

    return res.json({
      success: true,
      message: `Invitation consent ${consent}.`,
      invitation,
    });
  } catch (error) {
    console.error("Candidate consent error:", error);
    return res.status(500).json({
      success: false,
      message: "Could not update invitation consent.",
    });
  }
};

const listJobCandidates = async (req, res) => {
  try {
    const job = await JobProfile.findOne({
      _id: req.params.jobId,
      companyId: req.company._id,
    }).select("_id");

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job profile not found.",
      });
    }

   const candidates = await CandidateAssessment.find({
  jobProfileId: job._id,
  companyId: req.company._id,
})
  .select(
    "candidateId score status candidateConsent invitedAt consentedAt completedAt"
  )
  .populate("candidateId", "name email")
  .sort({ invitedAt: -1 });

    return res.json({
      success: true,
      count: candidates.length,
      candidates,
    });
  } catch (error) {
    console.error("List job candidates error:", error);
    return res.status(500).json({
      success: false,
      message: "Could not load job candidates.",
    });
  }
};


const getMyInvitations = async (req, res) => {
  try {
    const invitations = await CandidateAssessment.find({
      candidateId: req.user._id,
    })
      .populate("companyId", "companyName industry")
.populate("jobProfileId", "jobTitle description location requiredSkills status")
      .select("-assessmentId -score")
      .sort({ invitedAt: -1 });

    return res.json({
      success: true,
      count: invitations.length,
      invitations,
    });
  } catch (error) {
    console.error("Get candidate invitations error:", error);
    return res.status(500).json({
      success: false,
      message: "Could not load invitations.",
    });
  }
};

module.exports = {
  registerCompany,
  createJobProfile,
  listCompanyJobs,
  updateJobStatus,
  inviteCandidate,
  respondToInvitation,
  listJobCandidates,
  getMyInvitations,
};