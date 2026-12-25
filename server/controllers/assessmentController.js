const mongoose = require("mongoose");
const Assessment = require("../models/Assessment");
const CandidateAssessment = require("../models/CandidateAssessment");
const Question = require("../models/Question");
const { evaluateCodeWithTestCases } = require("./codeRunnerController");
const { createNotification } = require("../services/notificationService");

const DURATION_SECONDS = 30 * 60;

const STAGES = [
  "CONCEPT",
  "OUTPUT",
  "CODING",
  "DEBUG",
  "EXPLANATION",
  "MODIFICATION",
];

const SKILL_ALIASES = {
  dsa: ["DSA", "Data Structures and Algorithms", "Data Structures & Algorithms"],
  javascript: ["JavaScript", "JS"],
  react: ["React", "React.js"],
  html: ["HTML", "HTML5"],
  css: ["CSS", "CSS3"],
  nodejs: ["Node.js", "NodeJS", "Node"],
  express: ["Express", "Express.js"],
  mongodb: ["MongoDB", "Mongo"],
  sql: ["SQL"],
  cpp: ["C++", "CPP"],
  java: ["Java"],
  python: ["Python"],
 git: [
  "Git",
  "Git/GitHub",
  "Git & GitHub",
  "Git and GitHub",
],
  typescript: ["TypeScript", "TS"],
};

function normalizeSkill(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[.\s_-]+/g, "");
}

function getSkillAliases(skill) {
  const normalized = normalizeSkill(skill);

  for (const [key, aliases] of Object.entries(SKILL_ALIASES)) {
    if (
      normalized === normalizeSkill(key) ||
      aliases.some((alias) => normalizeSkill(alias) === normalized)
    ) {
      return [...new Set([key, ...aliases])];
    }
  }

  return [String(skill || "").trim()];
}

function getQuestionStage(question) {
  return String(
    question.stage || question.type || question.category || ""
  )
    .trim()
    .toUpperCase();
}

function getQuestionPoints(question) {
  const points = Number(question.points ?? question.maxPoints ?? 1);
  return Number.isFinite(points) && points > 0 ? points : 1;
}

function normalizeAnswer(value) {
  if (value === null || value === undefined) return "";

  if (typeof value === "object") {
    value =
      value.value ??
      value.text ??
      value.optionText ??
      value.answer ??
      value.label ??
      value.option ??
      "";
  }

  return decodeHtmlEntities(value).trim().toLowerCase();
}

function decodeHtmlEntities(value) {
  return String(value ?? "")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) =>
      String.fromCodePoint(parseInt(hex, 16))
    )
    .replace(/&#(\d+);/g, (_, decimal) =>
      String.fromCodePoint(Number(decimal))
    )
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">");
}

function getCorrectAnswer(question) {
  return (
    question.correctAnswer ??
    question.answer ??
    question.expectedOutput ??
    question.correctOption ??
    null
  );
}

function getOptionIdentifier(option, index) {
  if (option == null) return String(index);
  if (typeof option !== "object") return String(option);

  return String(
    option.value ??
      option.optionValue ??
      option.id ??
      option.label ??
      option.option ??
      index
  );
}

function getOptionTextForEvaluation(option) {
  if (option == null) return "";
  if (typeof option !== "object") return decodeHtmlEntities(option).trim();

  return decodeHtmlEntities(
    option.text ??
      option.optionText ??
      option.content ??
      option.description ??
      option.value ??
      option.answer ??
      option.label ??
      option.option ??
      ""
  ).trim();
}

