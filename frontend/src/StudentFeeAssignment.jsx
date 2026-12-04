import React, { useEffect, useState } from "react";
import api from "./utils/api";
import Layout from "./components/Layout";
import "./StudentFeeAssignment.css";
import PageTitle from "./components/PageTitle";
import {
  showSuccess,
  showError,
  showWarning,
} from "./utils/toast";

const STUDENTS_API = "http://localhost:5000/api/students";
const CLASSES_API = "http://localhost:5000/api/classes";
const FEES_API = "http://localhost:5000/api/fees-structures";
const ASSIGNMENTS_API = "http://localhost:5000/api/student-fee-assignments";

const FEE_TYPES = [
  "Tuition Fee",
  "Exam Fee",
  "Transport Fee",
];

const normalizeClassName = (value) =>
  String(value || "")
    .trim()
    .replace(/^class\s+/i, "")
    .trim()
    .toLowerCase();

const getClassLabel = (value) => {
  const normalized = String(value || "").trim();

  if (/^class\s+/i.test(normalized)) {
    return normalized.replace(/^class\s+/i, "Class ");
  }

  return `Class ${normalized}`;
};

const getFullName = (student) =>
  [
    student.firstName,
    student.middleName,
    student.lastName,
  ]
    .filter(Boolean)
    .join(" ");

