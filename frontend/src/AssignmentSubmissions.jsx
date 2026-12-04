

import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Layout from "./components/Layout";
import PageTitle from "./components/PageTitle";
import api from "./utils/api";
import "./Assignments.css";
import { showSuccess, showError, showWarning } from "./utils/toast";

const FILE_BASE_URL = "http://localhost:5000";

function AssignmentSubmissions() {
  const { id } = useParams();

  const [assignment, setAssignment] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [notSubmitted, setNotSubmitted] = useState([]);
  const [counts, setCounts] = useState({
    total: 0,
    submitted: 0,
    notSubmitted: 0,
    evaluated: 0,
  });

  const [reviews, setReviews] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchSubmissions = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        `/assignments/${id}/submissions`
      );

      const data = response.data?.data || [];

      setAssignment(response.data?.assignment || null);
      setSubmissions(data);
      setNotSubmitted(response.data?.notSubmitted || []);

      setCounts({
        total: response.data?.totalStudents || 0,
        submitted: response.data?.submittedCount || data.length,
        notSubmitted: response.data?.notSubmittedCount || 0,
        evaluated: response.data?.evaluatedCount || 0,
      });

      const reviewValues = {};

      data.forEach((item) => {
        reviewValues[item._id] = {
          marksObtained:
            item.marksObtained === null ||
            item.marksObtained === undefined
              ? ""
              : String(item.marksObtained),
          teacherRemarks: item.teacherRemarks || "",
          answers: (item.answers || []).map((answer) => ({
            questionId: answer.questionId,
            marksObtained:
              answer.marksObtained === null ||
              answer.marksObtained === undefined
                ? ""
                : String(answer.marksObtained),
            teacherRemarks: answer.teacherRemarks || "",
          })),
        };
      });

      setReviews(reviewValues);
    } catch (err) {
      console.error("Fetch submissions error:", err);
      showError(
        err.response?.data?.message ||
        "Unable to load submissions."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, [id]);

  const handleReviewChange = (submissionId, field, value) => {
    setReviews((previous) => ({
      ...previous,
      [submissionId]: {
        ...previous[submissionId],
        [field]: value,
      },
    }));
  };

  const handleQuestionReviewChange = (
    submissionId,
    questionId,
    field,
    value
  ) => {
    setReviews((previous) => {
      const current = previous[submissionId] || {};
      const updatedAnswers = [...(current.answers || [])];

      const index = updatedAnswers.findIndex(
        (item) => String(item.questionId) === String(questionId)
      );

      if (index === -1) return previous;

      updatedAnswers[index] = {
        ...updatedAnswers[index],
        [field]: value,
      };

      return {
        ...previous,
        [submissionId]: {
          ...current,
          answers: updatedAnswers,
        },
      };
    });
  };

  const isOnlineTest = () =>
    ["Quiz", "Class Test"].includes(assignment?.assignmentType);

  const handleSaveReview = async (submissionId) => {
    const review = reviews[submissionId];

    if (!review) return;

    if (!isOnlineTest()) {
      if (
        review.marksObtained !== "" &&
        (!Number.isFinite(Number(review.marksObtained)) ||
          Number(review.marksObtained) < 0 ||
          (assignment?.totalMarks != null &&
            Number(review.marksObtained) > assignment.totalMarks))
      ) {
        showError("Please enter valid marks within the maximum marks.");
        return;
      }
    } else {
      const invalidQuestionMarks = (review.answers || []).some(
        (answer) =>
          answer.marksObtained !== "" &&
          (!Number.isFinite(Number(answer.marksObtained)) ||
            Number(answer.marksObtained) < 0)
      );

      if (invalidQuestionMarks) {
        showWarning("Please enter valid marks for each question.");
        return;
      }
    }

    try {
      setSaving(submissionId);
    

      const payload = isOnlineTest()
        ? {
            answers: review.answers.map((answer) => ({
              questionId: answer.questionId,
              marksObtained:
                answer.marksObtained === ""
                  ? 0
                  : Number(answer.marksObtained),
              teacherRemarks: answer.teacherRemarks,
            })),
            teacherRemarks: review.teacherRemarks,
          }
        : {
            marksObtained: review.marksObtained,
            teacherRemarks: review.teacherRemarks,
          };

      const response = await api.put(
        `/assignments/submissions/${submissionId}/review`,
        payload
      );

      showSuccess(
        response.data?.message ||
        "Submission reviewed successfully."
      );

      await fetchSubmissions();
    } catch (err) {
      console.error("Save review error:", err);
      showError(
        err.response?.data?.message ||
        "Unable to save review."
      );
    } finally {
      setSaving("");
    }
  };

  const getFileUrl = (path) => {
    if (!path) return "";
    return path.startsWith("http")
      ? path
      : `${FILE_BASE_URL}${path}`;
  };

  const getStudentName = (student) =>
    [
      student?.firstName,
      student?.middleName,
      student?.lastName,
    ]
      .filter(Boolean)
      .join(" ") || "-";

  const getQuestion = (questionId) =>
    assignment?.questions?.find(
      (question) => String(question._id) === String(questionId)
    );

  const getAnswerForQuestion = (submission, questionId) =>
    submission.answers?.find(
      (answer) => String(answer.questionId) === String(questionId)
    );

  const getAnswerText = (question, answer) => {
    if (!answer) return "No answer";

    if (question.questionType === "MCQ") {
      return (
        question.options?.[answer.selectedOptionIndex]?.optionText ||
        "No answer"
      );
    }

    if (question.questionType === "True/False") {
      return answer.booleanAnswer === true
        ? "True"
        : answer.booleanAnswer === false
        ? "False"
        : "No answer";
    }

    return answer.answerText || "No answer";
  };

  return (
    <Layout>
      <div className="assignments-page">
        <PageTitle title="Assignment Submissions" />

    

        {assignment && (
          <div className="assignment-card">
            <h3>{assignment.title}</h3>
            <p>
              {assignment.subjectName} | Class {assignment.className} -
              Section {assignment.section}
            </p>
            <p>
              <strong>Type:</strong> {assignment.assignmentType}
            </p>
            <p>
              <strong>Maximum Marks:</strong>{" "}
              {assignment.totalMarks ?? "-"}
            </p>
            <p>
              <strong>Due Date:</strong>{" "}
              {assignment.dueDate
                ? new Date(assignment.dueDate).toLocaleString("en-IN")
                : "-"}
            </p>
          </div>
        )}

        <div className="assignment-card">
          <h3>Submission Summary</h3>

          <div className="assignment-summary-grid">
            <div className="assignment-summary-item">
              <strong>{counts.total}</strong>
              <span>Total Students</span>
            </div>
            <div className="assignment-summary-item">
              <strong>{counts.submitted}</strong>
              <span>Submitted</span>
            </div>
            <div className="assignment-summary-item">
              <strong>{counts.notSubmitted}</strong>
              <span>Not Submitted</span>
            </div>
            <div className="assignment-summary-item">
              <strong>{counts.evaluated}</strong>
              <span>Evaluated</span>
            </div>
          </div>
        </div>

        <div className="assignment-card">
          <div className="assignment-list-heading">
            <h3>Student Submissions</h3>
            <button
              type="button"
              className="assignment-refresh-btn"
              onClick={fetchSubmissions}
              disabled={loading}
            >
              <i className="bi bi-arrow-clockwise"></i> Refresh
            </button>
          </div>

          {loading ? (
            <p>Loading submissions...</p>
          ) : submissions.length === 0 ? (
            <div className="assignment-empty">
              No students have submitted this assignment yet.
            </div>
          ) : (
            <div className="assignment-submission-list">
              {submissions.map((item) => {
                const student = item.student || {};
                const review = reviews[item._id] || {};

                return (
                  <div
                    className="assignment-review-card"
                    key={item._id}
                  >
                    <div className="assignment-review-heading">
                      <div>
                        <h4>{getStudentName(student)}</h4>
                        <p>
                          Student ID: {student.studentId || "-"}
                        </p>
                      </div>

                      <span
                        className={`assignment-status ${
                          item.status === "Late"
                            ? "draft"
                            : item.status === "Reviewed"
                            ? "published"
                            : "submitted"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>

                    <p>
                      <strong>Submitted:</strong>{" "}
                      {item.submittedAt
                        ? new Date(item.submittedAt).toLocaleString("en-IN")
                        : "-"}
                    </p>

                    {item.answer && (
                      <div className="assignment-student-answer">
                        <strong>Student Answer</strong>
                        <p>{item.answer}</p>
                      </div>
                    )}

                    {item.attachment && (
                      <p>
                        <a
                          href={getFileUrl(item.attachment)}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <i className="bi bi-paperclip"></i>{" "}
                          View Submitted File
                        </a>
                      </p>
                    )}

                    {isOnlineTest() && item.answers?.length > 0 && (
                      <div className="assignment-question-reviews">
                        <h4>Test Answers and Evaluation</h4>

                        {item.answers.map((answer) => {
                          const question = getQuestion(answer.questionId);
                          const answerReview =
                            review.answers?.find(
                              (entry) =>
                                String(entry.questionId) ===
                                String(answer.questionId)
                            ) || {};

                          if (!question) return null;

                          const isWritten = [
                            "Short Answer",
                            "Long Answer",
                          ].includes(question.questionType);

                          return (
                            <div
                              className="assignment-question-card"
                              key={String(answer.questionId)}
                            >
                              <h4>
                                {question.questionText}
                                <span>{question.marks} marks</span>
                              </h4>

                              <p>
                                <strong>Question Type:</strong>{" "}
                                {question.questionType}
                              </p>

                              <div className="assignment-student-answer">
                                <strong>Student's Answer</strong>
                                <p>{getAnswerText(question, answer)}</p>
                              </div>

                              {isWritten ? (
                                <>
                                  <div className="assignment-field">
                                    <label>
                                      Marks (out of {question.marks})
                                    </label>
                                    <input
                                      type="number"
                                      min="0"
                                      max={question.marks}
                                      value={
                                        answerReview.marksObtained ?? ""
                                      }
                                      onChange={(e) =>
                                        handleQuestionReviewChange(
                                          item._id,
                                          answer.questionId,
                                          "marksObtained",
                                          e.target.value
                                        )
                                      }
                                      placeholder="Enter marks"
                                    />
                                  </div>

                                  <div className="assignment-field">
                                    <label>Question Remarks</label>
                                    <textarea
                                      rows="2"
                                      value={
                                        answerReview.teacherRemarks || ""
                                      }
                                      onChange={(e) =>
                                        handleQuestionReviewChange(
                                          item._id,
                                          answer.questionId,
                                          "teacherRemarks",
                                          e.target.value
                                        )
                                      }
                                      placeholder="Enter feedback"
                                    />
                                  </div>
                                </>
                              ) : (
                                <p>
                                  <strong>Auto Marks:</strong>{" "}
                                  {answer.marksObtained ?? 0} /{" "}
                                  {question.marks}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <div className="assignment-review-form">
                      <h4>Overall Evaluation</h4>

                      {!isOnlineTest() && (
                        <div className="assignment-field">
                          <label>
                            Marks (out of {assignment?.totalMarks ?? "—"})
                          </label>
                          <input
                            type="number"
                            min="0"
                            max={assignment?.totalMarks ?? undefined}
                            value={review.marksObtained ?? ""}
                            onChange={(e) =>
                              handleReviewChange(
                                item._id,
                                "marksObtained",
                                e.target.value
                              )
                            }
                            placeholder="Enter marks"
                          />
                        </div>
                      )}

                      <div className="assignment-field">
                        <label>Overall Teacher Remarks</label>
                        <textarea
                          rows="2"
                          value={review.teacherRemarks || ""}
                          onChange={(e) =>
                            handleReviewChange(
                              item._id,
                              "teacherRemarks",
                              e.target.value
                            )
                          }
                          placeholder="Enter overall feedback"
                        />
                      </div>

                      <button
                        type="button"
                        className="assignment-publish-btn"
                        onClick={() => handleSaveReview(item._id)}
                        disabled={saving === item._id}
                      >
                        {saving === item._id
                          ? "Saving..."
                          : "Save Evaluation"}
                      </button>

                      {item.evaluationStatus && (
                        <p>
                          <strong>Evaluation Status:</strong>{" "}
                          {item.evaluationStatus}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="assignment-card">
          <h3>Students Who Have Not Submitted</h3>

          {loading ? (
            <p>Loading students...</p>
          ) : notSubmitted.length === 0 ? (
            <div className="assignment-empty">
              All students have submitted this assignment.
            </div>
          ) : (
            <div className="assignment-table-wrapper">
              <table className="assignment-table">
                <thead>
                  <tr>
                    <th>Student ID</th>
                    <th>Student Name</th>
                    <th>Class</th>
                    <th>Section</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {notSubmitted.map((student) => (
                    <tr key={student._id}>
                      <td>{student.studentId || "-"}</td>
                      <td>{getStudentName(student)}</td>
                      <td>{student.currentClass || "-"}</td>
                      <td>{student.section || "-"}</td>
                      <td>
                        <span className="assignment-status draft">
                          Not Submitted
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

export default AssignmentSubmissions;
