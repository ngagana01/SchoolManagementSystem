
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AddNewClass.css";
import Layout from "./components/Layout";
import PageTitle from "./components/PageTitle";
import api from "./utils/api";
import {
  showSuccess,
  showError,
  showWarning,
} from "./utils/toast";

function AddNewClass() {
  const navigate = useNavigate();

  const initialFormData = {
    className: "",
    section: "",
    boys: "0",
    girls: "0",
    totalStudents: "0",
    boysPercentage: "0",
    girlsPercentage: "0",
  };

  const [formData, setFormData] = useState(initialFormData);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleReset = () => {
    setFormData(initialFormData);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.className.trim()) {
      showWarning("Please enter class name.");
      return;
    }

    if (
      Number(formData.boys) < 0 ||
      Number(formData.girls) < 0 ||
      Number(formData.totalStudents) < 0
    ) {
      showWarning("Student numbers cannot be negative.");
      return;
    }

    if (
      Number(formData.boysPercentage) < 0 ||
      Number(formData.boysPercentage) > 100 ||
      Number(formData.girlsPercentage) < 0 ||
      Number(formData.girlsPercentage) > 100
    ) {
      showWarning("Percentages must be between 0 and 100.");
      return;
    }

    try {
      setLoading(true);

      // Use shared API helper so the JWT token is attached.
      const response = await api.post("/add-class", {
        ...formData,
        className: formData.className.trim(),
      });

      showSuccess(
        response.data?.message || "Class added successfully!"
      );

      navigate("/ViewAllClass");
    } catch (error) {
      console.error("Add class error:", error);

      if (error.response?.status === 401) {
        showError(
          "Your session is invalid or expired. Please log in again."
        );
      } else if (error.response?.status === 403) {
        showError(
          "You do not have permission to add a class."
        );
      } else {
        showError(
          error.response?.data?.message || "Failed to add class."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="add-class-page">
        <PageTitle
          section="Class"
          title="Add New Class"
        />

        <div className="form-area">
          <div className="add-class-card">

            <div className="form-card-header">
              Add New Class
            </div>

            <form
              onSubmit={handleSubmit}
              className="add-class-form"
            >
              {/* Class Name */}
              <div className="mb-4">
                <label className="form-label">
                  Class <span>*</span>
                </label>

                <input
                  type="text"
                  name="className"
                  value={formData.className}
                  onChange={handleChange}
                  className="form-control custom-input"
                  required
                />
              </div>

              {/* Section */}
              <div className="mb-4">
                <label className="form-label">
                  Section <small>(optional)</small>
                </label>

                <select
                  name="section"
                  value={formData.section}
                  onChange={handleChange}
                  className="form-select custom-input"
                >
                  <option value="">Select</option>
                  <option value="A">A</option>
                  <option value="B">B</option>
                  <option value="C">C</option>
                  <option value="D">D</option>
                </select>
              </div>

              {/* Number of Boys */}
              <div className="mb-4">
                <label className="form-label">
                  Number of Boys <span>*</span>
                </label>

                <input
                  type="number"
                  name="boys"
                  min="0"
                  value={formData.boys}
                  onChange={handleChange}
                  className="form-control custom-input"
                  required
                />
              </div>

              {/* Number of Girls */}
              <div className="mb-4">
                <label className="form-label">
                  Number of Girls <span>*</span>
                </label>

                <input
                  type="number"
                  name="girls"
                  min="0"
                  value={formData.girls}
                  onChange={handleChange}
                  className="form-control custom-input"
                  required
                />
              </div>

              {/* Total Students */}
              <div className="mb-4">
                <label className="form-label">
                  Total Students <span>*</span>
                </label>

                <input
                  type="number"
                  name="totalStudents"
                  min="0"
                  value={formData.totalStudents}
                  onChange={handleChange}
                  className="form-control custom-input"
                  required
                />
              </div>

              {/* Girls Percentage */}
              <div className="mb-4">
                <label className="form-label">
                  Girls Percentage <span>*</span>
                </label>

                <input
                  type="number"
                  name="girlsPercentage"
                  min="0"
                  max="100"
                  value={formData.girlsPercentage}
                  onChange={handleChange}
                  className="form-control custom-input"
                  required
                />
              </div>

              {/* Boys Percentage */}
              <div className="mb-4">
                <label className="form-label">
                  Boys Percentage <span>*</span>
                </label>

                <input
                  type="number"
                  name="boysPercentage"
                  min="0"
                  max="100"
                  value={formData.boysPercentage}
                  onChange={handleChange}
                  className="form-control custom-input"
                  required
                />
              </div>

              {/* Buttons */}
              <div className="form-buttons">
                <button
                  type="button"
                  className="btn reset-btn"
                  onClick={handleReset}
                  disabled={loading}
                >
                  Reset
                </button>

                <button
                  type="submit"
                  className="btn add-btn"
                  disabled={loading}
                >
                  {loading ? "Adding..." : "Add"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default AddNewClass;
