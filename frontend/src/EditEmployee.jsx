import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Layout from "./components/Layout";
import "./EditEmployee.css";
import PageTitle from "./components/PageTitle";
import { showSuccess, showError, showWarning } from "./utils/toast";

const API_URL = "http://localhost:5000/api/employees";

const initialFormData = {
  employeeId:"",
  name: "",
  role: "",
  contact: "",
  dateOfJoining: "",
  monthlySalary: "",
  nationalId: "",
  gender: "",
  email: "",
  dateOfBirth: "",
  bloodGroup: "",
  fatherHusbandName: "",
  experience: "",
  highestQualification: "",
  address: "",
};

function EditEmployee() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState(initialFormData);
  const [employeeId, setEmployeeId] = useState("");
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  

  // Load employee information from MongoDB through the backend
  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        setLoading(true);
        

        //const response = await axios.get(`${API_URL}/${id}`);
        const token = localStorage.getItem("token");

if (!token) {
  navigate("/login");
  return;
}

const response = await axios.get(`${API_URL}/${id}`, {
  headers: {
    Authorization: `Bearer ${token}`,
  },
});
        console.log("Employee returned by backend:", response.data);

        const employee =
          response.data.data ||
          response.data.employee ||
          response.data;

        // setEmployeeId(employee.employeeId || "");

        // Support common alternative field names
        const fullName =
          employee.name ||
          [
            employee.firstName,
            employee.middleName,
            employee.lastName,
          ]
            .filter(Boolean)
            .join(" ");

        

const values = {
  employeeId: employee.employeeId || "",
  name: employee.name || "",
  role: employee.role || "",
  contact: employee.contact || "",

  dateOfJoining: employee.dateOfJoining
    ? String(employee.dateOfJoining).substring(0, 10)
    : "",

  monthlySalary: employee.monthlySalary ?? "",
  nationalId: employee.nationalId || "",
  gender: employee.gender || "",
  email: employee.email || "",

  dateOfBirth: employee.dateOfBirth
    ? String(employee.dateOfBirth).substring(0, 10)
    : "",

  bloodGroup: employee.bloodGroup || "",

  // Database field name -> Edit form field name
  fatherHusbandName: employee.fatherOrHusbandName || "",

  experience: employee.experience ?? "",
  highestQualification: employee.highestQualification || "",
  address: employee.address || "",
};

setFormData(values);
console.log("Mapped form values:", values);


        const image =
  employee.employeePhoto ||
  employee.employeePicture ||
  employee.profilePicture ||
  employee.photo ||
  "";

        if (image) {
          setPreview(
            image.startsWith("http")
              ? image
              : `http://localhost:5000${image}`
          );
        }
      } catch (err) {
  console.error(
    "Fetch Employee Error:",
    err.response?.data || err
  );

  showError(
    err.response?.data?.message ||
    "Unable to load employee details. Please check the backend."
  );
} finally {
  setLoading(false);
}
    };

    if (id) {
      fetchEmployee();
    }
  }, [id]);

  // Handle changes in text fields
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Handle employee photo selection
  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showWarning("Please select a valid image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showWarning("Image size must be 5 MB or less.");
      return;
    }

    setPhoto(file);
    setPreview(URL.createObjectURL(file));
    showSuccess("Image selected successfully.");
  };

  

  
