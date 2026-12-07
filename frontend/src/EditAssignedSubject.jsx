
import React, { useEffect, useState, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Layout from "./components/Layout";
import "./EditAssignedSubject.css";
import PageTitle from "./components/PageTitle";
import api from "./utils/api";
import { showSuccess, showError, showWarning } from "./utils/toast";

const EditAssignedSubject = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    className: "",
    section: "",
    subjects: [],
  });

  // Fetch teachers and existing subject assignment
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);

      const [subjectRes, teacherRes] = await Promise.all([
        api.get(`/subjects/${id}`),
        api.get("/teachers"),
      ]);

      const data = subjectRes.data.data;

      setTeachers(teacherRes.data.data || []);

      setFormData({
        className: data.className || "",
        section: data.section || "",
        subjects: (data.subjects || []).map((item) => ({
          ...item,
          teacherUser: item.teacherUser
            ? String(item.teacherUser)
            : "",
          subjectTeacher: item.subjectTeacher || "",
        })),
      });
    } catch (error) {
      console.error(
        "Fetch Subject Error:",
        error.response?.data || error
      );

      showError(
        error.response?.data?.message ||
        "Unable to load subject details"
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Class and section changes
  const handleMainChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Subject changes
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

  // Teacher selection
  const handleTeacherChange = (index, e) => {
    const userId = e.target.value;

    const selectedTeacher = teachers.find(
      (teacher) => String(teacher.userId) === userId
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

  // Add another subject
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

  // Remove a subject
  const handleRemove = (index) => {
    setFormData((prev) => ({
      ...prev,
      subjects: prev.subjects.filter(
        (_, i) => i !== index
      ),
    }));
  };

  // Update subjects
  const handleSubmit = async (e) => {
    e.preventDefault();

    const hasIncompleteSubject = formData.subjects.some(
      (item) =>
        !item.subjectName.trim() ||
        !item.teacherUser ||
        !item.marks
    );

    if (hasIncompleteSubject) {
      showWarning(
        "Please complete the subject name, teacher and marks for every subject."
      );
      return;
    }

    try {
      await api.put(`/subjects/${id}`, formData);

      showSuccess("Subject Updated Successfully");
      navigate("/ViewClassSubjects");
    } catch (error) {
      console.error(
        "Update Subject Error:",
        error.response?.data || error
      );

      showError(
        error.response?.data?.message ||
        "Unable to update subject"
      );
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="edit-assigned-page">
          <PageTitle
            section="Subject"
            title="Edit Assigned Subject"
          />
          <p>Loading subject details...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="edit-assigned-page">
        <PageTitle
          section="Subject"
          title="Edit Assigned Subject"
        />

        <div className="edit-assigned-content">
          <div className="edit-assigned-card">
            <div className="edit-assigned-title">
              EDIT SUBJECT
            </div>

            <form onSubmit={handleSubmit}>
              {/* CLASS */}
              <div className="mb-3">
                <label className="custom-label">
                  Class <span>*</span>
                </label>

                <input
                  type="text"
                  name="className"
                  value={formData.className}
                  onChange={handleMainChange}
                  className="form-control custom-input"
                  required
                />
              </div>

              {/* SECTION */}
              <div className="mb-3">
                <label className="custom-label">
                  Section <span>*</span>
                </label>

                <input
                  type="text"
                  name="section"
                  value={formData.section}
                  onChange={handleMainChange}
                  className="form-control custom-input"
                  required
                />
              </div>

              {/* SUBJECT LIST */}
              {formData.subjects.map((item, index) => (
                <div
                  className="subject-block"
                  key={item._id || index}
                >
                  <div className="row g-3">
                    {/* SUBJECT NAME */}
                    <div className="col-6">
                      <label className="custom-label">
                        Subject <span>*</span>
                      </label>

                      <input
                        type="text"
                        name="subjectName"
                        value={item.subjectName || ""}
                        onChange={(e) =>
                          handleSubjectChange(index, e)
                        }
                        className="form-control custom-input"
                        required
                      />
                    </div>

                    {/* SUBJECT TEACHER */}
                    <div className="col-6">
                      <label className="custom-label">
                        Subject Teacher <span>*</span>
                      </label>

                      <select
                        value={item.teacherUser || ""}
                        onChange={(e) =>
                          handleTeacherChange(index, e)
                        }
                        className="form-control custom-input"
                        required
                      >
                        <option value="">
                          Select Teacher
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

                      {!item.teacherUser && (
                        <small>
                          Please select a teacher login account
                          to link this subject.
                        </small>
                      )}
                    </div>
                  </div>

                  {/* MARKS */}
                  <div className="marks-container">
                    <label className="custom-label">
                      Marks <span>*</span>
                    </label>

                    <select
                      name="marks"
                      value={item.marks || ""}
                      onChange={(e) =>
                        handleSubjectChange(index, e)
                      }
                      className="form-control custom-input marks-select"
                      required
                    >
                      <option value="">Select</option>
                      <option value="50">50</option>
                      <option value="100">100</option>
                    </select>
                  </div>

                  {/* REMOVE BUTTON */}
                  {index > 0 && (
                    <div className="subject-buttons">
                      <button
                        type="button"
                        className="remove-button"
                        onClick={() => handleRemove(index)}
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              ))}

              {/* ADD MORE */}
              <div className="subject-buttons">
                <button
                  type="button"
                  className="add-more-button"
                  onClick={handleAddMore}
                >
                  + Add More
                </button>
              </div>

              {/* UPDATE */}
              <div className="update-button-container">
                <button
                  type="submit"
                  className="btn update-button"
                  disabled={teachers.length === 0}
                >
                  Update
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default EditAssignedSubject;
