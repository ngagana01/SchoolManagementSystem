
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const User = require("../models/User");
const Student = require("../models/Student");
const Employee = require("../models/Employee");
const Class = require("../models/Class");
const Subject = require("../models/Subject");
const StudentMarks = require("../models/StudentMarks");
const FeesStructure = require("../models/FeesStructure");
const FeePayment = require("../models/FeePayment");
const StudentFeeAssignment = require("../models/StudentFeeAssignment");
const Book = require("../models/Book");
const Assignment = require("../models/Assignment");
const AssignmentSubmission = require("../models/AssignmentSubmission");

const demoAccounts = [
  {
    name: "Demo Admin",
    email: "demo.admin@schooldemo.com",
    role: "admin",
    passwordEnv: "DEMO_ADMIN_PASSWORD",
  },
  {
    name: "Demo Teacher",
    email: "demo.teacher@schooldemo.com",
    role: "teacher",
    passwordEnv: "DEMO_TEACHER_PASSWORD",
  },
  {
    name: "Demo Student",
    email: "demo.student@schooldemo.com",
    role: "student",
    passwordEnv: "DEMO_STUDENT_PASSWORD",
  },
  {
    name: "Demo Accountant",
    email: "demo.accountant@schooldemo.com",
    role: "accountant",
    passwordEnv: "DEMO_ACCOUNTANT_PASSWORD",
  },
  {
    name: "Demo Librarian",
    email: "demo.librarian@schooldemo.com",
    role: "librarian",
    passwordEnv: "DEMO_LIBRARIAN_PASSWORD",
  },
];

const createDemoAccounts = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing from backend .env");
    }

    for (const account of demoAccounts) {
      if (!process.env[account.passwordEnv]) {
        throw new Error(
          `Missing environment variable: ${account.passwordEnv}`
        );
      }

      if (process.env[account.passwordEnv].length < 12) {
        throw new Error(
          `${account.passwordEnv} must contain at least 12 characters`
        );
      }
    }

    await mongoose.connect(process.env.MONGO_URI, {
  dbName: "school_management_demo",
});
    console.log("MongoDB Connected");
const currentDatabase = mongoose.connection.name;

if (currentDatabase !== "school_management_demo") {
  throw new Error(
    `Safety check failed. Connected to unexpected database: ${currentDatabase}`
  );
}

console.log("Connected to isolated demo database:", currentDatabase);
// Final safety check: ensure this database contains no unrelated school data.
// Final safety check: allow only expected demo collections.
const allowedCollections = [
  "demo_setup",
  "users",
  "students",
  "employees",
  "classes",
  "subjects",
  "studentmarks",
  "feesstructures",
  "feepayments",
  "studentfeeassignments",
  "books",
  "assignments",
  "assignmentsubmissions",
];

const existingCollections = await mongoose.connection.db
  .listCollections()
  .toArray();

const unexpectedCollections = existingCollections
  .map((collection) => collection.name)
  .filter(
    (name) =>
      !allowedCollections.includes(name) &&
      !name.startsWith("system.")
  );

if (unexpectedCollections.length > 0) {
  throw new Error(
    `Safety check failed. Unexpected collections found: ${unexpectedCollections.join(", ")}`
  );
}

console.log("Demo database collection safety check passed.");

// Confirm all expected collections are empty before initial seeding.
for (const model of [
  User,
  Student,
  Employee,
  Class,
  Subject,
  StudentMarks,
  FeesStructure,
  FeePayment,
  StudentFeeAssignment,
  Book,
  Assignment,
  AssignmentSubmission,
]) {
  const count = await model.countDocuments();

  if (count > 0) {
    throw new Error(
      `Safety check failed: ${model.modelName} contains ${count} documents.`
    );
  }
}

console.log("Demo database is empty and ready for initial seeding.");
// Check ALL demo account emails before creating any accounts.
for (const account of demoAccounts) {
  const existingUser = await User.findOne({
    email: account.email,
  });

  if (existingUser && existingUser.isDemo !== true) {
    throw new Error(
      `Safety check failed: ${account.email} belongs to a non-demo account. No demo accounts were created.`
    );
  }
}

console.log("All demo account email checks passed.");

