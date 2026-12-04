import React, { useState } from "react";
import Layout from "./components/Layout";
import "./addEmployee.css";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import PageTitle from "./components/PageTitle";
import { showSuccess, showError } from "./utils/toast";

function AddEmployee() {
  const navigate = useNavigate();
  const [photoPreview, setPhotoPreview] = useState("");
  const [formData, setFormData] = useState({
    employeeId:"",
    name: "",
    role: "",
    contact: "",
    dateOfJoining: "",
    monthlySalary: "",
    employeePhoto: null,

    nationalId: "",
    gender: "",
    email: "",
    dateOfBirth: "",
    bloodGroup: "",
    fatherOrHusbandName: "",
    experience: "",
    highestQualification: "",
    address: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleReset = () => {
    setFormData({
      employeeId:"",
      name: "",
      role: "",
      contact: "",
      dateOfJoining: "",
      monthlySalary: "",
      employeePhoto: null,

      nationalId: "",
      gender: "",
      email: "",
      dateOfBirth: "",
      bloodGroup: "",
      fatherOrHusbandName: "",
      experience: "",
      highestQualification: "",
      address: "",
    });
    setPhotoPreview("");
  };
  

  const handlePhotoChange = (e) => {
  const file = e.target.files[0];

  if (!file) return;

  setFormData((prev) => ({
    ...prev,
    employeePhoto: file,
  }));

  setPhotoPreview(URL.createObjectURL(file));
};

  

const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    // Get JWT token from localStorage
    const token = localStorage.getItem("token");

    if (!token) {
      showSuccess("Your login session has expired. Please log in again.");
      return;
    }

    const data = new FormData();

    Object.entries(formData).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        data.append(key, value);
      }
    });

    const response = await axios.post(
      "http://localhost:5000/api/employees",
      data,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (response.data.success) {
      showSuccess("Employee added successfully!");

      handleReset();
      setPhotoPreview("");
    }
    navigate("/viewAllEmployee");
  } catch (error) {
    console.error(
      "Error adding employee:",
      error.response?.data || error.message
    );

    showError(
      error.response?.data?.message ||
      "Failed to add employee"
    );
  }
};



  return (
    <Layout>
      <div className="add-employee-page">

        
        <PageTitle
  section="Employee"
  title="Add Employee"
/>

        {/* FORM CARD */}
        <div className="employee-form-wrapper">
          <div className="employee-form-card">

            <h2 className="employee-form-heading">
              Employee Form
            </h2>

            <form onSubmit={handleSubmit}>

              {/* ================= BASIC INFORMATION ================= */}
              <div className="employee-section">
                <h4>Basic Information</h4>

                <div className="employee-grid">

                   <div className="employee-field">
                    <label htmlFor="employeeId">
                      Employee ID <span>*</span>
                    </label>

                    <input
                    id="employeeId"
                      type="text"
                      name="employeeId"
                      value={formData.employeeId}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  {/* Name */}
                  <div className="employee-field">
                    <label>
                      Name <span>*</span>
                    </label>

                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  {/* Role */}
                  <div className="employee-field">
                    <label>
                      Role <span>*</span>
                    </label>

                    <select
                      name="role"
                      value={formData.role}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select</option>
                      <option value="Teacher">Teacher</option>
                      <option value="Admin">Principal</option>
                      <option value="Accountant">Accountant</option>
                      <option value="Librarian">Librarian</option>
                    </select>
                  </div>

                  {/* Contact */}
                  <div className="employee-field">
                    <label>Contact</label>

                    <input
                      type="text"
                      name="contact"
                      value={formData.contact}
                      onChange={handleChange}
                    />
                  </div>

                  {/* Date of Joining */}
                  <div className="employee-field">
                    <label>
                      Date of Joining <span>*</span>
                    </label>

                    <input
                      type="date"
                      name="dateOfJoining"
                      value={formData.dateOfJoining}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  {/* Monthly Salary */}
                  <div className="employee-field">
                    <label>
                      Monthly Salary <span>*</span>
                    </label>

                    <input
                      type="number"
                      name="monthlySalary"
                      value={formData.monthlySalary}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  {/* Upload Picture */}
                  <div className="employee-field">
                    <label htmlFor="employeePhoto">Upload Picture</label>

                    <input
                    id="employeePhoto"
                      type="file"
                      name="employeePhoto"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      
                    />
                    {photoPreview && (
  <img
    src={photoPreview}
    alt="Selected employee"
    width="120"
    height="120"
    style={{ objectFit: "cover", borderRadius: "8px",
        marginTop: "10px",}}
  />
)}
                  </div>

                </div>
              </div>

              {/* ================= OTHER INFORMATION ================= */}
              <div className="employee-section">
                <h4>Other Information</h4>

                <div className="employee-grid">

                  {/* National ID */}
                  <div className="employee-field">
                    <label>National ID</label>

                    <input
                      type="text"
                      name="nationalId"
                      value={formData.nationalId}
                      onChange={handleChange}
                    />
                  </div>

                  {/* Gender */}
                  <div className="employee-field">
                    <label>Gender</label>

                    <select
                      name="gender"
                      value={formData.gender}
                      onChange={handleChange}
                    >
                      <option value="">Select</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  {/* Email */}
                  <div className="employee-field">
                    <label>Email</label>

                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                    />
                  </div>

                  {/* DOB */}
                  <div className="employee-field">
                    <label>Date of Birth</label>

                    <input
                      type="date"
                      name="dateOfBirth"
                      value={formData.dateOfBirth}
                      onChange={handleChange}
                    />
                  </div>

                  {/* Blood Group */}
                  <div className="employee-field">
                    <label>Blood Group</label>

                    <select
                      name="bloodGroup"
                      value={formData.bloodGroup}
                      onChange={handleChange}
                    >
                      <option value="">Select</option>
                      <option value="A+">A+</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B-">B-</option>
                      <option value="O+">O+</option>
                      <option value="O-">O-</option>
                      <option value="AB+">AB+</option>
                      <option value="AB-">AB-</option>
                    </select>
                  </div>

                  {/* Father / Husband Name */}
                  <div className="employee-field">
                    <label>Father / Husband Name</label>

                    <input
                      type="text"
                      name="fatherOrHusbandName"
                      value={formData.fatherOrHusbandName}
                      onChange={handleChange}
                    />
                  </div>

                  {/* Experience */}
                  <div className="employee-field">
                    <label>Experience</label>

                    <input
                      type="text"
                      name="experience"
                      value={formData.experience}
                      onChange={handleChange}
                    />
                  </div>

                  {/* Highest Qualification */}
                  <div className="employee-field">
                    <label>Highest Qualification</label>

                    <input
                      type="text"
                      name="highestQualification"
                      value={formData.highestQualification}
                      onChange={handleChange}
                    />
                  </div>

                  {/* Address */}
                  <div className="employee-field">
                    <label>Address</label>

                    <textarea
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      rows="2"
                    />
                  </div>

                </div>
              </div>

              {/* BUTTONS */}
              <div className="employee-form-buttons">
                <button
                  type="button"
                  className="employee-reset-btn"
                  onClick={handleReset}
                >
                  Reset
                </button>

                <button
                  type="submit"
                  className="employee-submit-btn"
                >
                  Submit
                </button>
              </div>

            </form>

          </div>
        </div>

      </div>
    </Layout>
  );
}

export default AddEmployee;