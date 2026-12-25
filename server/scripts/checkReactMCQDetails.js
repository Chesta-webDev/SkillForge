
require("dotenv").config({
  path: require("path").resolve(__dirname, "../.env"),
});

const mongoose = require("mongoose");
const DailyQuestion = require("../models/DailyQuestion");

async function checkReactMCQDetails() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected\n");

    const questions = await DailyQuestion.find({
      skill: /^react(?:\.js)?$/i,
      status: "PUBLISHED",
      type: { $in: ["MCQ", "CONCEPT"] },
    }).lean();

    console.log("Total React MCQ/CONCEPT questions:", questions.length);

    questions.forEach((q, index) => {
      const validOptions =
        Array.isArray(q.options) && q.options.length >= 2;

      const validAnswer =
        Number.isInteger(q.correctAnswer) &&
        q.correctAnswer >= 0 &&
        q.correctAnswer < (q.options || []).length;

      console.log(`\nQuestion ${index + 1}`);
      console.log("ID:", q._id);
      console.log("Skill:", q.skill);
      console.log("Type:", q.type);
      console.log("Topic:", q.topic);
      console.log("Options count:", q.options?.length || 0);
      console.log("Correct answer:", q.correctAnswer);
      console.log("Valid options:", validOptions);
      console.log("Valid answer:", validAnswer);
      console.log("Overall valid:", validOptions && validAnswer);
    });
  } catch (error) {
    console.error(error);
  } finally {
    await mongoose.disconnect();
  }
}

checkReactMCQDetails();
