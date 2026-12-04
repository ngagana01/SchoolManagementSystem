import React, { useEffect, useState } from "react";
import axios from "axios";
import Layout from "./components/Layout";
import "./FeeCollectionReports.css";
import PageTitle from "./components/PageTitle";
import {
  showSuccess,
  showError,
} from "./utils/toast";

const API_URL = "http://localhost:5000/api";

const initialFilters = {
  academicYear: "2026-27",
  className: "",
  section: "",
  feeType: "",
  startDate: "",
  endDate: "",
};

function FeeCollectionReports() {
  const [filters, setFilters] = useState(initialFilters);
  const [report, setReport] = useState([]);
  const [summary, setSummary] = useState({
    totalExpectedFee: 0,
    totalCollected: 0,
    totalBalance: 0,
    pendingStudents: 0,
  });

  const [loading, setLoading] = useState(false);
  
  const [expandedStudent, setExpandedStudent] = useState(null);

  // Fetch the report from the backend
const fetchReport = async (appliedFilters = filters) => {
  try {
    setLoading(true);

    const params = {};

    Object.entries(appliedFilters).forEach(([key, value]) => {
      if (value !== "") {
        params[key] = value;
      }
    });

    const response = await axios.get(`${API_URL}/fee-reports`, {
      params,
    });

    if (response.data.success) {
      setReport(response.data.data || []);

      setSummary({
        totalExpectedFee:
          response.data.summary?.totalExpectedFee ?? 0,

        totalCollected:
          response.data.summary?.totalCollected ?? 0,

        totalBalance:
          response.data.summary?.totalBalance ?? 0,

        pendingStudents:
          response.data.summary?.pendingStudents ?? 0,
      });
    } else {
      setReport([]);

      showError(
        "Unable to generate the fee collection report."
      );
    }
  } catch (err) {
    console.error("Error fetching fee collection report:", err);

    setReport([]);

    setSummary({
      totalExpectedFee: 0,
      totalCollected: 0,
      totalBalance: 0,
      pendingStudents: 0,
    });

    showError(
      err.response?.data?.message ||
      "Unable to load the report. Please check whether the backend server is running."
    );
  } finally {
    setLoading(false);
  }
};

  // Load the report when the page opens
  useEffect(() => {
    fetchReport(initialFilters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle filter input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Apply filters
  const handleFilterSubmit = (e) => {
    e.preventDefault();
    fetchReport(filters);
  };

  // Reset filters
  const handleReset = () => {
    setFilters(initialFilters);
    setExpandedStudent(null);
    fetchReport(initialFilters);
  };

  // Format amounts as Indian currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(amount) || 0);
  };

  // Get student name from the report response
  const getStudentName = (student) => {
    if (student.studentName) {
      return student.studentName;
    }

    const firstName =
      student.firstName || student.student?.firstName || "";

    const middleName =
      student.middleName || student.student?.middleName || "";

    const lastName =
      student.lastName || student.student?.lastName || "";

    const fullName = [firstName, middleName, lastName]
      .filter(Boolean)
      .join(" ");

    return fullName || "Unknown Student";
  };

  // Get student ID
  const getStudentId = (student) => {
    return (
      student.studentId ||
      student.student?.studentId ||
      student.admissionNumber ||
      "-"
    );
  };

  // Get class name
  const getClassName = (student) => {
    return (
      student.className ||
      student.currentClass ||
      student.student?.currentClass ||
      "-"
    );
  };

  // Get section
  const getSection = (student) => {
    return student.section || student.student?.section || "-";
  };

  // Get expected fee
  const getExpectedFee = (student) => {
    return (
      student.totalExpectedFee ??
      student.expectedFee ??
      student.totalFee ??
      0
    );
  };

  // Get collected fee
  const getCollectedFee = (student) => {
    return (
      student.totalPaid ??
      student.totalCollected ??
      student.paidAmount ??
      0
    );
  };

  // Get outstanding balance
  const getBalance = (student) => {
    return (
      student.totalBalance ??
      student.balance ??
      0
    );
  };

  // Get payment status
  const getStatus = (student) => {
    const balance = Number(getBalance(student));

    if (balance <= 0) {
      return "Paid";
    }

    const collected = Number(getCollectedFee(student));

    if (collected > 0) {
      return "Partial";
    }

    return "Pending";
  };

  // Export report as CSV
  const handleExportCSV = () => {
    if (report.length === 0) {
      showError("There is no report data to export.");
      return;
    }

    const headers = [
      "Student ID",
      "Student Name",
      "Class",
      "Section",
      "Expected Fee",
      "Collected Fee",
      "Outstanding Balance",
      "Status",
    ];

    const rows = report.map((student) => [
      getStudentId(student),
      getStudentName(student),
      getClassName(student),
      getSection(student),
      getExpectedFee(student),
      getCollectedFee(student),
      getBalance(student),
      getStatus(student),
    ]);

    const escapeCSV = (value) => {
      const text = String(value ?? "");
      return `"${text.replace(/"/g, '""')}"`;
    };

    const csvContent = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "fee-collection-report.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
    showSuccess("Fee collection report exported successfully.");
  };

  return (
    <Layout>
      <div className="fee-reports-page">
        {/* Page heading */}
        <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
          
<PageTitle
  section="Fees Collection"
  title="Fees Collection Reports"
/>

          <button
            type="button"
            className="btn btn-success"
            onClick={handleExportCSV}
            disabled={report.length === 0}
          >
            <i className="bi bi-download me-2"></i>
            Export CSV
          </button>
        </div>

        {/* Summary cards */}
        <div className="row g-3 mb-4">
          <div className="col-12 col-sm-6 col-xl-3">
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <p className="text-muted mb-2">Expected Fees</p>

                    <h4 className="fw-bold mb-0">
                      {formatCurrency(summary.totalExpectedFee)}
                    </h4>
                  </div>

                  <div className="rounded-circle bg-primary bg-opacity-10 p-3">
                    <i className="bi bi-cash-stack text-primary fs-4"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-12 col-sm-6 col-xl-3">
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <p className="text-muted mb-2">Collected Fees</p>

                    <h4 className="fw-bold text-success mb-0">
                      {formatCurrency(summary.totalCollected)}
                    </h4>
                  </div>

                  <div className="rounded-circle bg-success bg-opacity-10 p-3">
                    <i className="bi bi-check-circle text-success fs-4"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-12 col-sm-6 col-xl-3">
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <p className="text-muted mb-2">Outstanding Balance</p>

                    <h4 className="fw-bold text-danger mb-0">
                      {formatCurrency(summary.totalBalance)}
                    </h4>
                  </div>

                  <div className="rounded-circle bg-danger bg-opacity-10 p-3">
                    <i className="bi bi-exclamation-circle text-danger fs-4"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-12 col-sm-6 col-xl-3">
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <p className="text-muted mb-2">Students with Pending Fees</p>

                    <h4 className="fw-bold text-warning mb-0">
                      {summary.pendingStudents}
                    </h4>
                  </div>

                  <div className="rounded-circle bg-warning bg-opacity-10 p-3">
                    <i className="bi bi-people text-warning fs-4"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-header bg-white py-3">
            <h5 className="mb-0 fw-semibold">
              <i className="bi bi-funnel me-2"></i>
              Filter Report
            </h5>
          </div>

          <div className="card-body">
            <form onSubmit={handleFilterSubmit}>
              <div className="row g-3">
                <div className="col-12 col-md-4 col-lg-2">
                  <label className="form-label">Academic Year</label>

                  <select
                    className="form-select"
                    name="academicYear"
                    value={filters.academicYear}
                    onChange={handleChange}
                  >
                    <option value="">All Years</option>
                    <option value="2026-27">2026-27</option>
                    <option value="2027-28">2027-28</option>
                  </select>
                </div>

                <div className="col-12 col-md-4 col-lg-2">
                  <label className="form-label">Class</label>

                  <input
                    type="text"
                    className="form-control"
                    name="className"
                    value={filters.className}
                    onChange={handleChange}
                    placeholder="e.g. 5"
                  />
                </div>

                <div className="col-12 col-md-4 col-lg-2">
                  <label className="form-label">Section</label>

                  <input
                    type="text"
                    className="form-control"
                    name="section"
                    value={filters.section}
                    onChange={handleChange}
                    placeholder="e.g. A"
                  />
                </div>

                <div className="col-12 col-md-6 col-lg-2">
                  <label className="form-label">Fee Type</label>

                  <select
                    className="form-select"
                    name="feeType"
                    value={filters.feeType}
                    onChange={handleChange}
                  >
                    <option value="">All Fee Types</option>
                    <option value="Tuition Fee">Tuition Fee</option>
                    <option value="Exam Fee">Exam Fee</option>
                    <option value="Transport Fee">Transport Fee</option>
                  </select>
                </div>

                <div className="col-12 col-md-6 col-lg-2">
                  <label className="form-label">Start Date</label>

                  <input
                    type="date"
                    className="form-control"
                    name="startDate"
                    value={filters.startDate}
                    onChange={handleChange}
                  />
                </div>

                <div className="col-12 col-md-6 col-lg-2">
                  <label className="form-label">End Date</label>

                  <input
                    type="date"
                    className="form-control"
                    name="endDate"
                    value={filters.endDate}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="d-flex flex-wrap gap-2 mt-4">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                >
                  <i className="bi bi-search me-2"></i>
                  {loading ? "Generating..." : "Generate Report"}
                </button>

                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={handleReset}
                  disabled={loading}
                >
                  <i className="bi bi-arrow-clockwise me-2"></i>
                  Reset
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Report table */}
        <div className="card border-0 shadow-sm">
          <div className="card-header bg-white py-3">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
              <h5 className="fw-semibold mb-0">Student Fee Report</h5>

              <span className="badge bg-primary">
                {report.length} Students
              </span>
            </div>
          </div>

          <div className="card-body">
            
            

            {loading ? (
              <div className="text-center py-5">
                <div
                  className="spinner-border text-primary"
                  role="status"
                >
                  <span className="visually-hidden">Loading...</span>
                </div>

                <p className="text-muted mt-3 mb-0">
                  Loading fee collection report...
                </p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead className="table-light">
                    <tr>
                      <th>Student</th>
                      <th>Admission No.</th>
                      <th>Class</th>
                      <th>Section</th>
                      <th>Expected Fee</th>
                      <th>Collected</th>
                      <th>Balance</th>
                      <th>Status</th>
                      <th>Details</th>
                    </tr>
                  </thead>

                  <tbody>
                    {report.length > 0 ? (
                      report.map((student, index) => {
                        const studentKey =
                          student._id ||
                          student.student?._id ||
                          student.studentId ||
                          index;

                        const status = getStatus(student);

                        return (
                          <React.Fragment key={studentKey}>
                            <tr>
                              <td className="fw-semibold">
                                {getStudentName(student)}
                              </td>

                              <td>{getStudentId(student)}</td>

                              <td>{getClassName(student)}</td>

                              <td>{getSection(student)}</td>

                              <td>
                                {formatCurrency(getExpectedFee(student))}
                              </td>

                              <td className="text-success fw-semibold">
                                {formatCurrency(getCollectedFee(student))}
                              </td>

                              <td className="text-danger fw-semibold">
                                {formatCurrency(getBalance(student))}
                              </td>

                              <td>
                                <span
                                  className={`badge ${
                                    status === "Paid"
                                      ? "bg-success"
                                      : status === "Partial"
                                      ? "bg-warning text-dark"
                                      : "bg-danger"
                                  }`}
                                >
                                  {status}
                                </span>
                              </td>

                              <td>
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-primary"
                                  onClick={() =>
                                    setExpandedStudent(
                                      expandedStudent === studentKey
                                        ? null
                                        : studentKey
                                    )
                                  }
                                >
                                  {expandedStudent === studentKey
                                    ? "Hide"
                                    : "View"}
                                </button>
                              </td>
                            </tr>

                            {expandedStudent === studentKey && (
                              <tr>
                                <td colSpan="9" className="bg-light p-3">
                                  <h6 className="fw-bold mb-3">
                                    Fee Breakdown — {getStudentName(student)}
                                  </h6>

                                  {Array.isArray(student.feeBreakdown) &&
                                  student.feeBreakdown.length > 0 ? (
                                    <div className="table-responsive">
                                      <table className="table table-sm table-bordered bg-white mb-0">
                                        <thead>
                                          <tr>
                                            <th>Fee Type</th>
                                            <th>Standard Fee</th>
                                            <th>Discount</th>
                                            <th>Final Fee</th>
                                            <th>Collected</th>
                                            <th>Balance</th>
                                            <th>Status</th>
                                          </tr>
                                        </thead>

                                        <tbody>
                                          {student.feeBreakdown.map(
                                            (fee, feeIndex) => {
                                              const standard =
                                                fee.standardAmount ??
                                                fee.standard ??
                                                fee.amount ??
                                                0;

                                              const discount =
                                                fee.discountAmount ??
                                                fee.discount ??
                                                0;

                                              const finalFee =
                                                fee.finalAmount ??
                                                fee.expectedFee ??
                                                Math.max(
                                                  Number(standard) -
                                                    Number(discount),
                                                  0
                                                );

                                              const paid =
                                                fee.paidAmount ??
                                                fee.totalPaid ??
                                                fee.collectedAmount ??
                                                fee.paid ??
                                                0;

                                              const balance =
                                                fee.balance ??
                                                fee.remainingBalance ??
                                                Math.max(
                                                  Number(finalFee) -
                                                    Number(paid),
                                                  0
                                                );

                                              return (
                                                <tr
                                                  key={
                                                    fee._id ||
                                                    fee.feeType ||
                                                    feeIndex
                                                  }
                                                >
                                                  <td>
                                                    {fee.feeType || "-"}
                                                  </td>

                                                  <td>
                                                    {formatCurrency(standard)}
                                                  </td>

                                                  <td>
                                                    {formatCurrency(discount)}
                                                  </td>

                                                  <td>
                                                    {formatCurrency(finalFee)}
                                                  </td>

                                                  <td>
                                                    {formatCurrency(paid)}
                                                  </td>

                                                  <td>
                                                    {formatCurrency(balance)}
                                                  </td>

                                                  <td>
                                                    {fee.status || "-"}
                                                  </td>
                                                </tr>
                                              );
                                            }
                                          )}
                                        </tbody>
                                      </table>
                                    </div>
                                  ) : (
                                    <p className="text-muted mb-0">
                                      No fee breakdown is available for this
                                      student.
                                    </p>
                                  )}
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan="9" className="text-center py-5">
                          <i className="bi bi-receipt display-5 text-muted"></i>

                          <p className="fw-semibold mt-3 mb-1">
                            No report data found
                          </p>

                          <p className="text-muted mb-0">
                            Try changing the filters or check whether students
                            have fee assignments.
                          </p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default FeeCollectionReports;