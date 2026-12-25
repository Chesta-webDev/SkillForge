
require("dotenv").config();
const mongoose = require("mongoose");
const Question = require("./models/Question");

async function main() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");

    const questions = await Question.find(
      {},
      { skill: 1, type: 1, stage: 1, topic: 1, status: 1, active: 1 }
    ).lean();

    console.log("Total questions:", questions.length);
    console.table(
      questions.map((q) => ({
        id: String(q._id),
        skill: q.skill,
        stage: q.stage,
        type: q.type,
        topic: q.topic,
        status: q.status,
        active: q.active,
      }))
    );
  } catch (error) {
    console.error(error);
  } finally {
    await mongoose.disconnect();
  }
}

main();
