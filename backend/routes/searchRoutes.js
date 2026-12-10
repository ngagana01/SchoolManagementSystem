const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const { globalSearch } = require("../controllers/searchController");

router.get(
  "/",
  authMiddleware,
  roleMiddleware(
    "admin",
    "principal",
    "teacher",
    "student",
    "accountant",
    "librarian"
  ),
  globalSearch
);

module.exports = router;