function evaluateMcq(question, submittedAnswer, submitted = {}) {
  const options = Array.isArray(question.options) ? question.options : [];
  const expected = getCorrectAnswer(question);
  const maxPoints = getQuestionPoints(question);

  if (expected === null || expected === undefined) {
    return {
      evaluated: false,
      isCorrect: false,
      pointsEarned: 0,
      maxPoints,
      feedback: "No correct answer is configured for this question.",
    };
  }

  const answer = normalizeAnswer(submittedAnswer);
  const correct = normalizeAnswer(expected);
  const selectedIndex = Number(submitted.selectedOption);

  const hasSelectedIndex =
    submitted.selectedOption !== null &&
    submitted.selectedOption !== undefined &&
    Number.isInteger(selectedIndex) &&
    selectedIndex >= 0 &&
    selectedIndex < options.length;

  const correctIndex = options.findIndex((option, index) => {
    const identifier = normalizeAnswer(getOptionIdentifier(option, index));
    const text = normalizeAnswer(getOptionTextForEvaluation(option));
    const letter = String.fromCharCode(65 + index).toLowerCase();

    return (
      identifier === correct ||
      text === correct ||
      String(index) === correct ||
      letter === correct
    );
  });

  let isCorrect = false;

  if (hasSelectedIndex && correctIndex >= 0) {
    isCorrect = selectedIndex === correctIndex;
  } else if (hasSelectedIndex) {
    const selectedOption = options[selectedIndex];

    isCorrect =
      normalizeAnswer(getOptionIdentifier(selectedOption, selectedIndex)) === correct ||
      normalizeAnswer(getOptionTextForEvaluation(selectedOption)) === correct ||
      String.fromCharCode(65 + selectedIndex).toLowerCase() === correct ||
      answer === correct;
  } else if (answer) {
    const selectedIndexFromAnswer = options.findIndex((option, index) => {
      return (
        normalizeAnswer(getOptionIdentifier(option, index)) === answer ||
        normalizeAnswer(getOptionTextForEvaluation(option)) === answer ||
        String.fromCharCode(65 + index).toLowerCase() === answer
      );
    });

    if (selectedIndexFromAnswer >= 0 && correctIndex >= 0) {
      isCorrect = selectedIndexFromAnswer === correctIndex;
    } else {
      isCorrect = answer === correct;
    }
  }

  return {
    evaluated: true,
    isCorrect,
    pointsEarned: isCorrect ? maxPoints : 0,
    maxPoints,
    feedback: isCorrect ? "Correct answer." : "Incorrect answer.",
  };
}

function evaluateExplanation(question, submittedAnswer) {
  const answer = normalizeAnswer(submittedAnswer);
  const maxPoints = getQuestionPoints(question);

  const rubric = Array.isArray(question.evaluationRubric)
    ? question.evaluationRubric
    : [];

  const requiredKeywords = Array.isArray(question.requiredKeywords)
    ? question.requiredKeywords
    : Array.isArray(question.keywords)
      ? question.keywords
      : rubric;

  if (requiredKeywords.length > 0) {
    const normalizedText = answer.toLowerCase();

    const matchedKeywords = requiredKeywords.filter((item) =>
      normalizedText.includes(String(item).toLowerCase())
    );

    const ratio = matchedKeywords.length / requiredKeywords.length;
    const pointsEarned = Math.round(maxPoints * ratio * 100) / 100;

    return {
      evaluated: true,
      isCorrect: ratio >= 0.7,
      pointsEarned,
      maxPoints,
      feedback: `${matchedKeywords.length} of ${requiredKeywords.length} rubric items matched.`,
    };
  }

  const expectedAnswer =
    question.correctAnswer ??
    question.expectedAnswer ??
    question.modelAnswer ??
    null;

  if (expectedAnswer !== null && expectedAnswer !== undefined) {
    const isCorrect =
      answer === normalizeAnswer(expectedAnswer);

    return {
      evaluated: true,
      isCorrect,
      pointsEarned: isCorrect ? maxPoints : 0,
      maxPoints,
      feedback: isCorrect
        ? "The response matches the expected answer."
        : "The response does not match the expected answer.",
    };
  }

  return {
    evaluated: false,
    isCorrect: false,
    pointsEarned: 0,
    maxPoints,
    feedback: "No evaluation rubric or expected answer is configured.",
  };
}

function getSubmittedAnswer(answer) {
  if (answer && typeof answer === "object") {
    return (
      answer.selectedAnswer ??
      answer.answer ??
      answer.answerText ??
      answer.response ??
      answer.value ??
      answer.submittedCode ??
      answer.code ??
      answer.sourceCode ??
      ""
    );
  }

  return answer ?? "";
}

