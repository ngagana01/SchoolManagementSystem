const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const {
  getFeeCollectionReport,
} = require("../controllers/feeReportController");

// View fee collection report - Admin, Accountant and Principal
router.get(
  "/",
  authMiddleware,
  roleMiddleware("admin", "accountant", "principal"),
  getFeeCollectionReport
);

module.exports = router;