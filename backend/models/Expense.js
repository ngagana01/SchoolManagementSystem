
const mongoose = require("mongoose");

const expenseSchema = new mongoose.Schema(
  {
    expenseTitle: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      required: true,
      enum: [
        "Salary",
        "Electricity",
        "Water",
        "Maintenance",
        "Stationery",
        "Transportation",
        "Furniture",
        "Equipment",
        "Events",
        "Internet",
        "Other",
      ],
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    amount: {
      type: Number,
      required: true,
      min: [0.01, "Expense amount must be greater than zero"],
    },

    expenseDate: {
      type: Date,
      required: true,
      default: Date.now,
    },

    paidTo: {
      type: String,
      trim: true,
      default: "",
    },

    paymentMethod: {
      type: String,
      required: true,
      enum: [
        "Cash",
        "UPI",
        "Bank Transfer",
        "Cheque",
        "Card",
        "Other",
      ],
    },

    receipt: {
      type: String,
      default: "",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

expenseSchema.index({ expenseDate: -1 });
expenseSchema.index({ category: 1 });

module.exports = mongoose.model("Expense", expenseSchema);
