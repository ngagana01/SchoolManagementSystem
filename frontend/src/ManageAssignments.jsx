
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Layout from "./components/Layout";
import PageTitle from "./components/PageTitle";
import api from "./utils/api";
import "./Assignments.css";
import {
  showSuccess,
  showError,
  showWarning,
} from "./utils/toast";

const ASSIGNMENT_TYPES = [
  "Homework",
  "Quiz",
  "Class Test",
  "Project",
  "Assignment",
  "Other",
];

const QUESTION_TYPES = [
  "MCQ",
  "True/False",
  "Short Answer",
  "Long Answer",
];

const isOnlineTest = (type) =>
  ["Quiz", "Class Test"].includes(type);

const createQuestion = () => ({
  questionText: "",
  questionType: "MCQ",
  options: ["", ""],
  correctOptionIndex: 0,
  correctBooleanAnswer: true,
  expectedAnswer: "",
  marks: 1,
});

function ManageAssignments() {
  const [subjectGroups, setSubjectGroups] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [questions, setQuestions] = useState([]);

  const [form, setForm] = useState({
    title: "",
    assignmentType: "Homework",
    instructions: "",
    className: "",
    section: "",
    subjectName: "",
    academicYear: "2026-27",
    dueDate: "",
    startAt: "",
    durationMinutes: 30,
    totalMarks: "",
  });

  const [attachment, setAttachment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  

  const onlineTest = isOnlineTest(form.assignmentType);

  const fetchData = async () => {
    try {
      setLoading(true);

      const [subjectResponse, assignmentResponse] =
        await Promise.all([
          api.get("/subjects"),
          api.get("/assignments/teacher"),
        ]);

      setSubjectGroups(subjectResponse.data?.data || []);
      setAssignments(assignmentResponse.data?.data || []);
    } catch (err) {
      console.error("Loading assignments error:", err);
      showError(
        err.response?.data?.message ||
          "Unable to load assignment information."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const classes = useMemo(() => {
    return [
      ...new Set(
        subjectGroups
          .map((item) => String(item.className || "").trim())
          .filter(Boolean)
      ),
    ].sort((a, b) =>
      a.localeCompare(b, undefined, { numeric: true })
    );
  }, [subjectGroups]);

  const sections = useMemo(() => {
    return [
      ...new Set(
        subjectGroups
          .filter(
            (item) =>
              String(item.className).trim() === form.className
          )
          .map((item) => String(item.section || "").trim())
          .filter(Boolean)
      ),
    ].sort();
  }, [subjectGroups, form.className]);

  const selectedGroup = subjectGroups.find(
    (item) =>
      String(item.className).trim() === form.className &&
      String(item.section || "").trim() === form.section
  );

  const subjects = selectedGroup?.subjects || [];

  const questionTotal = questions.reduce(
    (total, question) => total + Number(question.marks || 0),
    0
  );

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleAssignmentTypeChange = (e) => {
    const value = e.target.value;

    setForm((previous) => ({
      ...previous,
      assignmentType: value,
    }));

    setQuestions([]);
    showWarning("Assignment type changed. Questions reset.");
  };

  const handleClassChange = (value) => {
    setForm((previous) => ({
      ...previous,
      className: value,
      section: "",
      subjectName: "",
    }));
  };

  const handleSectionChange = (value) => {
    setForm((previous) => ({
      ...previous,
      section: value,
      subjectName: "",
    }));
  };

  // Add a new question
  const addQuestion = () => {
    setQuestions((previous) => [
      ...previous,
      createQuestion(),
    ]);
  };

  // Update question details
  const updateQuestion = (index, field, value) => {
    setQuestions((previous) =>
      previous.map((question, questionIndex) => {
        if (questionIndex !== index) return question;

        return {
          ...question,
          [field]: value,
        };
      })
    );
  };

  // Change question type and reset type-specific answers
  const changeQuestionType = (index, value) => {
    setQuestions((previous) =>
      previous.map((question, questionIndex) => {
        if (questionIndex !== index) return question;

        return {
          ...question,
          questionType: value,
          options: ["", ""],
          correctOptionIndex: 0,
          correctBooleanAnswer: true,
          expectedAnswer: "",
        };
      })
    );
  };

  // Update an MCQ option
  const updateOption = (questionIndex, optionIndex, value) => {
    setQuestions((previous) =>
      previous.map((question, index) => {
        if (index !== questionIndex) return question;

        const updatedOptions = [...question.options];
        updatedOptions[optionIndex] = value;

        return {
          ...question,
          options: updatedOptions,
        };
      })
    );
  };

  const addOption = (questionIndex) => {
    setQuestions((previous) =>
      previous.map((question, index) => {
        if (index !== questionIndex) return question;

        if (question.options.length >= 6) return question;

        return {
          ...question,
          options: [...question.options, ""],
        };
      })
    );
  };

  const removeOption = (questionIndex, optionIndex) => {
    setQuestions((previous) =>
      previous.map((question, index) => {
        if (index !== questionIndex) return question;

        if (question.options.length <= 2) return question;

        const updatedOptions = question.options.filter(
          (_, optionIndexValue) =>
            optionIndexValue !== optionIndex
        );

        let correctIndex = question.correctOptionIndex;

        if (optionIndex === correctIndex) {
          correctIndex = 0;
        } else if (optionIndex < correctIndex) {
          correctIndex -= 1;
        }

        return {
          ...question,
          options: updatedOptions,
          correctOptionIndex: correctIndex,
        };
      })
    );
  };

  const removeQuestion = (index) => {
    setQuestions((previous) =>
      previous.filter((_, questionIndex) => questionIndex !== index)
    );
  };

  const validateQuestions = () => {
    if (questions.length === 0) {
      return "Please add at least one question for the online test.";
    }

    for (let index = 0; index < questions.length; index++) {
      const question = questions[index];

      if (!question.questionText.trim()) {
        return `Please enter the text for Question ${index + 1}.`;
      }

      if (
        !Number.isFinite(Number(question.marks)) ||
        Number(question.marks) <= 0
      ) {
        return `Please enter valid marks for Question ${index + 1}.`;
      }

      if (question.questionType === "MCQ") {
        if (
          question.options.length < 2 ||
          question.options.some((option) => !option.trim())
        ) {
          return `Please fill all options for Question ${index + 1}.`;
        }

        if (
          question.correctOptionIndex < 0 ||
          question.correctOptionIndex >= question.options.length
        ) {
          return `Please select the correct option for Question ${index + 1}.`;
        }
      }

      if (
        question.questionType === "Short Answer" ||
        question.questionType === "Long Answer"
      ) {
        // The expected answer is optional.
        // The teacher can manually evaluate written answers later.
      }
    }

    return "";
  };

  const handleCreate = async (e) => {
    e.preventDefault();

    // showError("");
    // showSuccess("");

    if (
      !form.title.trim() ||
      !form.instructions.trim() ||
      !form.className ||
      !form.section ||
      !form.subjectName ||
      !form.dueDate
    ) {
      showWarning("Please fill in all required fields.");
      return;
    }

    if (
      form.totalMarks !== "" &&
      (!Number.isFinite(Number(form.totalMarks)) ||
        Number(form.totalMarks) < 0)
    ) {
      showError("Please enter valid maximum marks.");
      return;
    }

    if (onlineTest) {
      const questionError = validateQuestions();

      if (questionError) {
        showError(questionError);
        return;
      }

      if (!form.startAt) {
        showWarning("Please select the test start date and time.");
        return;
      }

      if (
        new Date(form.dueDate).getTime() <=
        new Date(form.startAt).getTime()
      ) {
        showWarning("Test end date and time must be after the start time.");
        return;
      }

      if (
        !Number.isFinite(Number(form.durationMinutes)) ||
        Number(form.durationMinutes) <= 0
      ) {
        showWarning("Please enter a valid test duration.");
        return;
      }
    }

    try {
      setSaving(true);

      const formData = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        if (
          key === "startAt" ||
          key === "durationMinutes" ||
          key === "totalMarks"
        ) {
          return;
        }

        formData.append(key, value);
      });

      if (onlineTest) {
        formData.append("startAt", form.startAt);
        formData.append(
          "durationMinutes",
          String(form.durationMinutes)
        );

        // The total marks are calculated from all questions.
        formData.set("totalMarks", String(questionTotal));

        // Backend must parse this JSON and save it in Assignment.questions.
        const formattedQuestions = questions.map((question) => ({
  questionText: question.questionText,
  questionType: question.questionType,

  options:
    question.questionType === "MCQ"
      ? question.options.map((option) => ({
          optionText: option.trim(),
        }))
      : [],

  correctOptionIndex:
    question.questionType === "MCQ"
      ? Number(question.correctOptionIndex)
      : null,

  correctBooleanAnswer:
    question.questionType === "True/False"
      ? question.correctBooleanAnswer
      : null,

  expectedAnswer: question.expectedAnswer || "",
  marks: Number(question.marks),
}));

formData.append(
  "questions",
  JSON.stringify(formattedQuestions)
);
      } else if (form.totalMarks !== "") {
        formData.append("totalMarks", form.totalMarks);
      }

      if (attachment) {
        formData.append("attachment", attachment);
      }

      const response = await api.post(
        "/assignments",
        formData
      );

      showSuccess(
        response.data?.message ||
          "Assignment created successfully. Publish it when ready."
      );

      setForm((previous) => ({
        ...previous,
        title: "",
        instructions: "",
        dueDate: "",
        startAt: "",
        durationMinutes: 30,
        totalMarks: "",
      }));

      setQuestions([]);
      setAttachment(null);

      const fileInput = document.getElementById(
        "assignment-attachment"
      );

      if (fileInput) fileInput.value = "";

      await fetchData();
    } catch (err) {
      console.error("Create assignment error:", err);

      showError(
        err.response?.data?.message ||
          "Unable to create assignment."
      );
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async (id) => {
    const confirmed = window.confirm(
      "Publish this assignment? Students in the selected class and section will be able to see it."
    );

    if (!confirmed) return;

    try {
      // showWarning("Publishing assignment...");
      const response = await api.put(
        `/assignments/publish/${id}`
      );

      showSuccess(
        response.data?.message ||
          "Assignment published successfully."
      );

      await fetchData();
    } catch (err) {
      showError(
        err.response?.data?.message ||
          "Unable to publish assignment."
      );
    }
  };

  return (
    <Layout>
      <div className="assignments-page">
        <PageTitle title="Manage Assignments" />

        <div className="assignment-card">
          <h3>Create New Assignment</h3>

          <form onSubmit={handleCreate}>
            <div className="assignment-form-grid">
              <div className="assignment-field">
                <label>Assignment Title *</label>
                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Enter assignment title"
                  required
                />
              </div>

              <div className="assignment-field">
                <label>Assignment Type *</label>
                <select
                  name="assignmentType"
                  value={form.assignmentType}
                  onChange={handleAssignmentTypeChange}
                  required
                >
                  {ASSIGNMENT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div className="assignment-field">
                <label>Class *</label>
                <select
                  value={form.className}
                  onChange={(e) =>
                    handleClassChange(e.target.value)
                  }
                  required
                >
                  <option value="">Select Class</option>
                  {classes.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="assignment-field">
                <label>Section *</label>
                <select
                  value={form.section}
                  onChange={(e) =>
                    handleSectionChange(e.target.value)
                  }
                  disabled={!form.className}
                  required
                >
                  <option value="">Select Section</option>
                  {sections.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="assignment-field">
                <label>Subject *</label>
                <select
                  name="subjectName"
                  value={form.subjectName}
                  onChange={handleChange}
                  disabled={!form.section}
                  required
                >
                  <option value="">Select Subject</option>
                  {subjects.map((item) => (
                    <option
                      key={item.subjectName}
                      value={item.subjectName}
                    >
                      {item.subjectName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="assignment-field">
                <label>Academic Year</label>
                <input
                  type="text"
                  name="academicYear"
                  value={form.academicYear}
                  onChange={handleChange}
                  placeholder="Example: 2026-27"
                />
              </div>

              {onlineTest && (
                <>
                  <div className="assignment-field">
                    <label>Test Start Date and Time *</label>
                    <input
                      type="datetime-local"
                      name="startAt"
                      value={form.startAt}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="assignment-field">
                    <label>Test Duration (Minutes) *</label>
                    <input
                      type="number"
                      name="durationMinutes"
                      value={form.durationMinutes}
                      onChange={handleChange}
                      min="1"
                      required
                    />
                  </div>
                </>
              )}

              <div className="assignment-field">
                <label>
                  {onlineTest
                    ? "Test End Date and Time *"
                    : "Due Date and Time *"}
                </label>
                <input
                  type="datetime-local"
                  name="dueDate"
                  value={form.dueDate}
                  onChange={handleChange}
                  required
                />
              </div>

              {!onlineTest && (
                <div className="assignment-field">
                  <label>Maximum Marks (Optional)</label>
                  <input
                    type="number"
                    name="totalMarks"
                    value={form.totalMarks}
                    onChange={handleChange}
                    min="0"
                    placeholder="Enter maximum marks"
                  />
                </div>
              )}

              {onlineTest && (
                <div className="assignment-field">
                  <label>Total Test Marks</label>
                  <input
                    type="number"
                    value={questionTotal}
                    readOnly
                  />
                  <small>
                    Automatically calculated from question marks.
                  </small>
                </div>
              )}

              <div className="assignment-field assignment-full-width">
                <label>Instructions *</label>
                <textarea
                  name="instructions"
                  value={form.instructions}
                  onChange={handleChange}
                  placeholder="Enter assignment or test instructions"
                  rows="4"
                  required
                />
              </div>

              <div className="assignment-field assignment-full-width">
                <label>Attachment (Optional)</label>
                <input
                  id="assignment-attachment"
                  type="file"
                  onChange={(e) =>
                    setAttachment(e.target.files?.[0] || null)
                  }
                />
                <small>
                  You can attach a PDF, document or image.
                </small>
              </div>
            </div>

            {/* ONLINE TEST QUESTION BUILDER */}
            {onlineTest && (
              <div className="online-test-builder">
                <div className="online-test-heading">
                  <div>
                    <h3>Test Questions</h3>
                    <p>
                      Add questions and choose the correct answers.
                      Written answers can be evaluated by the teacher.
                    </p>
                  </div>

                  <span className="online-test-total">
                    Total: {questionTotal} Marks
                  </span>
                </div>

                {questions.length === 0 && (
                  <div className="assignment-empty">
                    No questions added yet. Click Add Question to begin.
                  </div>
                )}

                {questions.map((question, index) => (
                  <div className="online-question-card" key={index}>
                    <div className="online-question-top">
                      <h4>Question {index + 1}</h4>

                      <button
                        type="button"
                        className="online-remove-question"
                        onClick={() => removeQuestion(index)}
                      >
                        Remove
                      </button>
                    </div>

                    <div className="assignment-form-grid">
                      <div className="assignment-field assignment-full-width">
                        <label>Question *</label>
                        <textarea
                          value={question.questionText}
                          onChange={(e) =>
                            updateQuestion(
                              index,
                              "questionText",
                              e.target.value
                            )
                          }
                          placeholder="Enter your question"
                          rows="3"
                        />
                      </div>

                      <div className="assignment-field">
                        <label>Question Type *</label>
                        <select
                          value={question.questionType}
                          onChange={(e) =>
                            changeQuestionType(index, e.target.value)
                          }
                        >
                          {QUESTION_TYPES.map((type) => (
                            <option key={type} value={type}>
                              {type}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="assignment-field">
                        <label>Marks *</label>
                        <input
                          type="number"
                          min="1"
                          value={question.marks}
                          onChange={(e) =>
                            updateQuestion(
                              index,
                              "marks",
                              e.target.value
                            )
                          }
                        />
                      </div>
                    </div>

                    {question.questionType === "MCQ" && (
                      <div className="online-answer-section">
                        <label>Options *</label>

                        {question.options.map((option, optionIndex) => (
                          <div
                            className="online-option-row"
                            key={optionIndex}
                          >
                            <input
                              type="radio"
                              name={`correct-option-${index}`}
                              checked={
                                Number(question.correctOptionIndex) ===
                                optionIndex
                              }
                              onChange={() =>
                                updateQuestion(
                                  index,
                                  "correctOptionIndex",
                                  optionIndex
                                )
                              }
                              title="Select as correct answer"
                            />

                            <input
                              type="text"
                              value={option}
                              onChange={(e) =>
                                updateOption(
                                  index,
                                  optionIndex,
                                  e.target.value
                                )
                              }
                              placeholder={`Option ${optionIndex + 1}`}
                            />

                            <button
                              type="button"
                              className="online-remove-option"
                              onClick={() =>
                                removeOption(index, optionIndex)
                              }
                              disabled={question.options.length <= 2}
                            >
                              Remove
                            </button>
                          </div>
                        ))}

                        <button
                          type="button"
                          className="online-add-option"
                          onClick={() => addOption(index)}
                          disabled={question.options.length >= 6}
                        >
                          + Add Option
                        </button>

                        <small>
                          Select the radio button beside the correct option.
                        </small>
                      </div>
                    )}

                    {question.questionType === "True/False" && (
                      <div className="online-answer-section">
                        <label>Correct Answer *</label>

                        <select
                          value={String(
                            question.correctBooleanAnswer
                          )}
                          onChange={(e) =>
                            updateQuestion(
                              index,
                              "correctBooleanAnswer",
                              e.target.value === "true"
                            )
                          }
                        >
                          <option value="true">True</option>
                          <option value="false">False</option>
                        </select>
                      </div>
                    )}

                    {(question.questionType === "Short Answer" ||
                      question.questionType === "Long Answer") && (
                      <div className="online-answer-section">
                        <label>Expected Answer (Optional)</label>

                        <textarea
                          value={question.expectedAnswer}
onChange={(e) =>
  updateQuestion(index, "expectedAnswer", e.target.value)
}
                          placeholder="Enter the expected answer for teacher reference"
                          rows="3"
                        />

                        <small>
                          Students will type their own answers.
                          The teacher can evaluate them later.
                        </small>
                      </div>
                    )}
                  </div>
                ))}

                <button
                  type="button"
                  className="online-add-question"
                  onClick={addQuestion}
                >
                  + Add Question
                </button>
              </div>
            )}

           

            <button
              type="submit"
              className="assignment-primary-btn"
              disabled={saving}
            >
              {saving ? "Saving..." : "Create Assignment"}
            </button>
          </form>
        </div>

        {/* EXISTING ASSIGNMENT LIST */}
        <div className="assignment-card">
          <div className="assignment-list-heading">
            <h3>My Assignments</h3>

            <button
              type="button"
              className="assignment-refresh-btn"
              onClick={fetchData}
              disabled={loading}
            >
              <i className="bi bi-arrow-clockwise"></i> Refresh
            </button>
          </div>

          {loading ? (
            <p>Loading assignments...</p>
          ) : assignments.length === 0 ? (
            <div className="assignment-empty">
              You have not created any assignments yet.
            </div>
          ) : (
            <div className="assignment-table-wrapper">
              <table className="assignment-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Class / Section</th>
                    <th>Subject</th>
                    <th>Type</th>
                    <th>Due Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {assignments.map((item) => (
                    <tr key={item._id}>
                      <td>{item.title}</td>
                      <td>
                        {item.className} / {item.section}
                      </td>
                      <td>{item.subjectName}</td>
                      <td>{item.assignmentType}</td>
                      <td>
                        {new Date(item.dueDate).toLocaleString("en-IN")}
                      </td>
                      <td>
                        <span
                          className={
                            item.isPublished
                              ? "assignment-status published"
                              : "assignment-status draft"
                          }
                        >
                          {item.isPublished ? "Published" : "Draft"}
                        </span>
                      </td>
                      <td>
                        <div className="assignment-actions">
                          {!item.isPublished && (
                            <button
                              type="button"
                              className="assignment-publish-btn"
                              onClick={() => handlePublish(item._id)}
                            >
                              Publish
                            </button>
                          )}

                          <Link
                            className="assignment-view-btn"
                            to={`/assignment-submissions/${item._id}`}
                          >
                            Submissions
                          </Link>
                        </div>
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

export default ManageAssignments;
