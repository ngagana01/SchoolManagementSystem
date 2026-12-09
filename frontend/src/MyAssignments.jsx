

import React, { useEffect, useState } from "react";
import Layout from "./components/Layout";
import PageTitle from "./components/PageTitle";
import api from "./utils/api";
import "./Assignments.css";

import {
  showSuccess,
  showError,
  showWarning,
} from "./utils/toast";
const FILE_BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000";

function MyAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [answers, setAnswers] = useState({});
  const [writtenAnswers, setWrittenAnswers] = useState({});
  const [files, setFiles] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState("");
 
  const fetchAssignments = async () => {
    try {
      setLoading(true);
      

      const response = await api.get("/assignments/my");
      setAssignments(response.data?.data || []);
    } catch (err) {
      console.error("Fetch student assignments error:", err);
      showError(
        err.response?.data?.message ||
        "Unable to load your assignments."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, []);

  const isOnlineTest = (item) =>
    ["Quiz", "Class Test"].includes(item.assignmentType);

  const handleWrittenAnswerChange = (assignmentId, questionId, value) => {
    setWrittenAnswers((previous) => ({
      ...previous,
      [assignmentId]: {
        ...(previous[assignmentId] || {}),
        [questionId]: value,
      },
    }));
  };

  const handleOptionChange = (assignmentId, questionId, value) => {
    setAnswers((previous) => ({
      ...previous,
      [assignmentId]: {
        ...(previous[assignmentId] || {}),
        [questionId]: {
          selectedOptionIndex: Number(value),
        },
      },
    }));
  };

  const handleBooleanChange = (assignmentId, questionId, value) => {
    setAnswers((previous) => ({
      ...previous,
      [assignmentId]: {
        ...(previous[assignmentId] || {}),
        [questionId]: {
          booleanAnswer: value === "true",
        },
      },
    }));
  };

  const handleFileChange = (id, file) => {
    setFiles((previous) => ({
      ...previous,
      [id]: file,
    }));
  };

  const handleSubmitHomework = async (e, assignment) => {
    e.preventDefault();
    

    const answer = writtenAnswers[assignment._id]?.general || "";
    const file = files[assignment._id];

    if (!answer.trim() && !file && !assignment.mySubmission) {
      showWarning("Please enter your answer or attach a file.");
      return;
    }

    try {
      setSubmitting(assignment._id);

      const formData = new FormData();
      formData.append("answer", answer);

      if (file) {
        formData.append("attachment", file);
      }

      const response = await api.post(
        `/assignments/${assignment._id}/submit`,
        formData
      );

      showSuccess(
        response.data?.message ||
        "Your assignment has been submitted."
      );

      setWrittenAnswers((previous) => ({
        ...previous,
        [assignment._id]: { general: "" },
      }));

      setFiles((previous) => ({
        ...previous,
        [assignment._id]: null,
      }));

      await fetchAssignments();
    } catch (err) {
      console.error("Assignment submission error:", err);
      showError(
        err.response?.data?.message ||
        "Unable to submit assignment."
      );
    } finally {
      setSubmitting("");
    }
  };

  const handleSubmitTest = async (e, assignment) => {
    e.preventDefault();
    

    const testAnswers = assignment.questions.map((question) => {
      const current =
        answers[assignment._id]?.[question._id] || {};

      if (
        question.questionType === "Short Answer" ||
        question.questionType === "Long Answer"
      ) {
        return {
          questionId: question._id,
          answerText:
            writtenAnswers[assignment._id]?.[question._id] || "",
        };
      }

      return {
        questionId: question._id,
        ...current,
      };
    });

    const missingAnswer = testAnswers.some((answer, index) => {
      const question = assignment.questions[index];

      if (
        question.questionType === "MCQ" &&
        answer.selectedOptionIndex === undefined
      ) {
        return true;
      }

      if (
        question.questionType === "True/False" &&
        answer.booleanAnswer === undefined
      ) {
        return true;
      }

      if (
        ["Short Answer", "Long Answer"].includes(question.questionType) &&
        !String(answer.answerText || "").trim()
      ) {
        return true;
      }

      return false;
    });

    if (missingAnswer) {
      showWarning("Please answer every question before submitting.");
      return;
    }

    if (assignment.mySubmission) {
      showError("You have already submitted this test.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to submit your test? You cannot change your answers afterwards."
    );

    if (!confirmed) return;

    try {
      setSubmitting(assignment._id);

      const response = await api.post(
        `/assignments/${assignment._id}/submit`,
        { answers: testAnswers }
      );

      showSuccess(
        response.data?.message || "Test submitted successfully."
      );

      await fetchAssignments();
    } catch (err) {
      console.error("Test submission error:", err);
      showError(
        err.response?.data?.message ||
        "Unable to submit your test."
      );
    } finally {
      setSubmitting("");
    }
  };

  const getFileUrl = (path) => {
    if (!path) return "";
    return path.startsWith("http")
      ? path
      : `${FILE_BASE_URL}${path}`;
  };

  const formatDate = (date) => {
    if (!date) return "-";
    const parsed = new Date(date);
    return Number.isNaN(parsed.getTime())
      ? "-"
      : parsed.toLocaleString("en-IN");
  };

  const renderPreviousSubmission = (item, submission) => {
    if (!submission) return null;

    const showMarks =
      submission.marksObtained !== null &&
      submission.marksObtained !== undefined;

    return (
      <div className="assignment-submission-info">
        <strong>Your submission</strong>

        {submission.answer && <p>{submission.answer}</p>}

        {submission.attachment && (
          <p>
            <a
              href={getFileUrl(submission.attachment)}
              target="_blank"
              rel="noreferrer"
            >
              View Submitted File
            </a>
          </p>
        )}

        {submission.answers?.length > 0 && (
          <p>
            Your test answers have been submitted successfully.
          </p>
        )}

        <p>
          Submitted: {formatDate(submission.submittedAt)}
        </p>

        {showMarks && (
          <p>
            <strong>Marks:</strong> {submission.marksObtained}
            {item.totalMarks !== null &&
            item.totalMarks !== undefined
              ? ` / ${item.totalMarks}`
              : ""}
          </p>
        )}

        {submission.evaluationStatus && (
          <p>
            <strong>Evaluation:</strong>{" "}
            {submission.evaluationStatus}
          </p>
        )}

        {submission.teacherRemarks && (
          <p>
            <strong>Teacher Remarks:</strong>{" "}
            {submission.teacherRemarks}
          </p>
        )}
      </div>
    );
  };

  return (
    <Layout>
      <div className="assignments-page">
        <PageTitle title="My Assignments" />

        

        {loading ? (
          <div className="assignment-card">
            Loading your assignments...
          </div>
        ) : assignments.length === 0 ? (
          <div className="assignment-card assignment-empty">
            <i className="bi bi-journal-x"></i>
            <h3>No Assignments Available</h3>
            <p>
              Your teacher's published assignments will appear here.
            </p>
          </div>
        ) : (
          <div className="student-assignment-list">
            {assignments.map((item) => {
              const submission = item.mySubmission;
              const onlineTest = isOnlineTest(item);
              const submitted = Boolean(submission);

              return (
                <div
                  className="assignment-card student-assignment-card"
                  key={item._id}
                >
                  <div className="student-assignment-heading">
                    <div>
                      <span className="assignment-type-label">
                        {item.assignmentType}
                      </span>
                      <h3>{item.title}</h3>
                      <p>
                        {item.subjectName} | Class {item.className} -
                        Section {item.section}
                      </p>
                    </div>

                    <span
                      className={`assignment-status ${
                        submitted ? "submitted" : "draft"
                      }`}
                    >
                      {submitted ? submission.status : "Not Submitted"}
                    </span>
                  </div>

                  <div className="student-assignment-details">
                    <p>
                      <strong>Teacher:</strong>{" "}
                      {item.teacher?.name || "Teacher"}
                    </p>
                    <p>
                      <strong>Assigned Date:</strong>{" "}
                      {formatDate(item.assignedDate)}
                    </p>
                    <p>
                      <strong>Due Date:</strong>{" "}
                      {formatDate(item.dueDate)}
                    </p>
                    {item.totalMarks !== null &&
                      item.totalMarks !== undefined && (
                        <p>
                          <strong>Maximum Marks:</strong>{" "}
                          {item.totalMarks}
                        </p>
                      )}
                  </div>

                  <div className="student-assignment-instructions">
                    <strong>Instructions</strong>
                    <p>{item.instructions}</p>
                  </div>

                  {item.attachment && (
                    <p className="assignment-attachment-link">
                      <i className="bi bi-paperclip"></i>{" "}
                      <a
                        href={getFileUrl(item.attachment)}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Download Assignment Attachment
                      </a>
                    </p>
                  )}

                  {renderPreviousSubmission(item, submission)}

                  {onlineTest ? (
                    <form
                      className="student-assignment-submit-form"
                      onSubmit={(e) => handleSubmitTest(e, item)}
                    >
                      <h4>Online {item.assignmentType}</h4>

                      {item.assessmentSettings?.startAt && (
                        <p>
                          <strong>Starts:</strong>{" "}
                          {formatDate(item.assessmentSettings.startAt)}
                        </p>
                      )}

                      {item.assessmentSettings?.endAt && (
                        <p>
                          <strong>Ends:</strong>{" "}
                          {formatDate(item.assessmentSettings.endAt)}
                        </p>
                      )}

                      {item.questions?.map((question, index) => {
                        const current =
                          answers[item._id]?.[question._id] || {};

                        return (
                          <div
                            className="assignment-question-card"
                            key={question._id}
                          >
                            <h4>
                              Question {index + 1}
                              <span>
                                {question.marks} marks
                              </span>
                            </h4>

                            <p>{question.questionText}</p>

                            {question.questionType === "MCQ" && (
                              <div className="assignment-options">
                                {question.options?.map(
                                  (option, optionIndex) => (
                                    <label key={optionIndex}>
                                      <input
                                        type="radio"
                                        name={`${item._id}-${question._id}`}
                                        value={optionIndex}
                                        checked={
                                          current.selectedOptionIndex ===
                                          optionIndex
                                        }
                                        disabled={submitted}
                                        onChange={(e) =>
                                          handleOptionChange(
                                            item._id,
                                            question._id,
                                            e.target.value
                                          )
                                        }
                                      />
                                      {option.optionText}
                                    </label>
                                  )
                                )}
                              </div>
                            )}

                            {question.questionType === "True/False" && (
                              <div className="assignment-options">
                                <label>
                                  <input
                                    type="radio"
                                    name={`${item._id}-${question._id}`}
                                    value="true"
                                    checked={current.booleanAnswer === true}
                                    disabled={submitted}
                                    onChange={(e) =>
                                      handleBooleanChange(
                                        item._id,
                                        question._id,
                                        e.target.value
                                      )
                                    }
                                  />
                                  True
                                </label>

                                <label>
                                  <input
                                    type="radio"
                                    name={`${item._id}-${question._id}`}
                                    value="false"
                                    checked={current.booleanAnswer === false}
                                    disabled={submitted}
                                    onChange={(e) =>
                                      handleBooleanChange(
                                        item._id,
                                        question._id,
                                        e.target.value
                                      )
                                    }
                                  />
                                  False
                                </label>
                              </div>
                            )}

                            {["Short Answer", "Long Answer"].includes(
                              question.questionType
                            ) && (
                              <textarea
                                rows={
                                  question.questionType === "Long Answer"
                                    ? 5
                                    : 3
                                }
                                value={
                                  writtenAnswers[item._id]?.[
                                    question._id
                                  ] || ""
                                }
                                disabled={submitted}
                                onChange={(e) =>
                                  handleWrittenAnswerChange(
                                    item._id,
                                    question._id,
                                    e.target.value
                                  )
                                }
                                placeholder="Enter your answer"
                              />
                            )}
                          </div>
                        );
                      })}

                      {!submitted && (
                        <button
                          type="submit"
                          className="assignment-primary-btn"
                          disabled={submitting === item._id}
                        >
                          {submitting === item._id
                            ? "Submitting..."
                            : "Submit Test"}
                        </button>
                      )}
                    </form>
                  ) : (
                    <form
                      className="student-assignment-submit-form"
                      onSubmit={(e) =>
                        handleSubmitHomework(e, item)
                      }
                    >
                      <h4>
                        {submitted
                          ? "Update Your Submission"
                          : "Submit Your Work"}
                      </h4>

                      <div className="assignment-field">
                        <label>Your Answer</label>
                        <textarea
                          rows="4"
                          value={
                            writtenAnswers[item._id]?.general || ""
                          }
                          onChange={(e) =>
                            setWrittenAnswers((previous) => ({
                              ...previous,
                              [item._id]: {
                                ...(previous[item._id] || {}),
                                general: e.target.value,
                              },
                            }))
                          }
                          placeholder="Write your answer here"
                        />
                      </div>

                      <div className="assignment-field">
                        <label>Attach Your Work (Optional)</label>
                        <input
                          type="file"
                          onChange={(e) =>
                            handleFileChange(
                              item._id,
                              e.target.files?.[0] || null
                            )
                          }
                        />
                      </div>

                      <button
                        type="submit"
                        className="assignment-primary-btn"
                        disabled={submitting === item._id}
                      >
                        {submitting === item._id
                          ? "Submitting..."
                          : submitted
                          ? "Update Submission"
                          : "Submit Assignment"}
                      </button>
                    </form>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}

export default MyAssignments;