const handleSubmit = async (event) => {
  event.preventDefault();

  setSaving(true);
  

  try {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    const data = new FormData();

    Object.entries(formData).forEach(([key, value]) => {
      if (key !== "fatherHusbandName") {
        data.append(key, value ?? "");
      }
    });

    // Match the backend Employee model field name
    data.append(
      "fatherOrHusbandName",
      formData.fatherHusbandName || ""
    );

    // Match upload.single("employeePhoto") in backend
    if (photo) {
      data.append("employeePhoto", photo);
    }

    const response = await axios.put(
      `${API_URL}/${id}`,
      data,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    showSuccess(
      response.data.message || "Employee updated successfully!"
    );

    navigate("/ViewAllEmployee");

  } catch (err) {
    console.error(
      "Update employee error:",
      err.response?.data || err.message
    );

    showError(
      err.response?.data?.message ||
      "Failed to update employee."
    );

  } finally {
    setSaving(false);
  }
};


  const renderInput = (
    label,
    name,
    type = "text",
    required = false
  ) => (
    <div className="ee-field" key={name}>
      <label htmlFor={name}>
        {label}
        {required && <span className="ee-required"> *</span>}
      </label>

      <input
        id={name}
        name={name}
        type={type}
        className="form-control"
        value={formData[name]}
        onChange={handleChange}
        required={required}
        step={type === "number" ? "any" : undefined}
      />
    </div>
  );

  if (loading) {
    return (
      <Layout>
        <div className="ee-page">Loading employee details...</div>
      </Layout>
    );
  }
  

  return (
    <Layout>
      <div className="ee-page">
        <PageTitle
  section="Employee"
  title="Edit Employee"
/>

        <h2 className="ee-title">Edit Employee Form</h2>

       

        <form className="ee-card" onSubmit={handleSubmit}>
          <h3 className="ee-section-title">
            Basic Information
          </h3>

          <div className="ee-grid">
            {renderInput("Employee ID","employeeId","text",true)}
            {renderInput("Name", "name", "text", true)}

            <div className="ee-field">
              <label htmlFor="role">
                Role <span className="ee-required">*</span>
              </label>

              <select
                id="role"
                name="role"
                className="form-select"
                value={formData.role}
                onChange={handleChange}
                required
              >
                <option value="">Select Role</option>
                <option value="Teacher">Teacher</option>
                <option value="Principal">Principal</option>
                <option value="Accountant">Accountant</option>
                <option value="Admin">Admin</option>
                <option value="Librarian">Librarian</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {renderInput("Contact", "contact", "tel", true)}
            {renderInput(
              "Date of Joining",
              "dateOfJoining",
              "date",
              true
            )}
            {renderInput(
              "Monthly Salary",
              "monthlySalary",
              "number",
              true
            )}

            <div className="ee-field">
              <label htmlFor="employeePicture">
                Employee Photo
              </label>

              <input
                id="employeePhoto"
                type="file"
                accept="image/*"
                className="form-control"
                onChange={handlePhotoChange}
              />
              
{/* {formData.employeePhoto && (
  <img
    src={
      typeof formData.employeePhoto === "string" &&
      formData.employeePhoto.startsWith("blob:")
        ? formData.employeePhoto
        : typeof formData.employeePhoto === "string"
        ? `http://localhost:5000${formData.employeePhoto}`
        : undefined
    }
    alt="Employee"
    width="120"
    height="120"
    style={{
      objectFit: "cover",
      borderRadius: "8px",
    }}
  />
)} */}


              {preview && (
                <div className="ee-preview">
                  <span>Employee Picture</span>
                  <img src={preview} alt="Employee preview" />
                </div>
              )}
            </div>
          </div>

          <h3 className="ee-section-title ee-other-title">
            Other Information
          </h3>

          <div className="ee-grid">
            {renderInput("National ID", "nationalId")}

            <div className="ee-field">
              <label htmlFor="gender">Gender</label>

              <select
                id="gender"
                name="gender"
                className="form-select"
                value={formData.gender}
                onChange={handleChange}
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {renderInput("Email", "email", "email")}
            {renderInput("Date of Birth", "dateOfBirth", "date")}
            {renderInput("Blood Group", "bloodGroup")}
            {renderInput(
              "Father / Husband Name",
              "fatherHusbandName"
            )}
            {renderInput("Experience (years)", "experience", "text")}
            {renderInput(
              "Highest Qualification",
              "highestQualification"
            )}

            <div className="ee-field">
              <label htmlFor="address">Address</label>

              <textarea
                id="address"
                name="address"
                className="form-control"
                rows="2"
                value={formData.address}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="ee-button-row">
            <button
              type="submit"
              className="ee-update-btn"
              disabled={saving}
            >
              {saving ? "Updating..." : "Update"}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
}

export default EditEmployee;