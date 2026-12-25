require("dotenv").config({
  path: require("path").resolve(__dirname, "../.env"),
});

const mongoose = require("mongoose");
const DailyQuestion = require("../models/DailyQuestion");

async function checkQuestions() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
console.log("Mongo URI loaded:", Boolean(process.env.MONGO_URI));
    const result = await DailyQuestion.aggregate([
      {
        $group: {
          _id: {
            skill: "$skill",
            type: "$type",
            evaluator: "$evaluator",
            status: "$status",
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.skill": 1, "_id.type": 1 } },
    ]);

    console.log("\nDAILY QUESTION BANK:");
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

checkQuestions();
