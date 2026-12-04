import React, { useEffect, useState } from "react";
import Layout from "./components/Layout";
import PageTitle from "./components/PageTitle";
import api from "./utils/api";
import "./MyEmployment.css";
import { showError } from "./utils/toast";

function MyEmployment() {
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  

  useEffect(() => {
    fetchMyEmployment();
  }, []);

  const fetchMyEmployment = async () => {
    try {
      setLoading(true);
      // setError("");

      const response = await api.get("/employees/my-employment");

      if (response.data.success) {
        setEmployee(response.data.data);
      } else {
        showError(
          response.data.message || "Unable to load employment details."
        );
      }
    } catch (err) {
      console.error("My employment error:", err);
      showError(
        err.response?.data?.message ||
          "Unable to load your employment details. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Not provided";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not provided";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const getPhotoUrl = (photo) => {
    if (!photo) return "";

    if (photo.startsWith("http://") || photo.startsWith("https://")) {
      return photo;
    }

    return `http://localhost:5000${
      photo.startsWith("/") ? photo : `/${photo}`
    }`;
  };

  const detailItems = [
    { label: "Employee ID", value: employee?.employeeId },
    { label: "Full Name", value: employee?.name },
    { label: "Designation", value: employee?.role },
    { label: "Email Address", value: employee?.email },
    { label: "Contact Number", value: employee?.contact },
    { label: "Date of Joining", value: formatDate(employee?.dateOfJoining) },
    { label: "Date of Birth", value: formatDate(employee?.dateOfBirth) },
    { label: "Gender", value: employee?.gender },
    { label: "Blood Group", value: employee?.bloodGroup },
    { label: "National ID", value: employee?.nationalId },
    {
      label: "Father / Husband Name",
      value: employee?.fatherOrHusbandName,
    },
    { label: "Experience", value: employee?.experience },
    {
      label: "Highest Qualification",
      value: employee?.highestQualification,
    },
    { label: "Address", value: employee?.address },
  ];

  return (
    <Layout>
      <div className="my-employment-page">
        <PageTitle title="My Employment" />

        {loading && (
          <div className="employment-message">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p>Loading your employment details...</p>
          </div>
        )}
{!loading && !employee && (
  <div className="employment-error">
    <button
      type="button"
      className="employment-retry-btn"
      onClick={fetchMyEmployment}
    >
      Try Again
    </button>
  </div>
)}
        
        {!loading &&  employee && (
          <>
            <div className="employment-profile-card">
              <div className="employment-photo">
                {employee.employeePhoto ? (
                  <img
                    src={getPhotoUrl(employee.employeePhoto)}
                    alt={employee.name || "Employee"}
                  />
                ) : (
                  <i className="bi bi-person-fill"></i>
                )}
              </div>

              <div className="employment-profile-info">
                <h2>{employee.name}</h2>
                <p>{employee.role || "Employee"}</p>
                <span className="employment-id">
                  Employee ID: {employee.employeeId}
                </span>
              </div>

              <span
                className={`employment-status ${
                  employee.isActive ? "active" : "inactive"
                }`}
              >
                {employee.isActive ? "Active" : "Inactive"}
              </span>
            </div>

            <div className="employment-section">
              <h3>
                <i className="bi bi-person-vcard"></i>
                Employment Information
              </h3>

              <div className="employment-details-grid">
                {detailItems.map((item) => (
                  <div className="employment-detail-item" key={item.label}>
                    <span>{item.label}</span>
                    <strong>{item.value || "Not provided"}</strong>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}

export default MyEmployment;