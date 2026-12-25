
require("dotenv").config();

const mongoose = require("mongoose");
const DailyQuestion = require("../models/DailyQuestion");

const migrateDailyQuestions = async () => {
  try {
    const mongoURI =
      process.env.MONGO_URI ||
      "mongodb://127.0.0.1:27017/Skill_Forge";

    await mongoose.connect(mongoURI);

    console.log("MongoDB connected for migration.");

    const beforeCount = await DailyQuestion.countDocuments();

    console.log(`Questions found: ${beforeCount}`);

    const result = await DailyQuestion.collection.updateMany(
      {},
      [
        {
          $set: {
            source: {
              $cond: [
                {
                  $in: [
                    { $ifNull: ["$source", ""] },
                    ["", null],
                  ],
                },
                "MANUAL",
                "$source",
              ],
            },

            status: {
              $cond: [
                {
                  $in: [
                    { $ifNull: ["$status", ""] },
                    ["", null],
                  ],
                },
                "PUBLISHED",
                "$status",
              ],
            },

            cognitiveLevel: {
              $ifNull: ["$cognitiveLevel", "UNDERSTAND"],
            },

            subtopic: {
              $ifNull: ["$subtopic", ""],
            },

            variantGroupId: {
              $ifNull: ["$variantGroupId", ""],
            },

            estimatedTime: {
              $ifNull: ["$estimatedTime", 2],
            },

            explanation: {
              $ifNull: ["$explanation", ""],
            },

            tags: {
              $ifNull: ["$tags", []],
            },
          },
        },
      ]
    );

    const afterCount = await DailyQuestion.countDocuments();

    const statusSummary = await DailyQuestion.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    console.log("\n========== MIGRATION REPORT ==========");
    console.log("Questions before:", beforeCount);
    console.log("Questions after:", afterCount);
    console.log("Documents matched:", result.matchedCount);
    console.log("Documents modified:", result.modifiedCount);
    console.log("\nStatus summary:");

    console.log(statusSummary);

    console.log("\nMigration completed successfully.");

  } catch (error) {
    console.error("Migration failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB disconnected.");
  }
};

migrateDailyQuestions();
