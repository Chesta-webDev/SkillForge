
require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const SkillCurriculum = require("../models/SkillCurriculum");
const curriculumData = require("../data/skillCurriculumData");

const seedSkillCurriculum = async () => {
  try {
    await connectDB();

    console.log("\nStarting Skill Curriculum Seed...\n");

    let inserted = 0;
    let updated = 0;

    for (const skill of curriculumData) {
      const result = await SkillCurriculum.updateOne(
        { skillId: skill.skillId },
        { $set: skill },
        {
          upsert: true,
          runValidators: true,
        }
      );

      if (result.upsertedCount > 0) {
        inserted++;
        console.log(`INSERTED: ${skill.displayName}`);
      } else if (result.modifiedCount > 0) {
        updated++;
        console.log(`UPDATED: ${skill.displayName}`);
      } else {
        console.log(`UNCHANGED: ${skill.displayName}`);
      }
    }

    const totalSkills = await SkillCurriculum.countDocuments({
      active: true,
    });

    const savedSkills = await SkillCurriculum.find(
      { active: true },
      { skillId: 1, topics: 1 }
    );

    const totalTopics = savedSkills.reduce(
      (total, skill) => total + skill.topics.length,
      0
    );

    const totalSubtopics = savedSkills.reduce(
      (total, skill) =>
        total +
        skill.topics.reduce(
          (count, topic) => count + topic.subtopics.length,
          0
        ),
      0
    );

    console.log("\n========== SEED SUMMARY ==========");
    console.log("Inserted:", inserted);
    console.log("Updated:", updated);
    console.log("Active Skills:", totalSkills);
    console.log("Total Topics:", totalTopics);
    console.log("Total Subtopics:", totalSubtopics);
    console.log("\nCURRICULUM SEED COMPLETED");
  } catch (error) {
    console.error("\nCURRICULUM SEED FAILED:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
    console.log("MongoDB connection closed.");
  }
};

seedSkillCurriculum();
