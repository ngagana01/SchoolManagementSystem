
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const {
  createFeesStructure,
  getAllFeesStructures,
  deleteFeesStructure,
} = require("../controllers/feesStructureController");

// Create fees structure - Admin only
router.post(
  "/",
  authMiddleware,
  roleMiddleware("admin"),
  createFeesStructure
);

// View fees structures - Admin, Principal, Accountant
router.get(
  "/",
  authMiddleware,
  roleMiddleware("admin", "principal", "accountant"),
  getAllFeesStructures
);

// Delete fees structure - Admin only
router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware("admin"),
  deleteFeesStructure
);

module.exports = router;
