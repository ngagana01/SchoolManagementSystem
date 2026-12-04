
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "./utils/api";
import Layout from "./components/Layout";
import "./StudentFeeDetails.css";
import PageTitle from "./components/PageTitle";
import {
  showSuccess,
  showError,
  showWarning,
} from "./utils/toast";

const API_URL = "http://localhost:5000/api";

const getStudentName = (student) =>
  [
    student?.firstName,
    student?.middleName,
    student?.lastName,
  ]
    .filter(Boolean)
    .join(" ");

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

// "class 5" and "5" should match.
const normalizeClassName = (value = "") =>
  String(value).trim().replace(/^class\s+/i, "");

const StudentFeeDetails = () => {
  const { id } = useParams();

  const [student, setStudent] = useState(null);
  const [feeStructures, setFeeStructures] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [payments, setPayments] = useState([]);

  const [academicYear, setAcademicYear] = useState("2026-27");

  const [formData, setFormData] = useState({
    feeType: "",
    amount: "",
    paymentDate: new Date().toISOString().slice(0, 10),
    paymentMethod: "Cash",
    receiptNumber: "",
    remarks: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
     // Generate a printable receipt for an existing payment
  const handlePrintReceipt = (payment) => {
    if (!payment || !payment._id) {
      showWarning("Payment information is missing.");
      return;
    }

    const studentName = getStudentName(student) || "N/A";

    const receiptNumber =
      payment.receiptNumber || `FEE-${payment._id.slice(-8).toUpperCase()}`;

    const paymentDate = payment.paymentDate
      ? new Date(payment.paymentDate).toLocaleDateString("en-IN")
      : "N/A";

    const receiptWindow = window.open(
      "",
      "_blank",
      "width=800,height=700"
    );

    if (!receiptWindow) {
      showWarning("Please allow pop-ups to print the receipt.");
      return;
    }

    const escapeHtml = (value) =>
      String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

    receiptWindow.document.write(`
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <title>Fee Receipt - ${escapeHtml(receiptNumber)}</title>

          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 30px;
              color: #222;
            }

            .receipt {
              max-width: 650px;
              margin: auto;
              border: 2px solid #333;
              padding: 25px;
            }

            .school-header {
              text-align: center;
              border-bottom: 2px solid #333;
              padding-bottom: 15px;
              margin-bottom: 20px;
            }

            .school-header h1 {
              margin: 0 0 8px;
              font-size: 25px;
            }

            .school-header p {
              margin: 4px 0;
              color: #555;
            }

            .receipt-title {
              text-align: center;
              margin: 20px 0;
              text-transform: uppercase;
            }

            .receipt-info {
              display: flex;
              justify-content: space-between;
              gap: 15px;
              margin-bottom: 20px;
            }

            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 15px;
            }

            th, td {
              border: 1px solid #999;
              padding: 12px;
              text-align: left;
            }

            th {
              background: #f0f0f0;
            }

            .amount {
              text-align: right;
              font-weight: bold;
            }

            .footer {
              margin-top: 45px;
              display: flex;
              justify-content: space-between;
            }

            .signature {
              border-top: 1px solid #555;
              padding-top: 8px;
              text-align: center;
              min-width: 150px;
            }

            .note {
              margin-top: 25px;
              text-align: center;
              color: #666;
              font-size: 12px;
            }

            @media print {
              body {
                padding: 0;
              }

              .receipt {
                border: 2px solid #333;
              }

              @page {
                margin: 15mm;
              }
            }
          </style>
        </head>

        <body>
          <div class="receipt">
            <div class="school-header">
              <h1>School Management System</h1>
              <p>Fee Payment Receipt</p>
            </div>

            <h2 class="receipt-title">Payment Receipt</h2>

            <div class="receipt-info">
              <div>
                <p><strong>Receipt No:</strong> ${escapeHtml(receiptNumber)}</p>
                <p><strong>Payment Date:</strong> ${escapeHtml(paymentDate)}</p>
              </div>

              <div>
                <p><strong>Admission No:</strong> ${escapeHtml(student.studentId || "N/A")}</p>
                <p><strong>Academic Year:</strong> ${escapeHtml(academicYear)}</p>
              </div>
            </div>

            <p><strong>Student Name:</strong> ${escapeHtml(studentName)}</p>
            <p><strong>Class:</strong> ${escapeHtml(student.currentClass || "N/A")}</p>
            <p><strong>Section:</strong> ${escapeHtml(student.section || "N/A")}</p>

            <table>
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Payment Method</th>
                  <th class="amount">Amount</th>
                </tr>
              </thead>

              <tbody>
                <tr>
                  <td>${escapeHtml(payment.feeType || "Fee Payment")}</td>
                  <td>${escapeHtml(payment.paymentMethod || "N/A")}</td>
                  <td class="amount">${escapeHtml(formatCurrency(payment.amount))}</td>
                </tr>
              </tbody>

              <tfoot>
                <tr>
                  <th colspan="2">Total Amount Paid</th>
                  <th class="amount">${escapeHtml(formatCurrency(payment.amount))}</th>
                </tr>
              </tfoot>
            </table>

            <p><strong>Remarks:</strong> ${escapeHtml(payment.remarks || "—")}</p>

            <div class="footer">
              <div class="signature">Student / Parent</div>
              <div class="signature">Authorized Signature</div>
            </div>

            <p class="note">
              This receipt records the payment shown above.
              Please keep it for your records.
            </p>
          </div>

          <script>
            window.onload = function () {
              window.focus();
              window.print();
            };
          </script>
        </body>
      </html>
    `);

    receiptWindow.document.close();
  };
  // Load the student, standard class fees, discounts, and payments.
 const fetchStudentFeeDetails = async () => {
  try {
    setLoading(true);

    const [
      studentResponse,
      feesResponse,
      assignmentsResponse,
      paymentsResponse,
    ] = await Promise.all([
      api.get(`${API_URL}/students/${id}`),

      api.get(`${API_URL}/fees-structures`),

      api.get(`${API_URL}/student-fee-assignments/${id}`, {
        params: { academicYear },
      }),

      api.get(`${API_URL}/fee-payments/${id}`),
    ]);

    const studentData =
      studentResponse.data.data ||
      studentResponse.data.student ||
      studentResponse.data;

    const feeData = feesResponse.data.data || [];
    const assignmentData = assignmentsResponse.data.data || [];
    const paymentData = paymentsResponse.data.data || [];

    setStudent(studentData);

    setFeeStructures(
      Array.isArray(feeData) ? feeData : []
    );

    setAssignments(
      Array.isArray(assignmentData) ? assignmentData : []
    );

    setPayments(
      Array.isArray(paymentData) ? paymentData : []
    );
  } catch (err) {
    console.error(
      "Error loading student fee details:",
      err.response?.data || err
    );

    showError(
      err.response?.data?.message ||
        "Unable to load student fee details. Please check your backend APIs."
    );
  } finally {
    setLoading(false);
  }
};
  useEffect(() => {
    if (id) {
      fetchStudentFeeDetails();
    }
    // Reload when the student or selected academic year changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, academicYear]);

  // Find the active individual assignment for a fee type.
  const getAssignment = (feeType) =>
    assignments.find(
      (assignment) =>
        assignment.feeType === feeType &&
        assignment.status === "Active"
    );

  // Find the standard fee structures matching this student's class
  // AND section. This is the key change.
  const matchingFeeStructures = feeStructures.filter((fee) => {
    if (!student) return false;

    const sameClass =
      normalizeClassName(fee.className) ===
      normalizeClassName(student.currentClass);

    const sameSection =
      String(fee.section || "").trim().toLowerCase() ===
      String(student.section || "").trim().toLowerCase();

    return sameClass && sameSection;
  });

  // Build the fee table from the class's fee structures.
  // Individual assignments are optional and are used for discounts.
  const feeRows = matchingFeeStructures.map((fee) => {
    const assignment = getAssignment(fee.feeType);

    const standardFee = Number(fee.amount || 0);

    const discount = assignment
      ? Number(assignment.discountAmount || 0)
      : 0;

    // Use the assignment's final amount when available.
    // Otherwise, the student owes the full standard fee.
    const finalFee = assignment
      ? Number(assignment.finalAmount ?? standardFee)
      : standardFee;

    const paid = payments
      .filter((payment) => payment.feeType === fee.feeType)
      .reduce(
        (total, payment) =>
          total + Number(payment.amount || 0),
        0
      );

    const balance = Math.max(finalFee - paid, 0);

    return {
      feeType: fee.feeType,
      standardFee,
      discount,
      finalFee,
      paid,
      balance,
      dueDate: assignment?.dueDate || null,
      assignment,
    };
  });

  const getPaidAmount = (feeType) =>
    payments
      .filter((payment) => payment.feeType === feeType)
      .reduce(
        (total, payment) =>
          total + Number(payment.amount || 0),
        0
      );

  const selectedFeeRow = feeRows.find(
    (fee) => fee.feeType === formData.feeType
  );

  const selectedBalance = selectedFeeRow
    ? selectedFeeRow.balance
    : 0;

  const totalStandardFee = feeRows.reduce(
    (total, fee) => total + fee.standardFee,
    0
  );

  const totalDiscount = feeRows.reduce(
    (total, fee) => total + fee.discount,
    0
  );

  const totalAssignedFee = feeRows.reduce(
    (total, fee) => total + fee.finalFee,
    0
  );

  const totalPaid = feeRows.reduce(
    (total, fee) => total + fee.paid,
    0
  );

  const totalBalance = feeRows.reduce(
    (total, fee) => total + fee.balance,
    0
  );

  // Record a payment.
const handlePaymentSubmit = async (e) => {
  e.preventDefault();

  const amount = Number(formData.amount);

  if (!formData.feeType || !selectedFeeRow) {
    showWarning(
      "Please select a fee type available for this student."
    );
    return;
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    showWarning("Please enter a valid payment amount.");
    return;
  }

  if (selectedBalance <= 0) {
    showWarning("This fee has already been paid in full.");
    return;
  }

  if (amount > selectedBalance) {
    showWarning(
      `Payment cannot exceed the outstanding balance of ${formatCurrency(
        selectedBalance
      )}.`
    );
    return;
  }

  if (!formData.paymentDate || !formData.paymentMethod) {
    showWarning(
      "Please provide the payment date and payment method."
    );
    return;
  }

  const paymentPayload = {
    student: id,
    feeType: formData.feeType,
    amount,
    paymentDate: formData.paymentDate,
    paymentMethod: formData.paymentMethod,
    receiptNumber: formData.receiptNumber.trim(),
    remarks: formData.remarks.trim(),
  };

  try {
    setSaving(true);

    const response = await api.post(
      `${API_URL}/fee-payments`,
      paymentPayload
    );

    if (response.data.success === false) {
      showError(
        response.data.message || "Unable to record payment."
      );
      return;
    }

    showSuccess(
      response.data.message || "Payment recorded successfully!"
    );

    setFormData({
      feeType: "",
      amount: "",
      paymentDate: new Date().toISOString().slice(0, 10),
      paymentMethod: "Cash",
      receiptNumber: "",
      remarks: "",
    });

    await fetchStudentFeeDetails();
  } catch (err) {
    console.error(
      "Error recording payment:",
      err.response?.data || err
    );

    showError(
      err.response?.data?.message ||
        "Unable to record payment. Please check the backend."
    );
  } finally {
    setSaving(false);
  }
};

  if (loading) {
    return (
      <Layout>
        <div className="container-fluid py-4">
          <div className="alert alert-info">
            Loading student fee details...
          </div>
        </div>
      </Layout>
    );
  }

  if (!student) {
    return (
      <Layout>
        <div className="container-fluid py-4">
          <div className="alert alert-danger">
             Student information could not be found. Please try again.
          </div>

          <Link to="/ViewStudentFeesDetails" className="btn btn-secondary">
            Back to Students
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="dashboard-container">
       <main className="main-content">
    <PageTitle
      section="Fees Collection"
      title="Student Fee Details"
    />

    <div className="student-fee-actions">
      <Link
        to="/student-fee-assignment"
        className="btn btn-warning"
      >
        Assign Student Fee
      </Link>

      <Link
        to="/ViewStudentFeesDetails"
        className="btn btn-light"
      >
        Back to Students
      </Link>
    </div>

        

        {/* Student Information */}
        <div className="student-info-card">
          <h5>Student Information</h5>

          <div className="row g-3">
            <div className="col-md-4">
              <span className="detail-label">Student Name</span>
              <strong>{getStudentName(student) || "—"}</strong>
            </div>

            <div className="col-md-4">
              <span className="detail-label">Admission Number</span>
              <strong>{student.studentId || "—"}</strong>
            </div>

            <div className="col-md-4">
              <span className="detail-label">Class &amp; Section</span>
              <strong>
                {student.currentClass || "—"}{" "}
                {student.section ? `- ${student.section}` : ""}
              </strong>
            </div>
          </div>
        </div>

        {/* Academic Year */}
        <div className="fee-year-filter">
          <label htmlFor="academicYear" className="form-label">
            Academic Year
          </label>

          <select
            id="academicYear"
            className="form-select"
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value)}
          >
            <option value="2026-27">2026-27</option>
            <option value="2027-28">2027-28</option>
          </select>
        </div>

        {/* Summary Cards */}
        <div className="row g-3 fee-summary-row">
          <div className="col-sm-6 col-xl-3">
            <div className="fee-summary-card">
              <span>Standard Fees</span>
              <h4>{formatCurrency(totalStandardFee)}</h4>
            </div>
          </div>

          <div className="col-sm-6 col-xl-3">
            <div className="fee-summary-card">
              <span>Total Discount</span>
              <h4>{formatCurrency(totalDiscount)}</h4>
            </div>
          </div>

          <div className="col-sm-6 col-xl-3">
            <div className="fee-summary-card">
              <span>Total Paid</span>
              <h4>{formatCurrency(totalPaid)}</h4>
            </div>
          </div>

          <div className="col-sm-6 col-xl-3">
            <div className="fee-summary-card">
              <span>Outstanding Balance</span>
              <h4>{formatCurrency(totalBalance)}</h4>
            </div>
          </div>
        </div>

        {/* Fee Table */}
        <div className="fee-details-card">
          <h5>Fees for This Class &amp; Section</h5>

          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead>
                <tr>
                  <th>Fee Type</th>
                  <th>Standard Fee</th>
                  <th>Discount</th>
                  <th>Final Fee</th>
                  <th>Paid</th>
                  <th>Balance</th>
                  <th>Due Date</th>
                </tr>
              </thead>

              <tbody>
                {feeRows.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center py-4">
                      No fee structures were found for this student's
                      class and section.
                    </td>
                  </tr>
                ) : (
                  feeRows.map((fee) => (
                    <tr key={fee.feeType}>
                      <td>{fee.feeType}</td>
                      <td>{formatCurrency(fee.standardFee)}</td>
                      <td>{formatCurrency(fee.discount)}</td>
                      <td>{formatCurrency(fee.finalFee)}</td>
                      <td>{formatCurrency(fee.paid)}</td>
                      <td>
                        <span
                          className={
                            fee.balance > 0
                              ? "balance-pending"
                              : "balance-paid"
                          }
                        >
                          {formatCurrency(fee.balance)}
                        </span>
                      </td>
                      <td>
                        {fee.dueDate
                          ? String(fee.dueDate).slice(0, 10)
                          : "—"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>

              {feeRows.length > 0 && (
                <tfoot>
                  <tr>
                    <th>Total</th>
                    <th>{formatCurrency(totalStandardFee)}</th>
                    <th>{formatCurrency(totalDiscount)}</th>
                    <th>{formatCurrency(totalAssignedFee)}</th>
                    <th>{formatCurrency(totalPaid)}</th>
                    <th>{formatCurrency(totalBalance)}</th>
                    <th>—</th>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </div>

        {/* Payment Form */}
        <div className="fee-details-card">
          <h5>Collect Student Fee</h5>

          {feeRows.length === 0 ? (
            <div className="alert alert-warning">
              Add a fee structure for this student's class and section
              before recording a payment.
            </div>
          ) : (
            <form onSubmit={handlePaymentSubmit}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">Fee Type *</label>

                  <select
                    className="form-select"
                    value={formData.feeType}
                    onChange={(e) =>
                      setFormData((previous) => ({
                        ...previous,
                        feeType: e.target.value,
                        amount: "",
                      }))
                    }
                    required
                  >
                    <option value="">Select Fee Type</option>

                    {feeRows.map((fee) => (
                      <option
                        key={fee.feeType}
                        value={fee.feeType}
                        disabled={fee.balance <= 0}
                      >
                        {fee.feeType}
                      </option>
                    ))}
                  </select>

                  {selectedFeeRow && (
                    <small className="text-muted">
                      Outstanding: {formatCurrency(selectedBalance)}
                    </small>
                  )}
                </div>

                <div className="col-md-6">
                  <label className="form-label">
                    Payment Amount (₹) *
                  </label>

                  <input
                    className="form-control"
                    type="number"
                    min="0.01"
                    max={selectedBalance}
                    step="0.01"
                    value={formData.amount}
                    onChange={(e) =>
                      setFormData((previous) => ({
                        ...previous,
                        amount: e.target.value,
                      }))
                    }
                    disabled={!selectedFeeRow || selectedBalance <= 0}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Payment Date *</label>

                  <input
                    className="form-control"
                    type="date"
                    value={formData.paymentDate}
                    onChange={(e) =>
                      setFormData((previous) => ({
                        ...previous,
                        paymentDate: e.target.value,
                      }))
                    }
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Payment Method *</label>

                  <select
                    className="form-select"
                    value={formData.paymentMethod}
                    onChange={(e) =>
                      setFormData((previous) => ({
                        ...previous,
                        paymentMethod: e.target.value,
                      }))
                    }
                    required
                  >
                    <option value="Cash">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="Card">Card</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="col-md-6">
                  <label className="form-label">Receipt Number</label>

                  <input
                    className="form-control"
                    type="text"
                    value={formData.receiptNumber}
                    onChange={(e) =>
                      setFormData((previous) => ({
                        ...previous,
                        receiptNumber: e.target.value,
                      }))
                    }
                    placeholder="Enter receipt number"
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Remarks</label>

                  <input
                    className="form-control"
                    type="text"
                    value={formData.remarks}
                    onChange={(e) =>
                      setFormData((previous) => ({
                        ...previous,
                        remarks: e.target.value,
                      }))
                    }
                    placeholder="Optional notes"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary mt-4"
                disabled={
                  saving ||
                  !selectedFeeRow ||
                  selectedBalance <= 0
                }
              >
                {saving ? "Saving Payment..." : "Record Payment"}
              </button>
            </form>
          )}
        </div>

        {/* Payment History */}
        <div className="fee-details-card">
          <h5>Payment History</h5>

          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead>
                <tr>
                  <th>Receipt Number</th>
<th>Fee Type</th>
<th>Payment Date</th>
<th>Payment Method</th>
<th>Amount</th>
<th>Remarks</th>
<th>Action</th>
                </tr>
              </thead>

              <tbody>
                {payments.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center py-4">
                      No payments recorded yet.
                    </td>
                  </tr>
                ) : (
                  payments.map((payment) => (
                    <tr key={payment._id}>
                      <td>{payment.receiptNumber || "—"}</td>
                      <td>{payment.feeType}</td>
                      <td>
                        {payment.paymentDate
                          ? String(payment.paymentDate).slice(0, 10)
                          : "—"}
                      </td>
                      <td>{payment.paymentMethod || "—"}</td>
                      <td>{formatCurrency(payment.amount)}</td>
                      <td>{payment.remarks || "—"}</td>

<td>
  <button
    type="button"
    className="btn btn-sm btn-primary"
    onClick={() => handlePrintReceipt(payment)}
  >
    <i className="bi bi-printer"></i> View Receipt
  </button>
</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
        </main>
      </div>
    </Layout>
  );
};

export default StudentFeeDetails;