const createdUsers = {};

    for (const account of demoAccounts) {
      let user = await User.findOne({ email: account.email });

      if (user && user.isDemo !== true) {
        throw new Error(
          `Safety check: ${account.email} already belongs to a non-demo account. No account was changed.`
        );
      }

      if (!user) {
        const hashedPassword = await bcrypt.hash(
          process.env[account.passwordEnv],
          12
        );

        user = await User.create({
          name: account.name,
          email: account.email,
          password: hashedPassword,
          role: account.role,
          isActive: true,
          isDemo: true,
        });

        console.log(`Created demo ${account.role} account`);
      } else {
        console.log(`Demo ${account.role} account already exists`);
      }

      createdUsers[account.role] = user;
    }

    // Create or link the demo student record.
    const studentUser = createdUsers.student;

    let student = await Student.findOne({ user: studentUser._id });

    if (!student) {
      const existingStudent = await Student.findOne({
        studentId: "DEMO-STU-001",
      });

      if (existingStudent) {
        throw new Error(
          "DEMO-STU-001 already exists and is not linked to the demo student."
        );
      }

      student = await Student.create({
        studentId: "DEMO-STU-001",
        firstName: "Demo",
        lastName: "Student",
        currentClass: "1",
        section: "A",
        academicYear: "2026-27",
        user: studentUser._id,
      });

      console.log("Created demo student profile");
    }

    // Create or link the demo teacher record.
    const teacherUser = createdUsers.teacher;

    let teacher = await Employee.findOne({ user: teacherUser._id });

    if (!teacher) {
      const existingEmployee = await Employee.findOne({
        employeeId: "DEMO-EMP-001",
      });

      if (existingEmployee) {
        throw new Error(
          "DEMO-EMP-001 already exists and is not linked to the demo teacher."
        );
      }

      teacher = await Employee.create({
        employeeId: "DEMO-EMP-001",
        name: "Demo Teacher",
        role: "Teacher",
        contact: "0000000000",
        email: teacherUser.email,
        monthlySalary: 0,
        isActive: true,
        user: teacherUser._id,
      });

      console.log("Created demo teacher profile");
    }
    // Create demo class
let demoClass = await Class.findOne({
  className: "1",
  section: "A",
  isDemo: true,
});

if (!demoClass) {
  demoClass = await Class.create({
    className: "1",
    section: "A",
    boys: 1,
    girls: 0,
    totalStudents: 1,
    isDemo: true,
  });

  console.log("Created demo class");
}

// Create demo subjects assigned to demo teacher
let demoSubject = await Subject.findOne({
  className: "1",
  section: "A",
  isDemo: true,
});

if (!demoSubject) {
  demoSubject = await Subject.create({
    className: "1",
    section: "A",
    subjects: [
      {
        subjectName: "Mathematics",
        subjectTeacher: "Demo Teacher",
        teacherUser: teacherUser._id,
        marks: 100,
      },
      {
        subjectName: "English",
        subjectTeacher: "Demo Teacher",
        teacherUser: teacherUser._id,
        marks: 100,
      },
      {
        subjectName: "Science",
        subjectTeacher: "Demo Teacher",
        teacherUser: teacherUser._id,
        marks: 100,
      },
    ],
    isDemo: true,
  });

  console.log("Created demo subjects");
}
// Create sample marks for demo student
const demoMarks = [
  {
    subjectName: "Mathematics",
    obtainedMarks: 85,
  },
  {
    subjectName: "English",
    obtainedMarks: 78,
  },
  {
    subjectName: "Science",
    obtainedMarks: 92,
  },
];

for (const mark of demoMarks) {
  const existingMark = await StudentMarks.findOne({
    student: student._id,
    subjectName: mark.subjectName,
    examName: "Unit Test 1",
    academicYear: "2026-27",
  });

  if (!existingMark) {
    await StudentMarks.create({
      student: student._id,
      teacher: teacherUser._id,
      className: "1",
      section: "A",
      academicYear: "2026-27",
      subjectName: mark.subjectName,
      examName: "Unit Test 1",
      maxMarks: 100,
      obtainedMarks: mark.obtainedMarks,
      remarks: "Good performance",
      isPublished: true,
      publishedAt: new Date(),
    });
  }
}

console.log("Created demo student marks");
// =====================================
// CREATE DEMO FEE STRUCTURE
// =====================================

const demoFeeStructures = [
  { feeType: "Tuition Fee", amount: 12000 },
  { feeType: "Exam Fee", amount: 1000 },
  { feeType: "Transport Fee", amount: 3000 },
];

