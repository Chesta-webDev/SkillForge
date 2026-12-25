
require("dotenv").config();

const mongoose = require("mongoose");
const DailyQuestion = require("../models/DailyQuestion");
const questions = require("../data/dailyQuestions.json");

async function seedDailyQuestions() {
  try {
   await mongoose.connect("mongodb://127.0.0.1:27017/Skill_Forge");
    console.log("MongoDB connected");

    const formattedQuestions = questions.map((q) => ({
      sourceQuestionId: q.id,
      skill: q.skill,
      topic: q.topic,
      difficulty: q.difficulty.toUpperCase(),
      question: q.question,
      options: q.options,
      correctAnswer: q.correctAnswer,
      points: 1,
    }));

    let inserted = 0;
    let skipped = 0;

    for (const question of formattedQuestions) {
      const result = await DailyQuestion.updateOne(
        {
          skill: question.skill,
          topic: question.topic,
          question: question.question,
        },
        { $setOnInsert: question },
        { upsert: true }
      );

      if (result.upsertedCount > 0) {
        inserted++;
      } else {
        skipped++;
      }
    }

    console.log(`New questions inserted: ${inserted}`);
    console.log(`Existing questions skipped: ${skipped}`);
  } catch (error) {
    console.error("Seeding failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

seedDailyQuestions();