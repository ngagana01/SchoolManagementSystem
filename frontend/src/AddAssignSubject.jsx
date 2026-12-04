


import React, { useEffect, useState } from "react";
import Layout from "./components/Layout";
import "./AddAssignSubject.css";
import PageTitle from "./components/PageTitle";
import api from "./utils/api";
import { showSuccess, showError } from "./utils/toast";

function AddAssignSubject() {
  const [teachers, setTeachers] = useState([]);
  const [loadingTeachers, setLoadingTeachers] = useState(true);

  const [formData, setFormData] = useState({
    className: "",
    section: "",
    subjects: [
      {
        subjectName: "",
        subjectTeacher: "",
        teacherUser: "",
        marks: "",
      },
    ],
  });

  // Fetch teachers who have login accounts
  useEffect(() => {
    fetchTeachers();
  }, []);

  const fetchTeachers = async () => {
    try {
      const res = await api.get("/teachers");
      setTeachers(res.data.data || []);
    } catch (error) {
      console.error(
        "Fetch Teachers Error:",
        error.response?.data || error
      );
      showError("Unable to load teachers.");
    } finally {
      setLoadingTeachers(false);
    }
  };

  const handleMainChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubjectChange = (index, e) => {
    const { name, value } = e.target;

    setFormData((prev) => {
      const updatedSubjects = [...prev.subjects];

      updatedSubjects[index] = {
        ...updatedSubjects[index],
        [name]: value,
      };

      return {
        ...prev,
        subjects: updatedSubjects,
      };
    });
  };

  // Select teacher account and save teacher name too
  const handleTeacherChange = (index, e) => {
    const userId = e.target.value;

    const selectedTeacher = teachers.find(
      (teacher) => teacher.userId === userId
    );

    setFormData((prev) => {
      const updatedSubjects = [...prev.subjects];

      updatedSubjects[index] = {
        ...updatedSubjects[index],
        teacherUser: userId,
        subjectTeacher: selectedTeacher
          ? selectedTeacher.name
          : "",
      };

      return {
        ...prev,
        subjects: updatedSubjects,
      };
    });
  };

  const handleAddMore = () => {
    setFormData((prev) => ({
      ...prev,
      subjects: [
        ...prev.subjects,
        {
          subjectName: "",
          subjectTeacher: "",
          teacherUser: "",
          marks: "",
        },
      ],
    }));
  };

  const handleRemove = (index) => {
    setFormData((prev) => ({
      ...prev,
      subjects: prev.subjects.filter(
        (_, i) => i !== index
      ),
    }));
  };

  const handleReset = () => {
    setFormData({
      className: "",
      section: "",
      subjects: [
        {
          subjectName: "",
          subjectTeacher: "",
          teacherUser: "",
          marks: "",
        },
      ],
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await api.post("/subjects", formData);

      showSuccess("Subject Added Successfully");
      handleReset();
    } catch (error) {
      console.error(
        "Add Subject Error:",
        error.response?.data || error
      );

      showError(
        error.response?.data?.message ||
        "Error Adding Subject"
      );
    }
  };

  return (
    <Layout>
      <div className="assign-page">

        <PageTitle
          section="subject"
          title="Add & Assign Subjects"
        />

        <div className="subject-card">

          <h2>Add & Assign Subject</h2>

          <form onSubmit={handleSubmit}>

            <div className="form-group">
              <label>Class *</label>

              <select
                name="className"
                value={formData.className}
                onChange={handleMainChange}
                required
              >
                <option value="">Select Class</option>
                <option value="1">Class 1</option>
                <option value="2">Class 2</option>
                <option value="3">Class 3</option>
                <option value="4">Class 4</option>
                <option value="5">Class 5</option>
              </select>
            </div>

            <div className="form-group">
              <label>
                Section <span>*</span>
              </label>

              <select
                name="section"
                value={formData.section}
                onChange={handleMainChange}
                required
              >
                <option value="">Select Section</option>
                <option value="A">A</option>
                <option value="B">B</option>
                <option value="C">C</option>
                <option value="D">D</option>
              </select>
            </div>

            {formData.subjects.map((item, index) => (
              <div key={index} className="subject-block">

                <div className="two-column">

                  <div className="form-group">
                    <label>Subject *</label>

                    <input
                      type="text"
                      name="subjectName"
                      value={item.subjectName}
                      onChange={(e) =>
                        handleSubjectChange(index, e)
                      }
                      placeholder="Enter subject"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Subject Teacher *</label>

                    <select
                      value={item.teacherUser}
                      onChange={(e) =>
                        handleTeacherChange(index, e)
                      }
                      required
                    >
                      <option value="">
                        {loadingTeachers
                          ? "Loading teachers..."
                          : "Select Teacher"}
                      </option>

                      {teachers.map((teacher) => (
                        <option
                          key={teacher.userId}
                          value={teacher.userId}
                        >
                          {teacher.name} ({teacher.email})
                        </option>
                      ))}
                    </select>

                    {!loadingTeachers &&
                      teachers.length === 0 && (
                        <small>
                          No teachers with login accounts found.
                        </small>
                      )}
                  </div>

                </div>

                <div className="bottom-row">

                  <div className="form-group marks-box">
                    <label>Marks *</label>

                    <select
                      name="marks"
                      value={item.marks}
                      onChange={(e) =>
                        handleSubjectChange(index, e)
                      }
                      required
                    >
                      <option value="">Select</option>
                      <option value="50">50</option>
                      <option value="100">100</option>
                    </select>
                  </div>

                  <div className="action-buttons">

                    <button
                      type="button"
                      className="btn-add-more"
                      onClick={handleAddMore}
                    >
                      + Add More
                    </button>

                    {index > 0 && (
                      <button
                        type="button"
                        className="btn-remove"
                        onClick={() => handleRemove(index)}
                      >
                        Remove
                      </button>
                    )}

                  </div>

                </div>

              </div>
            ))}

            <div className="form-buttons">

              <button
                type="button"
                className="reset-btn"
                onClick={handleReset}
              >
                Reset
              </button>

              <button
                type="submit"
                className="submit-btn"
                disabled={
                  loadingTeachers || teachers.length === 0
                }
              >
                Add
              </button>

            </div>

          </form>

        </div>

      </div>
    </Layout>
  );
}

export default AddAssignSubject;