function getSubmittedCode(answer) {
  if (answer && typeof answer === "object") {
    return (
      answer.submittedCode ??
      answer.sourceCode ??
      answer.code ??
      answer.answer ??
      answer.response ??
      ""
    );
  }

  return String(answer ?? "");
}

function getLanguage(question, answer) {
  if (answer && typeof answer === "object" && answer.language) {
    return answer.language;
  }

  return (
    question.language ||
    question.programmingLanguage ||
    question.defaultLanguage ||
    "javascript"
  );
}

function getTestCases(question) {
  if (Array.isArray(question.testCases)) return question.testCases;

  if (question.evaluation && Array.isArray(question.evaluation.testCases)) {
    return question.evaluation.testCases;
  }

  return [];
}

async function evaluateCode(question, answer) {
  const sourceCode = getSubmittedCode(answer);
  const maxPoints = getQuestionPoints(question);
  const testCases = getTestCases(question);

  if (!sourceCode.trim()) {
    return {
      evaluated: true,
      isCorrect: false,
      pointsEarned: 0,
      maxPoints,
      feedback: "No code was submitted.",
    };
  }

  if (testCases.length === 0) {
    return {
      evaluated: false,
      isCorrect: false,
      pointsEarned: 0,
      maxPoints,
      feedback: "No test cases are configured for this question.",
    };
  }

  if (typeof evaluateCodeWithTestCases !== "function") {
    throw new Error(
      "evaluateCodeWithTestCases is not exported by codeRunnerController."
    );
  }

  const result = await evaluateCodeWithTestCases({
    language: getLanguage(question, answer),
    sourceCode,
    code: sourceCode,
    testCases,
  });

  const passed = Number(
    result?.passedTests ?? result?.passed ?? result?.passedCount ?? 0
  );

  const total = Number(
    result?.totalTests ?? result?.total ?? result?.totalCount ?? testCases.length
  );

  const safeTotal = total > 0 ? total : testCases.length;
  const safePassed = Math.max(0, Math.min(passed, safeTotal));
  const ratio = safePassed / safeTotal;
  const pointsEarned = Math.round(maxPoints * ratio * 100) / 100;

  return {
    evaluated: true,
    isCorrect: safePassed === safeTotal,
    pointsEarned,
    maxPoints,
    passedTests: safePassed,
    totalTests: safeTotal,
    feedback: result?.message || result?.feedback || "",
    runnerResult: result,
  };
}

async function findQuestionsForSkill(skill, questionIds = []) {
  const aliases = getSkillAliases(skill);
 console.log("Requested skill:", skill);
  console.log("Generated aliases:", aliases);
  const query = {
    skill: { $in: aliases },
    active: { $ne: false },
    $or: [
      { status: "published" },
      { status: { $exists: false } },
    ],
  };

  if (questionIds.length > 0) {
    const validIds = questionIds.filter((id) =>
      mongoose.Types.ObjectId.isValid(String(id))
    );

    if (validIds.length !== questionIds.length) {
      throw new Error("One or more question IDs are invalid.");
    }

    query._id = { $in: validIds };
  }

  return Question.find(query).lean();
}

