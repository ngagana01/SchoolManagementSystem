
import React, { useEffect, useMemo, useState } from "react";
import Layout from "./components/Layout";
import PageTitle from "./components/PageTitle";
import api from "./utils/api";
import "./EnterStudentMarks.css";
import {
  showSuccess,
  showError,
  showWarning,
} from "./utils/toast";

function EnterStudentMarks() {
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [existingMarks, setExistingMarks] = useState([]);
  const [exams, setExams] = useState([]);
  

  const [className, setClassName] = useState("");
  const [section, setSection] = useState("");
  const [subjectName, setSubjectName] = useState("");
  const [examName, setExamName] = useState("");

  const [marksInput, setMarksInput] = useState({});
  const [remarksInput, setRemarksInput] = useState({});

  const [loadingSubjects, setLoadingSubjects] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [savingStudent, setSavingStudent] = useState("");
  const [publishingId, setPublishingId] = useState("");

  

  // =====================================
  // LOAD TEACHER'S ASSIGNED SUBJECTS
  // =====================================

  useEffect(() => {
    fetchSubjects();
    fetchExams()
  }, []);

  const fetchSubjects = async () => {
    try {
      setLoadingSubjects(true);
      

      const response = await api.get("/subjects");

      const data = response.data.data || [];

      setSubjects(data);
   } catch (err) {
  console.error("Error loading assigned subjects:", err);

  showError(
    err.response?.data?.message ||
    "Unable to load assigned subjects"
  );
} finally {
      setLoadingSubjects(false);
    }
  };
  // =====================================
// LOAD ADMIN-CREATED EXAMINATIONS
// =====================================

const fetchExams = async () => {
  try {
    const response = await api.get("/exams");

    setExams(response.data.data || []);
  } catch (err) {
    console.error("Error loading examinations:", err);

    showError(
      err.response?.data?.message ||
      "Unable to load examinations"
    );
  }
};

  // =====================================
  // GET AVAILABLE CLASSES
  // =====================================

  const availableClasses = useMemo(() => {
    return [
      ...new Set(
        subjects
          .map((item) => item.className)
          .filter(Boolean)
      ),
    ];
  }, [subjects]);
  // =====================================
// GET EXAMS FOR SELECTED CLASS & SECTION
// =====================================

const availableExams = useMemo(() => {
  return exams.filter(
    (exam) =>
      exam.className === className &&
      exam.section === section
  );
}, [exams, className, section]);

  // =====================================
  // GET SECTIONS FOR SELECTED CLASS
  // =====================================

  const availableSections = useMemo(() => {
    return [
      ...new Set(
        subjects
          .filter((item) => item.className === className)
          .map((item) => item.section)
          .filter(Boolean)
      ),
    ];
  }, [subjects, className]);

  // =====================================
  // GET SUBJECTS FOR SELECTED CLASS
  // =====================================

  const availableSubjects = useMemo(() => {
    const selectedAssignment = subjects.find(
      (item) =>
        item.className === className &&
        item.section === section
    );

    return selectedAssignment?.subjects || [];
  }, [subjects, className, section]);

  // =====================================
  // GET MAXIMUM MARKS
  // =====================================

  const selectedSubject = availableSubjects.find(
    (item) => item.subjectName === subjectName
  );

  const maxMarks = selectedSubject?.marks || 0;

  // =====================================
  // RESET STUDENT DATA
  // =====================================

  const resetStudentData = () => {
    setStudents([]);
    setExistingMarks([]);
    setMarksInput({});
    setRemarksInput({});
  };

  // =====================================
  // LOAD STUDENTS AND EXISTING MARKS
  // =====================================

  const loadStudents = async () => {
    try {
      setLoadingStudents(true);
    

      resetStudentData();

      const studentResponse = await api.get(
        "/student-marks/students",
        {
          params: {
            className,
            section,
            subjectName,
          },
        }
      );

      const studentData = studentResponse.data.data || [];

      setStudents(studentData);

      const marksResponse = await api.get(
        "/student-marks/teacher",
        {
          params: {
            className,
            section,
            subjectName,
            ...(examName.trim()
              ? { examName: examName.trim() }
              : {}),
          },
        }
      );

      const marksData = marksResponse.data.data || [];

      setExistingMarks(marksData);

      const newMarks = {};
      const newRemarks = {};

      marksData.forEach((item) => {
        if (item.student?._id) {
          newMarks[item.student._id] = item.obtainedMarks;
          newRemarks[item.student._id] = item.remarks || "";
        }
      });

      setMarksInput(newMarks);
      setRemarksInput(newRemarks);
    } catch (err) {
      console.error("Error loading students and marks:", err);

      showError(
        err.response?.data?.message ||
        "Unable to load students and marks"
      );
    } finally {
      setLoadingStudents(false);
    }
  };

  // =====================================
  // HANDLE CLASS CHANGE
  // =====================================

  const handleClassChange = (value) => {
    setClassName(value);
    setSection("");
    setSubjectName("");
    resetStudentData();
   
    setExamName("");
  };

  // =====================================
  // HANDLE SECTION CHANGE
  // =====================================

  const handleSectionChange = (value) => {
    setSection(value);
    setSubjectName("");
    resetStudentData();
   
    setExamName("");
  };

  // =====================================
  // HANDLE MARKS INPUT
  // =====================================

  const handleMarksChange = (studentId, value) => {
    setMarksInput((previous) => ({
      ...previous,
      [studentId]: value,
    }));
  };

  // =====================================
  // HANDLE REMARKS INPUT
  // =====================================

  const handleRemarksChange = (studentId, value) => {
    setRemarksInput((previous) => ({
      ...previous,
      [studentId]: value,
    }));
  };

  // =====================================
  // SAVE STUDENT MARKS
  // =====================================

  const handleSaveMarks = async (studentId) => {
    try {
      setSavingStudent(studentId);
      

      const obtainedMarks = marksInput[studentId];

      if (
        obtainedMarks === undefined ||
        obtainedMarks === ""
      ) {
        showWarning("Please enter marks for the student");
        return;
      }

      const numericMarks = Number(obtainedMarks);

      if (
        !Number.isFinite(numericMarks) ||
        numericMarks < 0 ||
        numericMarks > maxMarks
      ) {
        showWarning(
          `Marks must be between 0 and ${maxMarks}`
        );
        return;
      }

      if (!examName.trim()) {
        showWarning("Please enter the examination name");
        return;
      }

      await api.post("/student-marks", {
        studentId,
        subjectName,
        examName: examName.trim(),
        obtainedMarks: numericMarks,
        remarks: remarksInput[studentId] || "",
      });

      showSuccess("Marks saved successfully. Publish them when ready.");

      await loadStudents();
    } catch (err) {
      console.error("Error saving student marks:", err);
      showError(
        err.response?.data?.message ||
        "Unable to save student marks"
      );
    } finally {
      setSavingStudent("");
    }
  };

  // =====================================
  // PUBLISH STUDENT MARKS
  // =====================================

  const handlePublish = async (marksId) => {
    try {
      setPublishingId(marksId);
      

      await api.put(
        `/student-marks/publish/${marksId}`
      );

      showSuccess("Student marks published successfully.");

      await loadStudents();
    } catch (err) {
      console.error("Error publishing student marks:", err);
      showError(
        err.response?.data?.message ||
        "Unable to publish marks"
      );
    } finally {
      setPublishingId("");
    }
  };

  // =====================================
  // GET EXISTING MARKS FOR A STUDENT
  // =====================================

  const getStudentMarks = (studentId) => {
    return existingMarks.find(
      (item) => item.student?._id === studentId
    );
  };

  return (
    <Layout>
      <div className="enter-marks-page">
        <PageTitle title="Enter Student Marks" />

        <div className="marks-page-description">
          Enter examination marks for students in your
          assigned classes and subjects.
        </div>

       

        {/* SELECTION SECTION */}

        <div className="marks-filter-card">
          <h3>Examination Details</h3>

          {loadingSubjects ? (
            <p>Loading your assigned subjects...</p>
          ) : (
            <div className="marks-filter-grid">

              <div className="marks-form-group">
                <label>Class</label>

                <select
                  value={className}
                  onChange={(e) =>
                    handleClassChange(e.target.value)
                  }
                >
                  <option value="">Select Class</option>

                  {availableClasses.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="marks-form-group">
                <label>Section</label>

                <select
                  value={section}
                  onChange={(e) =>
                    handleSectionChange(e.target.value)
                  }
                  disabled={!className}
                >
                  <option value="">Select Section</option>

                  {availableSections.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="marks-form-group">
                <label>Subject</label>

                <select
                  value={subjectName}
                  onChange={(e) => {
                    setSubjectName(e.target.value);
                    resetStudentData();
                
                  }}
                  disabled={!section}
                >
                  <option value="">Select Subject</option>

                  {availableSubjects.map((item, index) => (
                    <option
                      key={`${item.subjectName}-${index}`}
                      value={item.subjectName}
                    >
                      {item.subjectName}
                    </option>
                  ))}
                </select>
              </div>

              {/* <div className="marks-form-group">
                <label>Examination Name</label>

                <input
                  type="text"
                  placeholder="Example: Unit Test 1"
                  value={examName}
                  onChange={(e) => {
                    setExamName(e.target.value);
                    resetStudentData();
                  }}
                />
              </div> */}

              <div className="marks-form-group">
  <label>Examination Name</label>

  <select
    value={examName}
    onChange={(e) => {
      setExamName(e.target.value);
      resetStudentData();
      
    }}
    disabled={!className || !section}
  >
    <option value="">Select Examination</option>

    {availableExams.map((exam) => (
      <option
        key={exam._id}
        value={exam.examName}
      >
        {exam.examName} ({exam.examType} - {exam.academicYear})
      </option>
    ))}
  </select>

  {className && section && availableExams.length === 0 && (
    <small className="text-danger">
      No examinations found for this class and section.
    </small>
  )}
</div>

              <div className="marks-form-group">
                <label>Maximum Marks</label>

                <input
                  type="text"
                  value={maxMarks || ""}
                  placeholder="Automatically filled"
                  readOnly
                />
              </div>

            </div>
          )}

          <button
            type="button"
            className="marks-load-btn"
            onClick={loadStudents}
            disabled={
              loadingSubjects ||
              loadingStudents ||
              !className ||
              !section ||
              !subjectName ||
              !examName.trim()
            }
          >
            {loadingStudents
              ? "Loading Students..."
              : "Load Students"}
          </button>
        </div>

        {/* STUDENT MARKS TABLE */}

        <div className="marks-table-card">
          <div className="marks-table-heading">
            <h3>Student Marks List</h3>

            <span>
              Total Students: {students.length}
            </span>
          </div>

          {loadingStudents ? (
            <div className="marks-empty">
              Loading students...
            </div>
          ) : students.length === 0 ? (
            <div className="marks-empty">
              Select class, section, subject and examination,
              then click Load Students.
            </div>
          ) : (
            <div className="marks-table-wrapper">
              <table className="marks-table">
                <thead>
                  <tr>
                    <th>Sl. No.</th>
                    <th>Student ID</th>
                    <th>Student Name</th>
                    <th>Roll Number</th>
                    <th>Marks</th>
                    <th>Remarks</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {students.map((student, index) => {
                    const fullName = [
                      student.firstName,
                      student.middleName,
                      student.lastName,
                    ]
                      .filter(Boolean)
                      .join(" ");

                    const savedRecord = getStudentMarks(
                      student._id
                    );

                    return (
                      <tr key={student._id}>
                        <td>{index + 1}</td>

                        <td>{student.studentId}</td>

                        <td>{fullName}</td>

                        <td>
                          {student.rollNumber || "-"}
                        </td>

                        <td>
                          <input
                            type="number"
                            min="0"
                            max={maxMarks}
                            step="0.01"
                            className="marks-number-input"
                            value={
                              marksInput[student._id] ?? ""
                            }
                            onChange={(e) =>
                              handleMarksChange(
                                student._id,
                                e.target.value
                              )
                            }
                          />
                        </td>

                        <td>
                          <input
                            type="text"
                            className="marks-remarks-input"
                            placeholder="Optional"
                            value={
                              remarksInput[student._id] || ""
                            }
                            onChange={(e) =>
                              handleRemarksChange(
                                student._id,
                                e.target.value
                              )
                            }
                          />
                        </td>

                        <td>
                          {savedRecord ? (
                            savedRecord.isPublished ? (
                              <span className="marks-status published">
                                Published
                              </span>
                            ) : (
                              <span className="marks-status pending">
                                Not Published
                              </span>
                            )
                          ) : (
                            <span className="marks-status empty-status">
                              Not Saved
                            </span>
                          )}
                        </td>

                        <td>
                          <div className="marks-action-buttons">
                            <button
                              type="button"
                              className="marks-save-btn"
                              onClick={() =>
                                handleSaveMarks(student._id)
                              }
                              disabled={
                                savingStudent === student._id
                              }
                            >
                              {savingStudent === student._id
                                ? "Saving..."
                                : "Save"}
                            </button>

                            {savedRecord &&
                              !savedRecord.isPublished && (
                                <button
                                  type="button"
                                  className="marks-publish-btn"
                                  onClick={() =>
                                    handlePublish(savedRecord._id)
                                  }
                                  disabled={
                                    publishingId === savedRecord._id
                                  }
                                >
                                  {publishingId === savedRecord._id
                                    ? "Publishing..."
                                    : "Publish"}
                                </button>
                              )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

export default EnterStudentMarks;
