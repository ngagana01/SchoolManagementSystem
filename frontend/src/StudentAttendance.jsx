
import React, { useEffect, useMemo, useState } from "react";
import api from "./utils/api";
import { useNavigate } from "react-router-dom";
import Layout from "./components/Layout";
import "./StudentAttendance.css";
import PageTitle from "./components/PageTitle";
import { showError, showWarning } from "./utils/toast";

const STUDENT_API = "http://localhost:5000/api/students";

function StudentAttendance() {
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [className, setClassName] = useState("");
  const [section, setSection] = useState("");
  const [date, setDate] = useState("");

  const [loading, setLoading] = useState(true);
  

 useEffect(() => {
  const fetchStudents = async () => {
    try {
      const response = await api.get(STUDENT_API);

      if (response.data?.success) {
        setStudents(response.data.data || []);
      } else {
        showError("Unable to load students.");
      }
    } catch (err) {
      console.error("Fetch students error:", err);

      showError(
        err.response?.data?.message ||
          "Unable to load students. Check your backend."
      );
    } finally {
      setLoading(false);
    }
  };

  fetchStudents();
}, []);
  // Get unique classes from student records
  const classes = useMemo(() => {
    return [
      ...new Set(
        students
          .map((student) => student.currentClass)
          .filter(Boolean)
      ),
    ].sort((a, b) =>
      String(a).localeCompare(String(b), undefined, {
        numeric: true,
      })
    );
  }, [students]);

  // Get sections for the selected class
  const sections = useMemo(() => {
    return [
      ...new Set(
        students
          .filter(
            (student) =>
              String(student.currentClass) === String(className)
          )
          .map((student) => student.section)
          .filter(Boolean)
      ),
    ].sort();
  }, [students, className]);

  const handleSubmit = (event) => {
  event.preventDefault();

  if (!className || !section || !date) {
    showWarning("Please select class, section and date.");
    return;
  }

  navigate(
    `/mark-student-attendance?className=${encodeURIComponent(
      className
    )}&section=${encodeURIComponent(
      section
    )}&date=${encodeURIComponent(date)}`
  );
};
  return (
    <Layout>
      <div className="student-attendance-page">

        
        <PageTitle
  section="Attendance"
  title=" Student Attendance"
/>

        <section className="student-attendance-form-card">
          <div className="student-attendance-form-title">
            Add / Update Attendance
          </div>

          <form
            className="student-attendance-form"
            onSubmit={handleSubmit}
          >
            <div className="student-attendance-field">
              <label htmlFor="attendanceClass">Class *</label>

              <select
                id="attendanceClass"
                value={className}
                onChange={(e) => {
                  setClassName(e.target.value);
                  setSection("");
                }}
                disabled={loading}
                required
              >
                <option value="">
                  {loading ? "Loading classes..." : "Select Class"}
                </option>

                {classes.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="student-attendance-field">
              <label htmlFor="attendanceSection">Section *</label>

              <select
                id="attendanceSection"
                value={section}
                onChange={(e) => setSection(e.target.value)}
                disabled={!className || sections.length === 0}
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

            <div className="student-attendance-field">
              <label htmlFor="attendanceDate">Date *</label>

              <input
                id="attendanceDate"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            
            <button
              type="submit"
              className="student-attendance-submit"
              disabled={loading}
            >
              Submit
            </button>
          </form>
        </section>
      </div>
    </Layout>
  );
}

export default StudentAttendance;