function shuffleArray(items) {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

function getUserId(req) {
  return req.user?._id || req.user?.id || req.user?.userId || null;
}

function sendError(res, error, status = 500) {
  return res.status(status).json({
    success: false,
    message: error.message || "An unexpected error occurred.",
  });
}

async function getAssessmentQuestions(req, res) {
  try {
    const skill = req.query.skill || req.query.selectedSkill;

    if (!skill) {
      return res.status(400).json({
        success: false,
        message: "Skill is required.",
      });
    }

    const questions = await findQuestionsForSkill(skill);

    if (questions.length === 0) {
      return res.status(404).json({
        success: false,
        message: `No published questions found for skill: ${skill}`,
      });
    }

    const shuffled = shuffleArray(questions);

    const responseQuestions = shuffled.map((question) => {
      const {
        correctAnswer,
        answer,
        expectedAnswer,
        modelAnswer,
        expectedOutput,
        correctOption,
        evaluationRubric,
        requiredKeywords,
        keywords,
        ...safeQuestion
      } = question;

      return safeQuestion;
    });

    return res.status(200).json({
      success: true,
      skill,
      durationSeconds: DURATION_SECONDS,
      stages: STAGES,
      count: responseQuestions.length,
      questions: responseQuestions,
    });
  } catch (error) {
    console.error("getAssessmentQuestions error:", error);
    return sendError(res, error);
  }
}

async function startAssessment(req, res) {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const skill =
      req.body.skill ||
      req.body.selectedSkill ||
      req.body.skillName;

    const suppliedIds =
      req.body.questionIds ||
      req.body.questions?.map((item) =>
        typeof item === "object" ? item._id || item.questionId : item
      ) ||
      [];

    if (!skill) {
      return res.status(400).json({
        success: false,
        message: "Skill is required.",
      });
    }

    if (!Array.isArray(suppliedIds) || suppliedIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide questionIds from the published question bank.",
      });
    }

    const questions = await findQuestionsForSkill(skill, suppliedIds);

    if (questions.length !== suppliedIds.length) {
      return res.status(400).json({
        success: false,
        message:
          "Some questions were not found, are unpublished, or do not belong to the selected skill.",
      });
    }

    const questionById = new Map(
      questions.map((question) => [String(question._id), question])
    );

    const orderedQuestions = suppliedIds.map((id) =>
      questionById.get(String(id))
    );

    const invalidStageQuestion = orderedQuestions.find(
      (question) => !STAGES.includes(getQuestionStage(question))
    );

    if (invalidStageQuestion) {
      return res.status(400).json({
        success: false,
        message: `Question ${invalidStageQuestion._id} has an invalid stage.`,
      });
    }

    const now = new Date();
    const expiresAt = new Date(now.getTime() + DURATION_SECONDS * 1000);

    const assessment = await Assessment.create({
      user: userId,
      userId,
      skill,
      status: "in_progress",
      startedAt: now,
      expiresAt,
      durationSeconds: DURATION_SECONDS,
      totalPoints: orderedQuestions.reduce(
        (sum, question) => sum + getQuestionPoints(question),
        0
      ),
      score: 0,
      questions: orderedQuestions.map((question) => ({
        questionId: question._id,
        stage: getQuestionStage(question),
        answer: "",
        pointsEarned: 0,
        maxPoints: getQuestionPoints(question),
        isCorrect: false,
        evaluated: false,
      })),
    });

    return res.status(201).json({
      success: true,
      message: "Assessment started.",
      assessmentId: assessment._id,
      skill: assessment.skill,
      startedAt: assessment.startedAt,
      expiresAt: assessment.expiresAt,
      durationSeconds: DURATION_SECONDS,
      totalQuestions: orderedQuestions.length,
      stages: STAGES,
    });
  } catch (error) {
    console.error("startAssessment error:", error);
    return sendError(res, error);
  }
}


