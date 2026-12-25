
require("dotenv").config({
  path: require("path").resolve(__dirname, "../.env"),
});

const mongoose = require("mongoose");
const DailyAssessment = require("../models/DailyAssessment");
const DailyQuestion = require("../models/DailyQuestion");

const checkDailyAssessmentHistory = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected\n");

    const assessments = await DailyAssessment.find({})
      .sort({ dateKey: 1, createdAt: 1 })
      .lean();

    console.log(`Total Daily Assessments: ${assessments.length}\n`);

    for (const assessment of assessments) {
      console.log("====================================");
      console.log("Date:", assessment.dateKey);
      console.log("Assessment ID:", assessment._id);
      console.log("Journey ID:", assessment.journeyId);
      console.log("Status:", assessment.status);
      console.log("Questions:");

      for (const item of assessment.questions || []) {
        const questionId = item.questionId || item;
        const question = await DailyQuestion.findById(questionId)
          .select("skill topic subtopic type difficulty question")
          .lean();

        if (!question) {
          console.log("Question not found:", questionId);
          continue;
        }

        console.log({
          id: String(question._id),
          skill: question.skill,
          topic: question.topic,
          type: question.type,
          difficulty: question.difficulty,
          question: question.question,
        });
      }
    }
  } catch (error) {
    console.error("Error:", error);
  } finally {
    await mongoose.disconnect();
  }
};

checkDailyAssessmentHistory();
