
const Student = require("../models/Student");
const Employee = require("../models/Employee");
const Subject = require("../models/Subject");
const SchoolClass = require("../models/Class");
const Book = require("../models/Book");

// Escape special regex characters in the search text.
const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Global Search
exports.globalSearch = async (req, res) => {
  try {
    const query = String(req.query.q || "").trim();

    if (query.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Enter at least 2 characters to search.",
      });
    }

    if (query.length > 60) {
      return res.status(400).json({
        success: false,
        message: "Search text is too long.",
      });
    }

    const role = String(req.user.role || "").toLowerCase();
    const regex = new RegExp(escapeRegex(query), "i");

    const results = [];

    // --------------------------------
    // ADMIN AND PRINCIPAL
    // --------------------------------
    if (["admin", "principal"].includes(role)) {
      
const [students, employees, classes, subjects, books] =
  await Promise.all([
    Student.find({
      $or: [
        { firstName: regex },
        { middleName: regex },
        { lastName: regex },
        { studentId: regex },
      ],
    })
      .select("studentId firstName middleName lastName currentClass section")
      .limit(5)
      .lean(),

    Employee.find({
      isActive: true,
      $or: [
        { name: regex },
        { employeeId: regex },
        { role: regex },
      ],
    })
      .select("name employeeId role")
      .limit(5)
      .lean(),

    SchoolClass.find({
      $or: [
        { className: regex },
        { section: regex },
      ],
    })
      .select("className section totalStudents")
      .limit(5)
      .lean(),

    Subject.find({
      "subjects.subjectName": regex,
    })
      .select("className section subjects")
      .limit(5)
      .lean(),

    role === "admin"
      ? Book.find({
          $or: [
            { bookId: regex },
            { title: regex },
            { author: regex },
            { category: regex },
          ],
        })
          .select("bookId title author category availableCopies")
          .limit(5)
          .lean()
      : Promise.resolve([]),
  ]);

      students.forEach((student) => {
        results.push({
          type: "Student",
          id: student._id,
          title: [
            student.firstName,
            student.middleName,
            student.lastName,
          ].filter(Boolean).join(" "),
          subtitle: `Admission No: ${student.studentId} | Class ${student.currentClass} - ${student.section}`,
          link: `/ViewStudent/${student._id}`,
        });
      });

      employees.forEach((employee) => {
        results.push({
          type: "Employee",
          id: employee._id,
          title: employee.name,
          subtitle: `${employee.employeeId} | ${employee.role}`,
          link: `/EmployeeDetails/${employee._id}`,
        });
      });

      classes.forEach((item) => {
        results.push({
          type: "Class",
          id: item._id,
          title: `Class ${item.className} - Section ${item.section || ""}`,
          subtitle: `${item.totalStudents || 0} students`,
          link: "/viewAllClass",
        });
      });

      subjects.forEach((item) => {
        item.subjects
          .filter((subject) => regex.test(subject.subjectName))
          .forEach((subject) => {
            results.push({
              type: "Subject",
              id: subject._id,
              title: subject.subjectName,
              subtitle: `Class ${item.className} - Section ${item.section}`,
              link: "/ViewClassSubjects",
            });
          });
      });
      books.forEach((book) => {
  results.push({
    type: "Book",
    id: book._id,
    title: book.title,
    subtitle: `${book.bookId} | ${book.author} | Available: ${book.availableCopies}`,
    link: "/view-all-books",
  });
});
}

    

    // --------------------------------
    // TEACHER
    // --------------------------------
    else if (role === "teacher") {
      const assignedSubjects = await Subject.find({
        "subjects.teacherUser": req.user._id,
      }).lean();

      const assignedClasses = assignedSubjects.map((item) => ({
        className: item.className,
        section: item.section,
      }));

      const studentConditions = assignedClasses.map((item) => ({
        currentClass: item.className,
        section: item.section,
      }));

      const [students, subjects] = await Promise.all([
        studentConditions.length
          ? Student.find({
              $or: studentConditions,
              $and: [
                {
                  $or: [
                    { firstName: regex },
                    { middleName: regex },
                    { lastName: regex },
                    { studentId: regex },
                  ],
                },
              ],
            })
              .select("studentId firstName middleName lastName currentClass section")
              .limit(5)
              .lean()
          : [],

        Promise.resolve(assignedSubjects),
      ]);

      students.forEach((student) => {
        results.push({
          type: "Student",
          id: student._id,
          title: [
            student.firstName,
            student.middleName,
            student.lastName,
          ].filter(Boolean).join(" "),
          subtitle: `Admission No: ${student.studentId} | Class ${student.currentClass} - ${student.section}`,
          link: `/ViewStudent/${student._id}`,
        });
      });

      subjects.forEach((item) => {
        item.subjects
          .filter(
            (subject) =>
              String(subject.teacherUser) === String(req.user._id) &&
              regex.test(subject.subjectName)
          )
          .forEach((subject) => {
            results.push({
              type: "Subject",
              id: subject._id,
              title: subject.subjectName,
              subtitle: `Class ${item.className} - Section ${item.section}`,
              link: "/ViewClassSubjects",
            });
          });
      });
    }

    // --------------------------------
    // ACCOUNTANT
    // --------------------------------
    else if (role === "accountant") {
      const [students, classes] = await Promise.all([
        Student.find({
          $or: [
            { firstName: regex },
            { middleName: regex },
            { lastName: regex },
            { studentId: regex },
          ],
        })
          .select("studentId firstName middleName lastName currentClass section")
          .limit(5)
          .lean(),

        SchoolClass.find({
          $or: [
            { className: regex },
            { section: regex },
          ],
        })
          .select("className section totalStudents")
          .limit(5)
          .lean(),
      ]);

      students.forEach((student) => {
        results.push({
          type: "Student",
          id: student._id,
          title: [
            student.firstName,
            student.middleName,
            student.lastName,
          ].filter(Boolean).join(" "),
          subtitle: `Admission No: ${student.studentId} | Class ${student.currentClass} - ${student.section}`,
          link: `/ViewStudent/${student._id}`,
        });
      });

      classes.forEach((item) => {
        results.push({
          type: "Class",
          id: item._id,
          title: `Class ${item.className} - Section ${item.section || ""}`,
          subtitle: `${item.totalStudents || 0} students`,
          link: "/viewAllClass",
        });
      });
    }

    // --------------------------------
    // STUDENT
    // --------------------------------
    else if (role === "student") {
      const student = await Student.findOne({
        user: req.user._id,
        $or: [
          { firstName: regex },
          { middleName: regex },
          { lastName: regex },
          { studentId: regex },
        ],
      })
        .select("studentId firstName middleName lastName currentClass section")
        .lean();

      if (student) {
        results.push({
          type: "My Profile",
          id: student._id,
          title: [
            student.firstName,
            student.middleName,
            student.lastName,
          ].filter(Boolean).join(" "),
          subtitle: `Class ${student.currentClass} - Section ${student.section}`,
          link: "/user-profile",
        });
      }
    }

    // --------------------------------
    // LIBRARIAN
    // --------------------------------
    else if (role === "librarian") {
      const books = await Book.find({
        $or: [
          { bookId: regex },
          { title: regex },
          { author: regex },
          { category: regex },
        ],
      })
        .select("bookId title author category availableCopies")
        .limit(10)
        .lean();

      books.forEach((book) => {
        results.push({
          type: "Book",
          id: book._id,
          title: book.title,
          subtitle: `${book.bookId} | ${book.author} | Available: ${book.availableCopies}`,
          link: "/view-all-books",
        });
      });
    }

    return res.status(200).json({
      success: true,
      count: results.length,
      data: results.slice(0, 15),
    });
  } catch (error) {
    console.error("Global Search Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to perform search.",
    });
  }
};