const StudentFeeAssignment = () => {
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [sections, setSections] = useState([]);
  const [feeTypes, setFeeTypes] = useState([]);

  const [formData, setFormData] = useState({
    academicYear: "2026-27",
    className: "",
    section: "",
    student: "",
    feeType: "",
    discountAmount: "0",
    discountReason: "",
    dueDate: "",
  });

  const [standardAmount, setStandardAmount] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  

  // Load classes when the page opens
  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      setLoading(true);

      const response = await api.get(CLASSES_API);

      const result = Array.isArray(response.data)
        ? response.data
        : response.data.data;

      setClasses(Array.isArray(result) ? result : []);
    } catch (err) {
  console.error("Error loading classes:", err);

  showError(
    err.response?.data?.message ||
      "Unable to load classes. Check your backend."
  );
} finally {
      setLoading(false);
    }
  };

  // Extract available sections for the selected class
  const handleClassChange = (e) => {
    const selectedClassName = e.target.value;

    const selectedClass = classes.find(
      (item) =>
        normalizeClassName(item.className) ===
        normalizeClassName(selectedClassName)
    );

    let availableSections = [];

    if (selectedClass?.section) {
      availableSections = Array.isArray(selectedClass.section)
        ? selectedClass.section
        : String(selectedClass.section)
            .split(",")
            .map((section) => section.trim())
            .filter(Boolean);
    }

    availableSections = [
      ...new Set(availableSections),
    ];

    setSections(availableSections);
    setStudents([]);
    setFeeTypes([]);
    setStandardAmount(null);
    

    setFormData((previous) => ({
      ...previous,
      className: selectedClassName,
      section: "",
      student: "",
      feeType: "",
    }));
  };

  // Load students and fee types for the selected class and section
  const handleSectionChange = async (e) => {
    const selectedSection = e.target.value;

    setStudents([]);
    setFeeTypes([]);
    setStandardAmount(null);
    

    setFormData((previous) => ({
      ...previous,
      section: selectedSection,
      student: "",
      feeType: "",
    }));

    if (!formData.className || !selectedSection) {
      return;
    }

    try {
      setLoading(true);

      const [studentsResponse, feesResponse] = await Promise.all([
        api.get(STUDENTS_API),
        api.get(FEES_API),
      ]);

      const studentResult = Array.isArray(studentsResponse.data)
        ? studentsResponse.data
        : studentsResponse.data.data;

      const feeResult = Array.isArray(feesResponse.data)
        ? feesResponse.data
        : feesResponse.data.data;

      const allStudents = Array.isArray(studentResult)
        ? studentResult
        : [];

      const allFees = Array.isArray(feeResult)
        ? feeResult
        : [];

      const filteredStudents = allStudents.filter(
        (student) =>
          normalizeClassName(student.currentClass) ===
            normalizeClassName(formData.className) &&
          String(student.section || "").trim() ===
            selectedSection
      );

      setStudents(filteredStudents);

      const matchingFees = allFees.filter(
        (fee) =>
          normalizeClassName(fee.className) ===
            normalizeClassName(formData.className) &&
          String(fee.section || "").trim() ===
            selectedSection
      );

      const availableFeeTypes = FEE_TYPES.filter((type) =>
        matchingFees.some((fee) => fee.feeType === type)
      );

      setFeeTypes(availableFeeTypes);

      if (filteredStudents.length === 0) {
        showWarning("No students found for this class and section.");
      } else if (availableFeeTypes.length === 0) {
        showWarning(
          "No fee structures found for this class and section. Add them in Fees Structure first."
        );
      }
    } catch (err) {
      console.error("Error loading students and fees:", err);
      showError(
        err.response?.data?.message ||
          "Unable to load students or fee structures."
      );
    } finally {
      setLoading(false);
    }
  };

  // Select a student
  const handleStudentChange = (e) => {
    setFormData((previous) => ({
      ...previous,
      student: e.target.value,
    }));

    setStandardAmount(null);
    
  };

  // Retrieve the selected fee amount for display
  const handleFeeTypeChange = async (e) => {
    const selectedFeeType = e.target.value;

    setFormData((previous) => ({
      ...previous,
      feeType: selectedFeeType,
    }));

    setStandardAmount(null);
    

    if (
      !selectedFeeType ||
      !formData.className ||
      !formData.section
    ) {
      return;
    }

    try {
      const response = await api.get(FEES_API);

      const result = Array.isArray(response.data)
        ? response.data
        : response.data.data;

      const allFees = Array.isArray(result) ? result : [];

      const matchingFee = allFees.find(
        (fee) =>
          normalizeClassName(fee.className) ===
            normalizeClassName(formData.className) &&
          String(fee.section || "").trim() ===
            formData.section &&
          fee.feeType === selectedFeeType
      );

      if (!matchingFee) {
        showWarning("Fee structure not found for this selection.");
        return;
      }

      setStandardAmount(Number(matchingFee.amount));
    } catch (err) {
      console.error("Error retrieving fee amount:", err);
      showError(
        err.response?.data?.message ||
          "Unable to retrieve the fee amount."
      );
    }
  };

  const discount = Number(formData.discountAmount || 0);

  const finalAmount =
    standardAmount !== null &&
    Number.isFinite(discount) &&
    discount >= 0 &&
    discount <= standardAmount
      ? standardAmount - discount
      : null;

  // Assign the selected fee to the student
  const handleSubmit = async (e) => {
  e.preventDefault();

  if (
    !formData.academicYear.trim() ||
    !formData.className ||
    !formData.section ||
    !formData.student ||
    !formData.feeType
  ) {
    showWarning("Please fill in all required fields.");
    return;
  }

  if (standardAmount === null) {
    showWarning("A valid fee amount could not be found.");
    return;
  }

  if (
    !Number.isFinite(discount) ||
    discount < 0 ||
    discount > standardAmount
  ) {
    showWarning(
      "Discount must be zero or greater and cannot exceed the fee amount."
    );
    return;
  }

  const payload = {
    student: formData.student,
    academicYear: formData.academicYear.trim(),
    feeType: formData.feeType,
    discountAmount: discount,
    discountReason: formData.discountReason.trim(),
    dueDate: formData.dueDate || undefined,
  };

  try {
    setSaving(true);

    const response = await api.post(
      ASSIGNMENTS_API,
      payload
    );

    if (response.data.success) {
      showSuccess(
        response.data.message ||
          "Fee assigned to student successfully!"
      );

      setFormData((previous) => ({
        ...previous,
        student: "",
        feeType: "",
        discountAmount: "0",
        discountReason: "",
        dueDate: "",
      }));

      setStandardAmount(null);
    } else {
      showError(
        response.data.message || "Unable to assign fee."
      );
    }
  } catch (err) {
    console.error(
      "Error assigning fee:",
      err.response?.data || err
    );

    showError(
      err.response?.data?.message ||
        "Unable to assign fee. Check the backend."
    );
  } finally {
    setSaving(false);
  }
};
  return (
    <Layout>
      <div className="student-fee-assignment-page">
        {/* <div className="assignment-page-header">
          <div>
            <h2>Student Fee Assignment</h2>
            <p>
              Assign class fees to individual students and apply discounts.
            </p>
          </div>
        </div> */}
        <PageTitle
  section="Fees Structure"
  title="Student Fee Assignment"
/>

        

        {loading && (
          <div className="alert alert-info">
            Loading data...
          </div>
        )}

        <div className="assignment-card">
          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">
                  Academic Year *
                </label>

                <select
                  className="form-select"
                  value={formData.academicYear}
                  onChange={(e) =>
                    setFormData((previous) => ({
                      ...previous,
                      academicYear: e.target.value,
                    }))
                  }
                  required
                >
                  <option value="2026-27">2026-27</option>
                  <option value="2027-28">2027-28</option>
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label">
                  Class *
                </label>

                <select
                  className="form-select"
                  value={formData.className}
                  onChange={handleClassChange}
                  required
                >
                  <option value="">Select Class</option>

                  {[
                    ...new Map(
                      classes.map((item) => [
                        normalizeClassName(item.className),
                        item,
                      ])
                    ).values(),
                  ].map((item) => (
                    <option
                      key={normalizeClassName(item.className)}
                      value={item.className}
                    >
                      {getClassLabel(item.className)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label">
                  Section *
                </label>

                <select
                  className="form-select"
                  value={formData.section}
                  onChange={handleSectionChange}
                  disabled={!formData.className}
                  required
                >
                  <option value="">Select Section</option>

                  {sections.map((section) => (
                    <option key={section} value={section}>
                      {section}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label">
                  Student *
                </label>

                <select
                  className="form-select"
                  value={formData.student}
                  onChange={handleStudentChange}
                  disabled={!formData.section || students.length === 0}
                  required
                >
                  <option value="">Select Student</option>

                  {students.map((student) => (
                    <option
                      key={student._id}
                      value={student._id}
                    >
                      {getFullName(student)} (
                      {student.studentId || "No Admission ID"})
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label">
                  Fee Type *
                </label>

                <select
                  className="form-select"
                  value={formData.feeType}
                  onChange={handleFeeTypeChange}
                  disabled={!formData.student || feeTypes.length === 0}
                  required
                >
                  <option value="">Select Fee Type</option>

                  {feeTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label">
                  Standard Fee (₹)
                </label>

                <input
                  className="form-control"
                  type="number"
                  value={standardAmount ?? ""}
                  readOnly
                  placeholder="Select a fee type"
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">
                  Discount Amount (₹)
                </label>

                <input
                  className="form-control"
                  type="number"
                  min="0"
                  max={standardAmount ?? undefined}
                  step="0.01"
                  value={formData.discountAmount}
                  onChange={(e) =>
                    setFormData((previous) => ({
                      ...previous,
                      discountAmount: e.target.value,
                    }))
                  }
                  disabled={standardAmount === null}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">
                  Final Fee (₹)
                </label>

                <input
                  className="form-control"
                  type="number"
                  value={finalAmount ?? ""}
                  readOnly
                  placeholder="Calculated automatically"
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">
                  Discount Reason
                </label>

                <input
                  className="form-control"
                  type="text"
                  value={formData.discountReason}
                  onChange={(e) =>
                    setFormData((previous) => ({
                      ...previous,
                      discountReason: e.target.value,
                    }))
                  }
                  placeholder="Scholarship, concession, etc."
                  disabled={standardAmount === null}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">
                  Due Date
                </label>

                <input
                  className="form-control"
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) =>
                    setFormData((previous) => ({
                      ...previous,
                      dueDate: e.target.value,
                    }))
                  }
                />
              </div>
            </div>

            <div className="assignment-form-actions">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={
                  saving ||
                  loading ||
                  standardAmount === null ||
                  finalAmount === null
                }
              >
                {saving ? "Assigning..." : "Assign Fee"}
              </button>

              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setFormData({
                    academicYear: "2026-27",
                    className: "",
                    section: "",
                    student: "",
                    feeType: "",
                    discountAmount: "0",
                    discountReason: "",
                    dueDate: "",
                  });

                  setSections([]);
                  setStudents([]);
                  setFeeTypes([]);
                  setStandardAmount(null);
                
                }}
              >
                Reset
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default StudentFeeAssignment;