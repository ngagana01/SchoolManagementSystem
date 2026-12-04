

import React, { useEffect, useState } from "react";
import api from "./utils/api";
import Layout from "./components/Layout";
import "./feesStracture.css";
import PageTitle from "./components/PageTitle";
import {
  showSuccess,
  showError,
  showWarning,
} from "./utils/toast";

const FEES_API = "http://localhost:5000/api/fees-structures";
const CLASSES_API = "http://localhost:5000/api/classes";

// Convert "class 5" to "5", while keeping "9" as "9".
const normalizeClassName = (value) => {
  return String(value || "")
    .trim()
    .replace(/^class\s+/i, "");
};

// Display "5" as "Class 5".
const getClassLabel = (value) => {
  const normalized = normalizeClassName(value);
  return normalized ? `Class ${normalized}` : "";
};

function FeesStructure() {
  const [formData, setFormData] = useState({
    className: "",
    section: "",
    feeType: "",
    amount: "",
  });

  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);
  const [feesList, setFeesList] = useState([]);
  const [search, setSearch] = useState("");

  const [loadingClasses, setLoadingClasses] = useState(false);
  const [loadingFees, setLoadingFees] = useState(false);
  const [saving, setSaving] = useState(false);
  

  // ==========================================
  // FETCH CLASSES FROM MONGODB
  // ==========================================
  const fetchClasses = async () => {
    try {
      setLoadingClasses(true);

      const response = await api.get(CLASSES_API);

      const classData = Array.isArray(response.data)
        ? response.data
        : response.data?.data || [];

      setClasses(classData);
    } catch (err) {
      console.error("Error fetching classes:", err);

      showError(
        err.response?.data?.message ||
        "Unable to load classes. Please check your backend."
      );
    } finally {
      setLoadingClasses(false);
    }
  };

  // ==========================================
  // FETCH SAVED FEE STRUCTURES
  // ==========================================
  const fetchFees = async () => {
    try {
      setLoadingFees(true);

      const response = await api.get(FEES_API);

      const feeData = Array.isArray(response.data)
        ? response.data
        : response.data?.data || [];

      setFeesList(feeData);
    } catch (err) {
      console.error("Error fetching fee structures:", err);

      showError(
        err.response?.data?.message ||
        "Unable to load fee structures. Please check your backend."
      );
    } finally {
      setLoadingFees(false);
    }
  };

  // Load classes and fees when the page opens.
  useEffect(() => {
    fetchClasses();
    fetchFees();
  }, []);

  // ==========================================
  // HANDLE CLASS CHANGE AND LOAD SECTIONS
  // ==========================================
  const handleClassChange = (e) => {
    const selectedClassName = e.target.value;

    // Find the actual class document.
    const selectedClass = classes.find(
      (item) =>
        normalizeClassName(item.className) ===
        selectedClassName
    );

    let availableSections = [];

    // Your Class model stores section as a string,
    // for example: section: "A".
    const sectionValue = selectedClass?.section;

    if (Array.isArray(sectionValue)) {
      availableSections = sectionValue
        .map((section) => String(section).trim())
        .filter(Boolean);
    } else if (
      typeof sectionValue === "string" &&
      sectionValue.trim()
    ) {
      availableSections = sectionValue
        .split(",")
        .map((section) => section.trim())
        .filter(Boolean);
    }

    setSections(availableSections);

    // Reset section when a different class is selected.
    setFormData((prev) => ({
      ...prev,
      className: selectedClassName,
      section: "",
    }));
  };

  // ==========================================
  // HANDLE FORM INPUT CHANGES
  // ==========================================
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ==========================================
  // SAVE FEE STRUCTURE TO MONGODB
  // ==========================================
  
