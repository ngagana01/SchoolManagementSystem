
const Expense = require("../models/Expense");

// ========================================
// ADD NEW EXPENSE
// Admin and Accountant
// ========================================
exports.addExpense = async (req, res) => {
  try {
    const {
      expenseTitle,
      category,
      description,
      amount,
      expenseDate,
      paidTo,
      paymentMethod,
    } = req.body;

    if (
      !expenseTitle ||
      !category ||
      amount === undefined ||
      !expenseDate ||
      !paymentMethod
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required expense details.",
      });
    }

    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Expense amount must be greater than zero.",
      });
    }

    const parsedDate = new Date(expenseDate);

    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid expense date.",
      });
    }

    const expenseData = {
      expenseTitle,
      category,
      description,
      amount: Number(amount),
      expenseDate: parsedDate,
      paidTo,
      paymentMethod,
      createdBy: req.user._id,
    };

    if (req.file) {
      expenseData.receipt = `/uploads/${req.file.filename}`;
    }

    const expense = await Expense.create(expenseData);

    return res.status(201).json({
      success: true,
      message: "Expense added successfully.",
      data: expense,
    });
  } catch (error) {
    console.error("Add Expense Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to add expense.",
    });
  }
};


// ========================================
// GET ALL EXPENSES
// Admin, Principal and Accountant
// ========================================
exports.getAllExpenses = async (req, res) => {
  try {
    const { category, startDate, endDate } = req.query;

    const filter = {};

    if (category) {
      filter.category = category;
    }

    if (startDate || endDate) {
      filter.expenseDate = {};

      if (startDate) {
        const start = new Date(startDate);

        if (Number.isNaN(start.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid start date.",
          });
        }

        start.setHours(0, 0, 0, 0);
        filter.expenseDate.$gte = start;
      }

      if (endDate) {
        const end = new Date(endDate);

        if (Number.isNaN(end.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid end date.",
          });
        }

        end.setHours(23, 59, 59, 999);
        filter.expenseDate.$lte = end;
      }
    }

    const expenses = await Expense.find(filter)
      .populate("createdBy", "name email")
      .sort({ expenseDate: -1, createdAt: -1 });

    const totalAmount = expenses.reduce(
      (total, expense) => total + expense.amount,
      0
    );

    return res.status(200).json({
      success: true,
      count: expenses.length,
      totalAmount,
      data: expenses,
    });
  } catch (error) {
    console.error("Get Expenses Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch expenses.",
    });
  }
};


// ========================================
// GET SINGLE EXPENSE
// ========================================
exports.getSingleExpense = async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id)
      .populate("createdBy", "name email");

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: expense,
    });
  } catch (error) {
    console.error("Get Single Expense Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch expense.",
    });
  }
};


// ========================================
// UPDATE EXPENSE
// Admin and Accountant
// ========================================
exports.updateExpense = async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found.",
      });
    }

    const allowedFields = [
      "expenseTitle",
      "category",
      "description",
      "amount",
      "expenseDate",
      "paidTo",
      "paymentMethod",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        expense[field] = req.body[field];
      }
    });

    if (req.body.amount !== undefined) {
      if (
        !Number.isFinite(Number(req.body.amount)) ||
        Number(req.body.amount) <= 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Expense amount must be greater than zero.",
        });
      }

      expense.amount = Number(req.body.amount);
    }

    if (req.body.expenseDate !== undefined) {
      const parsedDate = new Date(req.body.expenseDate);

      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid expense date.",
        });
      }

      expense.expenseDate = parsedDate;
    }

    if (req.file) {
      expense.receipt = `/uploads/${req.file.filename}`;
    }

    await expense.save();

    return res.status(200).json({
      success: true,
      message: "Expense updated successfully.",
      data: expense,
    });
  } catch (error) {
    console.error("Update Expense Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to update expense.",
    });
  }
};


// ========================================
// DELETE EXPENSE
// Admin and Accountant
// ========================================
exports.deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found.",
      });
    }

    await Expense.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Expense deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Expense Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete expense.",
    });
  }
};
