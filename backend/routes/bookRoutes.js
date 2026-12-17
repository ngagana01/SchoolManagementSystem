
const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const demoReadOnlyMiddleware = require("../middleware/demoReadOnlyMiddleware");

const {
  addBook,
  getBooks,
  getBookById,
  updateBook,
  deleteBook,
  issueBook,
  getIssuedBooks,
  returnBook,
} = require("../controllers/bookController");

// Issued book routes - keep these before /
router.post(
  "/issued-books",
  authMiddleware,
  demoReadOnlyMiddleware,
  roleMiddleware("admin", "librarian"),
  issueBook
);
router.get(
  "/issued-books",
  authMiddleware,
  roleMiddleware("admin", "librarian"),
  getIssuedBooks
);
router.put(
  "/issued-books/:id/return",
  authMiddleware,
  demoReadOnlyMiddleware,
  roleMiddleware("admin", "librarian"),
  returnBook
);


// Normal book routes
router.post("/", authMiddleware, demoReadOnlyMiddleware,roleMiddleware("admin", "librarian"), addBook);
router.get(
  "/",
  authMiddleware,
  roleMiddleware("admin", "librarian", "teacher", "student"),
  getBooks
);

router.get(
  "/:id",
  authMiddleware,
  roleMiddleware("admin", "librarian", "teacher", "student"),
  getBookById
);
router.put(
  "/:id",
  authMiddleware,
  demoReadOnlyMiddleware,
  roleMiddleware("admin", "librarian"),
  updateBook
);

router.delete(
  "/:id",
  authMiddleware,
  demoReadOnlyMiddleware,
  roleMiddleware("admin", "librarian"),
  deleteBook
);

module.exports = router;
