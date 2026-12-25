const Notification = require("../models/Notification");

const createNotification = async ({
  userId,
  type,
  title,
  message,
  metadata = {},
  dedupeKey,
}) => {
  try {
    if (!userId) return null;

    return await Notification.create({
      userId,
      type,
      title,
      message,
      metadata,
      dedupeKey,
    });
  } catch (error) {
if (error.code === 11000 && dedupeKey) {
  console.log("Duplicate notification skipped:", dedupeKey);
} else {
  console.error("Notification creation error:", error.message);
}
    return null;
  }
};

module.exports = { createNotification };