async function startCompanyAssessment(req, res) {
  try {
    const userId = getUserId(req);
    const { invitationId } = req.params;
    const { skill } = req.body;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(invitationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid invitation ID.",
      });
    }

    if (!skill) {
      return res.status(400).json({
        success: false,
        message: "Please select a skill.",
      });
    }

    const invitation = await CandidateAssessment.findOne({
      _id: invitationId,
      candidateId: userId,
      candidateConsent: "granted",
    }).populate("jobProfileId", "jobTitle requiredSkills status");

    if (!invitation || !invitation.jobProfileId) {
      return res.status(404).json({
        success: false,
        message: "Accepted invitation not found.",
      });
    }

    const job = invitation.jobProfileId;

    if (job.status !== "active") {
      return res.status(400).json({
        success: false,
        message: "This job assessment is no longer active.",
      });
    }

    const allowedSkills = (job.requiredSkills || []).flatMap(
      (item) => getSkillAliases(item).map(normalizeSkill)
    );

    if (!getSkillAliases(skill).some(
      (item) => allowedSkills.includes(normalizeSkill(item))
    )) {
      return res.status(400).json({
        success: false,
        message: "Selected skill is not required for this job.",
      });
    }

    if (invitation.status === "completed") {
      return res.status(409).json({
        success: false,
        message: "This assessment has already been completed.",
      });
    }

   if (invitation.status === "in-progress") {
  const existingAssessment = await Assessment.findOne({
    _id: invitation.assessmentId,
    userId,
    candidateAssessmentId: invitation._id,
    assessmentType: "company",
    status: "in_progress",
  }).lean();

  if (!existingAssessment) {
    return res.status(409).json({
      success: false,
      message: "The existing company assessment could not be found.",
    });
  }

  if (
    existingAssessment.expiresAt &&
    new Date(existingAssessment.expiresAt).getTime() <= Date.now()
  ) {
    return res.status(410).json({
      success: false,
      message: "The assessment time has expired. Please contact the company.",
    });
  }

  const questionIds = existingAssessment.questions.map(
    (item) => item.questionId
  );

  const questionDocs = await Question.find({
    _id: { $in: questionIds },
  }).lean();

  const questionMap = new Map(
    questionDocs.map((question) => [
      String(question._id),
      question,
    ])
  );

  const safeQuestions = existingAssessment.questions.map((item) => {
    const question = questionMap.get(String(item.questionId));

    if (!question) return null;

    const {
      correctAnswer,
      answer,
      expectedAnswer,
      modelAnswer,
      evaluationRubric,
      requiredKeywords,
      keywords,
      ...safeQuestion
    } = question;

    return safeQuestion;
  });

  if (safeQuestions.some((question) => !question)) {
    return res.status(500).json({
      success: false,
      message: "Some assessment questions are no longer available.",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Company assessment resumed.",
    assessmentId: existingAssessment._id,
    skill: existingAssessment.skill,
    startedAt: existingAssessment.startedAt,
    expiresAt: existingAssessment.expiresAt,
    durationSeconds: existingAssessment.durationSeconds,
    totalQuestions: safeQuestions.length,
    questions: safeQuestions,
  });
}

    const availableQuestions = await findQuestionsForSkill(skill);

    const selectedQuestions = STAGES.map((stage) => {
      const stageQuestions = availableQuestions.filter(
        (question) => getQuestionStage(question) === stage
      );

      return shuffleArray(stageQuestions)[0];
    });

    if (selectedQuestions.some((question) => !question)) {
      return res.status(400).json({
        success: false,
        message: "Not enough published questions for all assessment stages.",
      });
    }

    const now = new Date();
    const expiresAt = new Date(
      now.getTime() + DURATION_SECONDS * 1000
    );

    const assessment = await Assessment.create({
      user: userId,
      userId,
      skill,
      assessmentType: "company",
      candidateAssessmentId: invitation._id,
      status: "in_progress",
      startedAt: now,
      expiresAt,
      durationSeconds: DURATION_SECONDS,
      totalQuestions: selectedQuestions.length,
      totalPoints: selectedQuestions.reduce(
        (sum, question) => sum + getQuestionPoints(question),
        0
      ),
      score: 0,
      questions: selectedQuestions.map((question) => ({
        questionId: question._id,
        stage: getQuestionStage(question),
        answer: "",
        pointsEarned: 0,
        maxPoints: getQuestionPoints(question),
        isCorrect: false,
        evaluated: false,
      })),
    });

    invitation.assessmentId = assessment._id;
    invitation.status = "in-progress";
    await invitation.save();

    const safeQuestions = selectedQuestions.map((question) => {
      const {
        correctAnswer,
        answer,
        expectedAnswer,
        modelAnswer,
        evaluationRubric,
        requiredKeywords,
        keywords,
        ...safeQuestion
      } = question;

      return safeQuestion;
    });

    return res.status(201).json({
      success: true,
      message: "Company assessment started.",
      assessmentId: assessment._id,
      skill,
      startedAt: now,
      expiresAt,
      durationSeconds: DURATION_SECONDS,
      totalQuestions: safeQuestions.length,
      questions: safeQuestions,
    });
  } catch (error) {
    console.error("startCompanyAssessment error:", error);
    return sendError(res, error);
  }
}




