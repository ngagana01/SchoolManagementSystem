
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const upload = require("../middleware/upload");

const {
  addExpense,
  getAllExpenses,
  getSingleExpense,
  updateExpense,
  deleteExpense,
} = require("../controllers/expenseController");

// All expense routes require login
router.use(authMiddleware);

// ========================================
// ADD EXPENSE
// Admin and Accountant
// ========================================
router.post(
  "/",
  roleMiddleware("admin", "accountant"),
  upload.single("receipt"),
  addExpense
);

// ========================================
// VIEW ALL EXPENSES
// Admin, Principal and Accountant
// ========================================
router.get(
  "/",
  roleMiddleware("admin", "principal", "accountant"),
  getAllExpenses
);

// ========================================
// VIEW SINGLE EXPENSE
// Admin, Principal and Accountant
// ========================================
router.get(
  "/:id",
  roleMiddleware("admin", "principal", "accountant"),
  getSingleExpense
);

// ========================================
// UPDATE EXPENSE
// Admin and Accountant
// ========================================
router.put(
  "/:id",
  roleMiddleware("admin", "accountant"),
  upload.single("receipt"),
  updateExpense
);

// ========================================
// DELETE EXPENSE
// Admin and Accountant
// ========================================
router.delete(
  "/:id",
  roleMiddleware("admin", "accountant"),
  deleteExpense
);

module.exports = router;
