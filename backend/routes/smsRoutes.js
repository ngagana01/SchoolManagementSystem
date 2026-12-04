
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const { sendTestSMS } = require("../controllers/smsController");

// All SMS routes require authentication
router.use(authMiddleware);

// Only Admin can send test SMS
router.post(
  "/test",
  roleMiddleware("admin"),
  sendTestSMS
);

module.exports = router;