const handleSubmit = async (e) => {
  e.preventDefault();

  if (
    !formData.className ||
    !formData.section ||
    !formData.feeType ||
    formData.amount === ""
  ) {
    showWarning("Please fill in all fields.");
    return;
  }

  const numericAmount = Number(formData.amount);

  if (
    !Number.isFinite(numericAmount) ||
    numericAmount <= 0
  ) {
    showWarning("Please enter an amount greater than zero.");
    return;
  }

  const feeData = {
    className: normalizeClassName(formData.className),
    section: formData.section.trim(),
    feeType: formData.feeType,
    amount: numericAmount,
  };

  console.log("Submitting fee structure:", feeData);

  try {
    setSaving(true);

    const response = await api.post(
      "http://localhost:5000/api/fees-structures",
      feeData
    );

    showSuccess(
      response.data.message ||
      "Fee structure added successfully!"
    );

    // Clear the form after successful saving.
    setFormData({
      className: "",
      section: "",
      feeType: "",
      amount: "",
    });

    setSections([]);

    // Refresh the table with saved MongoDB data.
    await fetchFees();

  } catch (err) {
    console.error(
      "Error saving fee structure:",
      err.response?.data || err
    );

    showError(
      err.response?.data?.message ||
      "Unable to save fee structure. Please check your backend."
    );
  } finally {
    setSaving(false);
  }
};
  // ==========================================
  // SEARCH FEE STRUCTURES
  // ==========================================
  const filteredFees = feesList.filter((fee) => {
    const searchText = search.trim().toLowerCase();

    return (
      String(fee.className || "")
        .toLowerCase()
        .includes(searchText) ||
      String(fee.section || "")
        .toLowerCase()
        .includes(searchText) ||
      String(fee.feeType || "")
        .toLowerCase()
        .includes(searchText) ||
      String(fee.amount ?? "")
        .toLowerCase()
        .includes(searchText)
    );
  });

  // ==========================================
  // PAGE UI
  // ==========================================
  return (
    <Layout>
      <div className="fees-structure-page">
        {/* Page Header */}
        {/* <div className="fees-page-header">
          <i className="bi bi-grid-fill"></i>
          <span>Fees Structure</span>
        </div> */}
        <PageTitle
  section="Fees Structure"
  title="Create Fees Structure"
/>

        

        {/* CREATE FEES STRUCTURE */}
        <div className="fees-form-card">
          <h3>Create Fees Structure</h3>

          <form onSubmit={handleSubmit}>
            <div className="fees-form-fields">
              {/* CLASS DROPDOWN */}
              <div className="fees-form-group">
                <label htmlFor="className">Class</label>

                <select
                  id="className"
                  name="className"
                  value={formData.className}
                  onChange={handleClassChange}
                  disabled={loadingClasses}
                  required
                >
                  <option value="">
                    {loadingClasses
                      ? "Loading Classes..."
                      : "Select Class"}
                  </option>

                  {classes.map((item) => {
                    const normalizedClass =
                      normalizeClassName(item.className);

                    return (
                      <option
                        key={item._id}
                        value={normalizedClass}
                      >
                        {getClassLabel(item.className)}
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* SECTION DROPDOWN */}
              <div className="fees-form-group">
                <label htmlFor="section">Section</label>

                <select
                  id="section"
                  name="section"
                  value={formData.section}
                  onChange={handleChange}
                  disabled={
                    !formData.className ||
                    sections.length === 0
                  }
                  required
                >
                  <option value="">Select Section</option>

                  {sections.map((section) => (
                    <option
                      key={section}
                      value={section}
                    >
                      {section}
                    </option>
                  ))}
                </select>

                {formData.className &&
                  sections.length === 0 && (
                    <small>
                      No section was found for this class.
                      Check the selected class in MongoDB.
                    </small>
                  )}
              </div>

              {/* FEE TYPE DROPDOWN */}
              <div className="fees-form-group">
                <label htmlFor="feeType">Fee Type</label>

                <select
                  id="feeType"
                  name="feeType"
                  value={formData.feeType}
                  onChange={handleChange}
                  required
                >
                  <option value="">
                    Select Fee Type
                  </option>

                  <option value="Tuition Fee">
                    Tuition Fee
                  </option>

                  <option value="Exam Fee">
                    Exam Fee
                  </option>

                  <option value="Transport Fee">
                    Transport Fee
                  </option>
                </select>
              </div>

              {/* AMOUNT INPUT */}
              <div className="fees-form-group">
                <label htmlFor="amount">Amount</label>

                <input
                  id="amount"
                  name="amount"
                  type="number"
                  min="1"
                  step="0.01"
                  placeholder="Enter amount"
                  value={formData.amount}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {/* SUBMIT BUTTON */}
            <div className="fees-submit-container">
              <button
                type="submit"
                className="fees-submit-button"
                disabled={saving || loadingClasses}
              >
                {saving ? "Saving..." : "Submit"}
              </button>
            </div>
          </form>
        </div>

        {/* SAVED FEES TABLE */}
        <div className="fees-table-card">
          <input
            className="fees-search"
            type="text"
            placeholder="Search by class, section, fee type..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <div className="table-responsive">
            <table className="table fees-table">
              <thead>
                <tr>
                  <th>Sl No</th>
                  <th>Class</th>
                  <th>Section</th>
                  <th>Fee Type</th>
                  <th>Amount</th>
                </tr>
              </thead>

              <tbody>
                {loadingFees ? (
                  <tr>
                    <td
                      colSpan="5"
                      className="fees-empty-message"
                    >
                      Loading fee structures...
                    </td>
                  </tr>
                ) : filteredFees.length === 0 ? (
                  <tr>
                    <td
                      colSpan="5"
                      className="fees-empty-message"
                    >
                      No fee records found.
                    </td>
                  </tr>
                ) : (
                  filteredFees.map((fee, index) => (
                    <tr key={fee._id || fee.id}>
                      <td>{index + 1}</td>

                      <td>
                        {getClassLabel(fee.className)}
                      </td>

                      <td>{fee.section || "—"}</td>

                      <td>{fee.feeType}</td>

                      <td>
                        ₹
                        {Number(
                          fee.amount
                        ).toLocaleString("en-IN")}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default FeesStructure;
