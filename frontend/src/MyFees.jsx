
import React, { useEffect, useState } from "react";
import Layout from "./components/Layout";
import PageTitle from "./components/PageTitle";
import api from "./utils/api";
import "./MyFees.css";
import { showError } from "./utils/toast";

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

function MyFees() {
  const [student, setStudent] = useState(null);
  const [feeDetails, setFeeDetails] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  

  useEffect(() => {
    fetchMyFees();
  }, []);

  const fetchMyFees = async () => {
    try {
      setLoading(true);
      

      const [summaryRes, paymentRes] = await Promise.all([
        api.get("/fee-payments/my/summary"),
        api.get("/fee-payments/my"),
      ]);

      // Fee summary response
      setStudent(summaryRes.data.student || null);

      setFeeDetails(
        Array.isArray(summaryRes.data.data)
          ? summaryRes.data.data
          : []
      );

      // Payment history response
      setPayments(
        Array.isArray(paymentRes.data.data)
          ? paymentRes.data.data
          : []
      );
    } catch (err) {
      console.error("My Fees Error:", err);

      showError(
        err.response?.data?.message ||
          "Unable to load your fee details."
      );
    } finally {
      setLoading(false);
    }
  };

  // Calculate totals from the actual summary response
  const totalFees = feeDetails.reduce(
    (total, item) => total + Number(item.totalFee || 0),
    0
  );

  const totalPaid = feeDetails.reduce(
    (total, item) => total + Number(item.paidAmount || 0),
    0
  );

  const totalBalance = feeDetails.reduce(
    (total, item) => total + Number(item.balance || 0),
    0
  );

  const getStatus = (balance, paid) => {
    if (Number(balance) <= 0) return "Paid";
    if (Number(paid) > 0) return "Partial";
    return "Pending";
  };

  if (loading) {
    return (
      <Layout>
        <div className="my-fees-page">
          <PageTitle title="My Fees" />
          <div className="my-fees-loading">
            Loading your fee details...
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="my-fees-page">
        <PageTitle title="My Fees" />
         <button
  type="button"
  className="btn btn-outline-primary mb-3"
  onClick={fetchMyFees}
>
  <i className="bi bi-arrow-clockwise"></i> Refresh Fee Details
</button>l;
        
          <>
            {/* STUDENT INFORMATION */}
            {student && (
              <div className="my-fees-student-card">
                <h3>Student Information</h3>

                <div className="my-fees-student-grid">
                  <div>
                    <span>Student Name</span>
                    <strong>
                      {student.firstName} {student.lastName}
                    </strong>
                  </div>

                  <div>
                    <span>Class & Section</span>
                    <strong>
                      {student.currentClass} - {student.section}
                    </strong>
                  </div>
                </div>
              </div>
            )}

            {/* SUMMARY CARDS */}
            <div className="my-fees-summary">
              <div className="my-fees-card">
                <div className="my-fees-card-icon total-icon">
                  <i className="bi bi-cash-stack"></i>
                </div>

                <div>
                  <p>Total Fees</p>
                  <h3>{formatCurrency(totalFees)}</h3>
                </div>
              </div>

              <div className="my-fees-card">
                <div className="my-fees-card-icon discount-icon">
                  <i className="bi bi-percent"></i>
                </div>

                <div>
                  <p>Total Discount</p>
                  <h3>—</h3>
                </div>
              </div>

              <div className="my-fees-card">
                <div className="my-fees-card-icon paid-icon">
                  <i className="bi bi-check-circle"></i>
                </div>

                <div>
                  <p>Total Paid</p>
                  <h3>{formatCurrency(totalPaid)}</h3>
                </div>
              </div>

              <div className="my-fees-card">
                <div className="my-fees-card-icon due-icon">
                  <i className="bi bi-exclamation-circle"></i>
                </div>

                <div>
                  <p>Outstanding Balance</p>
                  <h3>{formatCurrency(totalBalance)}</h3>
                </div>
              </div>
            </div>

            {/* FEE DETAILS */}
            <div className="my-fees-section">
              <h3 className="my-fees-section-title">
                <i className="bi bi-receipt"></i>
                My Fee Details
              </h3>

              <div className="my-fees-table-wrapper">
                <table className="my-fees-table">
                  <thead>
                    <tr>
                      <th>Sl.No</th>
                      <th>Fee Type</th>
                      <th>Standard Fee</th>
                      <th>Total Paid</th>
                      <th>Outstanding Balance</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {feeDetails.length > 0 ? (
                      feeDetails.map((item, index) => {
                        const status = getStatus(
                          item.balance,
                          item.paidAmount
                        );

                        return (
                          <tr key={item.feeType || index}>
                            <td>{index + 1}</td>
                            <td>{item.feeType}</td>
                            <td>
                              {formatCurrency(item.totalFee)}
                            </td>
                            <td>
                              {formatCurrency(item.paidAmount)}
                            </td>
                            <td>
                              <strong
                                className={
                                  Number(item.balance) > 0
                                    ? "my-fees-balance-due"
                                    : "my-fees-balance-paid"
                                }
                              >
                                {formatCurrency(item.balance)}
                              </strong>
                            </td>
                            <td>
                              <span
                                className={`my-fees-status ${status.toLowerCase()}`}
                              >
                                {status}
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan="6" className="my-fees-empty">
                          No fee details found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* PAYMENT HISTORY */}
            <div className="my-fees-section">
              <h3 className="my-fees-section-title">
                <i className="bi bi-clock-history"></i>
                Payment History
              </h3>

              <div className="my-fees-table-wrapper">
                <table className="my-fees-table">
                  <thead>
                    <tr>
                      <th>Sl.No</th>
                      <th>Receipt Number</th>
                      <th>Fee Type</th>
                      <th>Amount Paid</th>
                      <th>Payment Method</th>
                      <th>Payment Date</th>
                    </tr>
                  </thead>

                  <tbody>
                    {payments.length > 0 ? (
                      payments.map((payment, index) => (
                        <tr key={payment._id || index}>
                          <td>{index + 1}</td>
                          <td>
                            {payment.receiptNumber || "-"}
                          </td>
                          <td>{payment.feeType || "-"}</td>
                          <td>
                            {formatCurrency(payment.amount)}
                          </td>
                          <td>
                            {payment.paymentMethod || "-"}
                          </td>
                          <td>
                            {payment.paymentDate
                              ? new Date(
                                  payment.paymentDate
                                ).toLocaleDateString("en-IN")
                              : "-"}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="my-fees-empty">
                          No payment history available.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        
      </div>
    </Layout>
  );
}

export default MyFees;
