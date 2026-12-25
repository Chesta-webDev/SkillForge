require("dotenv").config();

const mongoose = require("mongoose");
const DailyQuestion = require("../models/DailyQuestion");

async function checkReactQuestions() {
  try {
    await mongoose.connect(
      process.env.MONGO_URI ||
      "mongodb://127.0.0.1:27017/Skill_Forge"
    );

    console.log("MongoDB Connected");

    const data = await DailyQuestion.aggregate([
      {
        $match: {
          skill: { $regex: /^react(\.js)?$/i },
        },
      },
      {
        $group: {
          _id: {
            type: "$type",
            status: "$status",
            evaluator: "$evaluator",
          },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { "_id.type": 1 },
      },
    ]);

    console.log("\nReact Question Bank:");
    console.log(JSON.stringify(data, null, 2));
  } catch (error) {
    console.error("Error:", error);
  } finally {
    await mongoose.disconnect();
  }
}

checkReactQuestions();