for (const fee of demoFeeStructures) {
  const existingFee = await FeesStructure.findOne({
    className: "1",
    section: "A",
    feeType: fee.feeType,
  });

  if (!existingFee) {
    await FeesStructure.create({
      className: "1",
      section: "A",
      feeType: fee.feeType,
      amount: fee.amount,
    });
  }
}

// =====================================
// CREATE DEMO FEE PAYMENT
// =====================================

const existingPayment = await FeePayment.findOne({
  student: student._id,
  feeType: "Exam Fee",
  remarks: "Demo sample payment",
});

if (!existingPayment) {
  await FeePayment.create({
    student: student._id,
    feeType: "Exam Fee",
    amount: 500,
    paymentDate: new Date(),
    paymentMethod: "Cash",
    receiptNumber: "DEMO-RECEIPT-001",
    remarks: "Demo sample payment",
  });
}

console.log("Created demo fee records");
// =====================================
// CREATE DEMO STUDENT FEE ASSIGNMENTS
// =====================================

const demoStudentFees = [
  {
    feeType: "Tuition Fee",
    standardAmount: 12000,
    finalAmount: 12000,
  },
  {
    feeType: "Exam Fee",
    standardAmount: 1000,
    finalAmount: 1000,
  },
  {
    feeType: "Transport Fee",
    standardAmount: 3000,
    finalAmount: 3000,
  },
];

for (const fee of demoStudentFees) {
  const existingAssignment = await StudentFeeAssignment.findOne({
    student: student._id,
    academicYear: "2026-27",
    feeType: fee.feeType,
  });

  if (!existingAssignment) {
    await StudentFeeAssignment.create({
      student: student._id,
      academicYear: "2026-27",
      feeType: fee.feeType,
      standardAmount: fee.standardAmount,
      discountAmount: 0,
      finalAmount: fee.finalAmount,
      dueDate: new Date("2027-03-31"),
      status: "Active",
    });
  }
}

console.log("Created demo student fee assignments");
// =====================================
// CREATE DEMO LIBRARY BOOKS
// =====================================

const demoBooks = [
  {
    bookId: "DEMO-BOOK-001",
    title: "Mathematics for Beginners",
    category: "Education",
    author: "Demo Author",
    totalCopies: 5,
    availableCopies: 5,
  },
  {
    bookId: "DEMO-BOOK-002",
    title: "English Grammar",
    category: "Education",
    author: "Demo Author",
    totalCopies: 4,
    availableCopies: 4,
  },
  {
    bookId: "DEMO-BOOK-003",
    title: "Science Around Us",
    category: "Science",
    author: "Demo Author",
    totalCopies: 3,
    availableCopies: 3,
  },
];

for (const bookData of demoBooks) {
  const existingBook = await Book.findOne({
    bookId: bookData.bookId,
  });

  if (!existingBook) {
    await Book.create(bookData);
  }
}

console.log("Created demo library books");
// =====================================
// CREATE DEMO ASSIGNMENTS
// =====================================

let demoAssignment = await Assignment.findOne({
  title: "Demo Mathematics Homework",
  teacher: teacherUser._id,
});

if (!demoAssignment) {
  demoAssignment = await Assignment.create({
    title: "Demo Mathematics Homework",
    assignmentType: "Homework",
    instructions: "Complete the sample mathematics questions.",
    className: "1",
    section: "A",
    subjectName: "Mathematics",
    teacher: teacherUser._id,
    academicYear: "2026-27",
    assignedDate: new Date(),
    dueDate: new Date("2027-03-31"),
    isPublished: true,
    publishedAt: new Date(),
    totalMarks: 20,
  });
}

// =====================================
// CREATE DEMO STUDENT SUBMISSION
// =====================================

const existingSubmission = await AssignmentSubmission.findOne({
  assignment: demoAssignment._id,
  student: student._id,
});

if (!existingSubmission) {
  await AssignmentSubmission.create({
    assignment: demoAssignment._id,
    student: student._id,
    answer: "This is a sample demo student submission.",
    submittedAt: new Date(),
    status: "Submitted",
    evaluationStatus: "Pending",
  });
}

console.log("Created demo assignment and submission");

    console.log("\nDemo account setup completed.");
    console.log("No existing real account passwords were changed.");
  } catch (error) {
    console.error("Demo account setup failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

createDemoAccounts();