async function submitAssessment(req, res) {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const assessmentId =
      req.params.assessmentId ||
      req.body.assessmentId ||
      req.body.id;

    if (!assessmentId || !mongoose.Types.ObjectId.isValid(assessmentId)) {
      return res.status(400).json({
        success: false,
        message: "A valid assessmentId is required.",
      });
    }

    const assessment = await Assessment.findOne({
      _id: assessmentId,
      $or: [{ user: userId }, { userId }],
    });

    if (!assessment) {
      return res.status(404).json({
        success: false,
        message: "Assessment not found.",
      });
    }

   if (assessment.status === "completed") {
  if (assessment.assessmentType === "company") {
    const totalPoints = Number(assessment.totalPoints || 0);

    const percentage =
      totalPoints > 0
        ? Math.round(
            (Number(assessment.score || 0) / totalPoints) * 10000
          ) / 100
        : 0;

 const candidateAssessment =
  await CandidateAssessment.findOne({
    _id: assessment.candidateAssessmentId,
    candidateId: userId,
    assessmentId: assessment._id,
    candidateConsent: "granted",
    status: { $in: ["in-progress", "completed"] },
  });

    if (!candidateAssessment) {
      return res.status(404).json({
        success: false,
        message: "Linked company invitation was not found.",
      });
    }

    candidateAssessment.score = percentage;
    candidateAssessment.status = "completed";
    candidateAssessment.completedAt =
      assessment.completedAt || new Date();

    await candidateAssessment.save();

    return res.status(200).json({
      success: true,
      message: "Company assessment submission recovered.",
      assessmentId: assessment._id,
      status: "completed",
      percentage,
    });
  }

  return res.status(409).json({
    success: false,
    message: "This assessment has already been submitted.",
    assessmentId: assessment._id,
  });
}

    const submittedAnswers = req.body.answers ?? req.body.questions;

    if (
      !Array.isArray(submittedAnswers) &&
      (!submittedAnswers || typeof submittedAnswers !== "object")
    ) {
      return res.status(400).json({
        success: false,
        message: "Answers must be provided as an array or object.",
      });
    }

    const questionIds = assessment.questions.map((item) =>
      String(item.questionId || item.question)
    );

    const questions = await Question.find({
      _id: { $in: questionIds },
    }).lean();

    const questionMap = new Map(
      questions.map((question) => [String(question._id), question])
    );

    const answerMap = new Map();

    if (Array.isArray(submittedAnswers)) {
      for (const item of submittedAnswers) {
        if (!item || typeof item !== "object") continue;

        const id = String(item.questionId || item._id || item.id || "");
        if (id) answerMap.set(id, item);
      }
    } else {
      for (const [id, answer] of Object.entries(submittedAnswers)) {
        answerMap.set(String(id), answer);
      }
    }

    let totalScore = 0;
    let totalPoints = 0;
    let evaluatedCount = 0;

    const stageStats = Object.fromEntries(
      STAGES.map((stage) => [
        stage,
        { score: 0, maxPoints: 0, correct: 0, total: 0, evaluated: 0 },
      ])
    );

    for (const item of assessment.questions) {
      const id = String(item.questionId || item.question);
      const question = questionMap.get(id);

      if (!question) {
        return res.status(500).json({
          success: false,
          message: `Question ${id} linked to this assessment no longer exists.`,
        });
      }

      const submitted = answerMap.get(id);
      const rawAnswer = getSubmittedAnswer(submitted);
      const stage = getQuestionStage(question);
      const maxPoints = getQuestionPoints(question);

      let evaluation = {
        evaluated: false,
        isCorrect: false,
        pointsEarned: 0,
        maxPoints,
        feedback: "This question was not evaluated.",
      };

      if (submitted !== undefined && submitted !== null) {
        const hasOptions =
          Array.isArray(question.options) && question.options.length > 0;

        if (
          stage === "CONCEPT" ||
          stage === "OUTPUT" ||
          (["DEBUG", "MODIFICATION"].includes(stage) && hasOptions)
        ) {
          evaluation = evaluateMcq(question, rawAnswer, submitted);
        } else if (["CODING", "DEBUG", "MODIFICATION"].includes(stage)) {
          evaluation = await evaluateCode(question, submitted);
        } else if (stage === "EXPLANATION") {
          evaluation = evaluateExplanation(question, rawAnswer);
        }
      }

      item.answer = String(rawAnswer ?? "");
      item.stage = stage;
      item.pointsEarned = evaluation.pointsEarned;
      item.maxPoints = maxPoints;
      item.isCorrect = evaluation.isCorrect;
      item.evaluated = evaluation.evaluated;
      item.feedback = evaluation.feedback || "";

      totalScore += evaluation.pointsEarned;
      totalPoints += maxPoints;

      const stats = stageStats[stage];

      if (stats) {
        stats.score += evaluation.pointsEarned;
        stats.maxPoints += maxPoints;
        stats.total += 1;

        if (evaluation.evaluated) stats.evaluated += 1;
        if (evaluation.isCorrect) stats.correct += 1;
      }

      if (evaluation.evaluated) evaluatedCount++;
    }

    
    assessment.score = Math.round(totalScore * 100) / 100;
    assessment.totalPoints = totalPoints;
    assessment.status = "completed";
    assessment.submittedAt = new Date();
    assessment.completedAt = new Date();
    assessment.stageStats = stageStats;

    const percentage =
      totalPoints > 0
        ? Math.round((totalScore / totalPoints) * 10000) / 100
        : 0;
    
    let candidateAssessment = null;

    // Validate the company invitation before saving the assessment.
    if (assessment.assessmentType === "company") {
      if (!assessment.candidateAssessmentId) {
        return res.status(400).json({
          success: false,
          message: "Company invitation link is missing.",
        });
      }

      candidateAssessment = await CandidateAssessment.findOne({
        _id: assessment.candidateAssessmentId,
        candidateId: userId,
        assessmentId: assessment._id,
        status: "in-progress",
        candidateConsent: "granted",
      });

      if (!candidateAssessment) {
        return res.status(404).json({
          success: false,
          message: "Linked company assessment was not found.",
        });
      }
    }

    // Save the completed assessment first.
    await assessment.save();

    // Then synchronize the company invitation.
    if (candidateAssessment) {
      candidateAssessment.score = percentage;
      candidateAssessment.status = "completed";
      candidateAssessment.completedAt = new Date();

      await candidateAssessment.save();
    }

    // Normal assessment notification only.
    if (assessment.assessmentType !== "company") {
      await createNotification({
        userId,
        type: "ASSESSMENT_COMPLETED",
        title: "Initial Assessment Completed",
        message: `Your initial assessment is complete. You scored ${percentage}%.`,
        metadata: {
          assessmentId: assessment._id,
          score: assessment.score,
          percentage,
        },
      });
    }


    return res.status(200).json({
      success: true,
      message: "Assessment submitted successfully.",
      assessmentId: assessment._id,
      status: assessment.status,
      score: assessment.score,
      totalPoints,
      percentage,
      evaluatedQuestions: evaluatedCount,
      totalQuestions: assessment.questions.length,
      stageStats,
    });
  } catch (error) {
    console.error("submitAssessment error:", error);
    return sendError(res, error);
  }
}

