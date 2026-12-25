
const curriculum = require("../data/skillCurriculumData");

const errors = [];
const warnings = [];

const validLevels = ["BEGINNER", "INTERMEDIATE", "ADVANCED"];

const validTypes = ["MCQ", "CODING", "DEBUG"];

const validEvaluators = [
  "MCQ",
  "JUDGE0",
  "BROWSER",
  "API_TEST",
  "MONGO_QUERY",
  "SQL_EXECUTOR",
  "COMMAND_SIMULATOR",
];

const skillIds = new Set();

for (const skill of curriculum) {
  if (skillIds.has(skill.skillId)) {
    errors.push(`Duplicate skillId: ${skill.skillId}`);
  }

  skillIds.add(skill.skillId);

  const topicIds = new Set();
  const subtopicIds = new Set();

  for (const topic of skill.topics) {
    if (topicIds.has(topic.topicId)) {
      errors.push(
        `${skill.skillId}: Duplicate topicId ${topic.topicId}`
      );
    }

    topicIds.add(topic.topicId);

    if (!validLevels.includes(topic.level)) {
      errors.push(
        `${topic.topicId}: Invalid level ${topic.level}`
      );
    }

    if (!topic.subtopics.length) {
      warnings.push(`${topic.topicId}: No subtopics defined`);
    }

    for (const subtopic of topic.subtopics) {
      if (subtopicIds.has(subtopic.subtopicId)) {
        errors.push(
          `${skill.skillId}: Duplicate subtopicId ${subtopic.subtopicId}`
        );
      }

      subtopicIds.add(subtopic.subtopicId);
    }

    const types = new Set();

    for (const item of topic.questionTypes) {
      if (!validTypes.includes(item.type)) {
        errors.push(
          `${topic.topicId}: Invalid question type ${item.type}`
        );
      }

      if (!validEvaluators.includes(item.evaluator)) {
        errors.push(
          `${topic.topicId}: Invalid evaluator ${item.evaluator}`
        );
      }

      if (types.has(item.type)) {
        errors.push(
          `${topic.topicId}: Duplicate question type ${item.type}`
        );
      }

      types.add(item.type);
    }

    for (const type of validTypes) {
      if (!types.has(type)) {
        warnings.push(
          `${topic.topicId}: Missing question type ${type}`
        );
      }
    }
  }

 for (const topic of skill.topics) {
  if (!Array.isArray(topic.prerequisites)) {
    errors.push(
      `${skill.skillId}/${topic.topicId}: prerequisites must be an array. Found: ${JSON.stringify(topic.prerequisites)}`
    );
    continue;
  }

  for (const prerequisite of topic.prerequisites) {
    if (!topicIds.has(prerequisite)) {
      errors.push(`${topic.topicId}: Missing prerequisite ${prerequisite}`);
    }

    if (prerequisite === topic.topicId) {
      errors.push(`${topic.topicId}: Topic cannot depend on itself`);
    }
  }
}
}

console.log("\n========== CURRICULUM VALIDATION ==========\n");

console.log("Skills:", curriculum.length);

console.log(
  "Topics:",
  curriculum.reduce((total, skill) => total + skill.topics.length, 0)
);

console.log(
  "Subtopics:",
  curriculum.reduce(
    (total, skill) =>
      total +
      skill.topics.reduce(
        (count, topic) => count + topic.subtopics.length,
        0
      ),
    0
  )
);

console.log("\nErrors:", errors.length);

errors.forEach((error, index) => {
  console.log(`${index + 1}. ERROR: ${error}`);
});

console.log("\nWarnings:", warnings.length);

warnings.forEach((warning, index) => {
  console.log(`${index + 1}. WARNING: ${warning}`);
});

if (errors.length > 0) {
  console.log("\nVALIDATION FAILED");
  process.exitCode = 1;
} else {
  console.log("\nVALIDATION PASSED");
}
