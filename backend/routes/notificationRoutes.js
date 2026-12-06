
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  getMyNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  sendNotification
} = require("../controllers/notificationController");

// All notification routes require login.
router.use(authMiddleware);
// ADMIN: Send notification to selected audience
router.post("/send", sendNotification);

// GET /api/notifications
router.get("/", getMyNotifications);

// GET /api/notifications/unread-count
router.get("/unread-count", getUnreadCount);

// PUT /api/notifications/read-all
router.put("/read-all", markAllAsRead);

// PUT /api/notifications/:id/read
router.put("/:id/read", markAsRead);

// DELETE /api/notifications/:id
router.delete("/:id", deleteNotification);

module.exports = router;
