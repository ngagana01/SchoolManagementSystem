
const Student = require("../models/Student");
const Employee = require("../models/Employee");
const FeePayment = require("../models/FeePayment");
const StudentAttendance = require("../models/StudentAttendance");
const Expense = require("../models/Expense");

exports.getDashboardStats = async (req, res) => {
  try {
    // Get today's date
    const now = new Date();

    const today =
      `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

    // Fetch all dashboard statistics
    const [
      totalStudents,
      totalEmployees,
      feeResult,
      expenseResult,
      attendanceResult,
    ] = await Promise.all([
      // Total students
      Student.countDocuments(),

      // Total employees
      Employee.countDocuments(),

      // Total fee collection
      FeePayment.aggregate([
        {
          $group: {
            _id: null,
            totalIncome: { $sum: "$amount" },
          },
        },
      ]),

      // Total expenses
      Expense.aggregate([
        {
          $group: {
            _id: null,
            totalExpenses: { $sum: "$amount" },
          },
        },
      ]),

      // Today's attendance
      StudentAttendance.aggregate([
        {
          $match: {
            date: today,
          },
        },
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    // Calculate total income
    const totalIncome =
      feeResult[0]?.totalIncome || 0;

    // Calculate total expenses
    const totalExpenses =
      expenseResult[0]?.totalExpenses || 0;

    // Attendance summary
    const attendance = {
      present: 0,
      absent: 0,
      leave: 0,
    };

    attendanceResult.forEach((item) => {
      if (item._id === "Present") {
        attendance.present = item.count;
      } else if (item._id === "Absent") {
        attendance.absent = item.count;
      } else if (item._id === "Leave") {
        attendance.leave = item.count;
      }
    });

    // Calculate attendance percentage
    const attendanceTotal =
      attendance.present +
      attendance.absent +
      attendance.leave;

    const attendancePercentage =
      attendanceTotal > 0
        ? Math.round(
            (attendance.present / attendanceTotal) * 100
          )
        : 0;

    // Send dashboard response
    return res.status(200).json({
      success: true,
      data: {
        totalStudents,
        totalEmployees,
        totalIncome,
        totalExpenses,
        attendance,
        attendancePercentage,
        attendanceDate: today,
      },
    });

  } catch (error) {
    console.error("Dashboard stats error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load dashboard statistics.",
      error: error.message,
    });
  }
};