async function getCompanyAssessmentResult(req, res) {
  try {
    const userId = getUserId(req);
    const { invitationId } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(invitationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid invitation ID.",
      });
    }

    const invitation = await CandidateAssessment.findOne({
      _id: invitationId,
      candidateId: userId,
      candidateConsent: "granted",
    }).populate("assessmentId", "skill score totalPoints status startedAt completedAt");

    if (!invitation) {
      return res.status(404).json({
        success: false,
        message: "Company invitation not found.",
      });
    }

    if (
      !invitation.assessmentId ||
      invitation.status !== "completed"
    ) {
      return res.status(400).json({
        success: false,
        message: "Company assessment is not completed yet.",
      });
    }

    const assessment = invitation.assessmentId;

    return res.status(200).json({
      success: true,
      invitationId: invitation._id,
      jobProfileId: invitation.jobProfileId,
      status: invitation.status,
      score: invitation.score,
      skill: assessment.skill,
      totalPoints: assessment.totalPoints,
      startedAt: assessment.startedAt,
      completedAt: invitation.completedAt,
    });
  } catch (error) {
    console.error("getCompanyAssessmentResult error:", error);
    return sendError(res, error);
  }
}



async function getAssessmentResult(req, res) {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const assessmentId =
      req.params.assessmentId ||
      req.params.id ||
      req.query.assessmentId;

    if (!assessmentId || !mongoose.Types.ObjectId.isValid(assessmentId)) {
      return res.status(400).json({
        success: false,
        message: "A valid assessmentId is required.",
      });
    }

    const assessment = await Assessment.findOne({
      _id: assessmentId,
      $or: [{ user: userId }, { userId }],
    }).lean();

    if (!assessment) {
      return res.status(404).json({
        success: false,
        message: "Assessment result not found.",
      });
    }

    const questionIds = (assessment.questions || []).map((item) =>
      String(item.questionId || item.question)
    );

    const questions = await Question.find({
      _id: { $in: questionIds },
    })
      .select(
        "skill stage type category title question text points options explanation"
      )
      .lean();

    const questionMap = new Map(
      questions.map((question) => [String(question._id), question])
    );

    const resultQuestions = (assessment.questions || []).map((item) => {
      const id = String(item.questionId || item.question || "");
      const question = questionMap.get(id);

      return {
        questionId: id,
        stage: item.stage ||
          getQuestionStage(question || {}),
        answer: item.answer ?? "",
        pointsEarned: Number(item.pointsEarned || 0),
        maxPoints: Number(item.maxPoints || 0),
        isCorrect: Boolean(item.isCorrect),
        evaluated: Boolean(item.evaluated),
        feedback: item.feedback || "",
        question: question
          ? {
              title: question.title || "",
              text: question.text || "",
              question: question.question || "",
              type: question.type || "",
              category: question.category || "",
              options: Array.isArray(question.options) ? question.options : [],
            }
          : null,
      };
    });

    const totalPoints = Number(assessment.totalPoints || 0);
    const score = Number(assessment.score || 0);

    const percentage =
      totalPoints > 0
        ? Math.round((score / totalPoints) * 10000) / 100
        : 0;

    const stageStats = {};

    for (const stage of STAGES) {
      const items = resultQuestions.filter(
        (item) => item.stage === stage
      );

      stageStats[stage] = {
        total: items.length,
        evaluated: items.filter((item) => item.evaluated).length,
        correct: items.filter((item) => item.isCorrect).length,
        score: items.reduce((sum, item) => sum + item.pointsEarned, 0),
        maxPoints: items.reduce((sum, item) => sum + item.maxPoints, 0),
      };
    }

    return res.status(200).json({
      success: true,
      assessmentId: assessment._id,
      skill: assessment.skill,
      status: assessment.status,
      startedAt: assessment.startedAt,
      submittedAt: assessment.submittedAt || assessment.completedAt || null,
      durationSeconds: assessment.durationSeconds || DURATION_SECONDS,
      score,
      totalPoints,
      percentage,
      stageStats,
      questions: resultQuestions,
    });
  } catch (error) {
    console.error("getAssessmentResult error:", error);
    return sendError(res, error);
  }
}

module.exports = {
  getAssessmentQuestions,
  startAssessment,
  startCompanyAssessment,
  submitAssessment,
  getCompanyAssessmentResult,
  getAssessmentResult,
};