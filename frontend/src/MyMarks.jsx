
import React, { useEffect, useMemo, useState } from "react";
import Layout from "./components/Layout";
import PageTitle from "./components/PageTitle";
import api from "./utils/api";
import "./MyMarks.css";
import { showError } from "./utils/toast";
function MyMarks() {
  const [marks, setMarks] = useState([]);
  const [loading, setLoading] = useState(true);
  

  const [selectedYear, setSelectedYear] = useState("");
  const [selectedExam, setSelectedExam] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");

  const fetchMyMarks = async () => {
  try {
    setLoading(true);

    const response = await api.get("/student-marks/my-marks");

    setMarks(
      Array.isArray(response.data?.data)
        ? response.data.data
        : []
    );
  } catch (err) {
    console.error("Error fetching student marks:", err);

    showError(
      err.response?.data?.message ||
        "Unable to load your marks. Please try again."
    );
  } finally {
    setLoading(false);
  }
};
useEffect(() => {
  fetchMyMarks();
}, []);

  const academicYears = useMemo(
    () => [...new Set(marks.map((item) => item.academicYear).filter(Boolean))],
    [marks]
  );

  const examinations = useMemo(
    () => [...new Set(marks.map((item) => item.examName).filter(Boolean))],
    [marks]
  );

  const subjects = useMemo(
    () => [...new Set(marks.map((item) => item.subjectName).filter(Boolean))],
    [marks]
  );

  const filteredMarks = useMemo(() => {
    return marks.filter((item) => {
      return (
        (!selectedYear || item.academicYear === selectedYear) &&
        (!selectedExam || item.examName === selectedExam) &&
        (!selectedSubject || item.subjectName === selectedSubject)
      );
    });
  }, [marks, selectedYear, selectedExam, selectedSubject]);

  const formatDate = (date) => {
    if (!date) return "-";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "-";

    return parsedDate.toLocaleDateString("en-IN");
  };

  const getPercentage = (item) => {
    const maximum = Number(item.maxMarks);
    const obtained = Number(item.obtainedMarks);

    if (!maximum || maximum <= 0) return "-";

    return `${((obtained / maximum) * 100).toFixed(2)}%`;
  };

  const totalObtained = filteredMarks.reduce(
    (total, item) => total + Number(item.obtainedMarks || 0),
    0
  );

  const totalMaximum = filteredMarks.reduce(
    (total, item) => total + Number(item.maxMarks || 0),
    0
  );

  const overallPercentage =
    totalMaximum > 0
      ? ((totalObtained / totalMaximum) * 100).toFixed(2)
      : "0.00";

  const clearFilters = () => {
    setSelectedYear("");
    setSelectedExam("");
    setSelectedSubject("");
  };

  return (
    <Layout>
      <div className="my-marks-page">
        <PageTitle title="My Marks" />
        <button
  type="button"
  className="btn btn-outline-primary mb-3"
  onClick={fetchMyMarks}
  disabled={loading}
>
  <i className="bi bi-arrow-clockwise"></i> Refresh Marks
</button>

       {loading ? (
  <div className="my-marks-message">
    Loading your marks...
  </div>
) : marks.length === 0 ? (
          <div className="my-marks-empty">
            <i className="bi bi-journal-x"></i>
            <h3>No Published Marks Yet</h3>
            <p>
              Your examination marks will appear here once your teacher
              publishes them.
            </p>
          </div>
        ) : (
          <>
            <div className="my-marks-filter-card">
              <div className="my-marks-filter-heading">
                <h3>Filter Examination Results</h3>

                <button type="button" onClick={clearFilters}>
                  Clear Filters
                </button>
              </div>

              <div className="my-marks-filter-grid">
                <div className="my-marks-field">
                  <label>Academic Year</label>
                  <select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(e.target.value)}
                  >
                    <option value="">All Academic Years</option>
                    {academicYears.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="my-marks-field">
                  <label>Examination</label>
                  <select
                    value={selectedExam}
                    onChange={(e) => setSelectedExam(e.target.value)}
                  >
                    <option value="">All Examinations</option>
                    {examinations.map((exam) => (
                      <option key={exam} value={exam}>
                        {exam}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="my-marks-field">
                  <label>Subject</label>
                  <select
                    value={selectedSubject}
                    onChange={(e) => setSelectedSubject(e.target.value)}
                  >
                    <option value="">All Subjects</option>
                    {subjects.map((subject) => (
                      <option key={subject} value={subject}>
                        {subject}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="my-marks-summary">
              <div className="my-marks-summary-card">
                <span>Examination Records</span>
                <strong>{filteredMarks.length}</strong>
              </div>

              <div className="my-marks-summary-card">
                <span>Total Marks Obtained</span>
                <strong>{totalObtained}</strong>
              </div>

              <div className="my-marks-summary-card">
                <span>Total Maximum Marks</span>
                <strong>{totalMaximum}</strong>
              </div>

              <div className="my-marks-summary-card">
                <span>Overall Percentage</span>
                <strong>{overallPercentage}%</strong>
              </div>
            </div>

            <div className="my-marks-table-card">
              <div className="my-marks-table-heading">
                <h3>My Examination Results</h3>
                <span>{filteredMarks.length} record(s)</span>
              </div>

              {filteredMarks.length === 0 ? (
                <div className="my-marks-no-results">
                  No marks match the selected filters.
                </div>
              ) : (
                <div className="my-marks-table-wrapper">
                  <table className="my-marks-table">
                    <thead>
                      <tr>
                        <th>Sl. No.</th>
                        <th>Academic Year</th>
                        <th>Examination</th>
                        <th>Subject</th>
                        <th>Maximum Marks</th>
                        <th>Obtained Marks</th>
                        <th>Percentage</th>
                        <th>Remarks</th>
                        <th>Published Date</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredMarks.map((item, index) => (
                        <tr key={item._id}>
                          <td>{index + 1}</td>
                          <td>{item.academicYear || "-"}</td>
                          <td>{item.examName || "-"}</td>
                          <td>{item.subjectName || "-"}</td>
                          <td>{item.maxMarks}</td>
                          <td className="my-marks-obtained">
                            {item.obtainedMarks}
                          </td>
                          <td>{getPercentage(item)}</td>
                          <td>{item.remarks || "-"}</td>
                          <td>{formatDate(item.publishedAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}

export default MyMarks;
