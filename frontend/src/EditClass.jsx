import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./EditClass.css";
import Layout from "./components/Layout";
import PageTitle from "./components/PageTitle";
import { showSuccess, showWarning } from "./utils/toast";

function EditClass() {
  const navigate = useNavigate();
  const { id } = useParams();

  // Existing class data
  // Later this can come from your backend using the id.
  const [formData, setFormData] = useState({
    className: "1",
    section: "A",
    teacher: "Devika",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleUpdate = (e) => {
    e.preventDefault();

    if (!formData.className.trim()) {
      showWarning("Please enter class name");
      return;
    }

    // For now, display the updated data.
    console.log("Class ID:", id);
    console.log("Updated Class:", formData);

    showSuccess("Class updated successfully!");

    // Go back to View All Class
    navigate("/viewAllClass");
  };

  return (
    <Layout>
    <div className="edit-class-page">

      {/* ================= SIDEBAR ================= */}
      

      {/* ================= MAIN CONTENT ================= */}
      <main className="main-content">

        {/* TOPBAR */}
       

        {/* ================= PAGE HEADER ================= */}
        {/* <div className="page-header">

          <div className="breadcrumb">

            <i className="bi bi-grid-1x2-fill"></i>

            <span>Class</span>

            <i className="bi bi-chevron-right"></i>

            <strong>Edit Class</strong>

          </div>

        </div> */}
<PageTitle
  section="Class"
  title="Edit Class"
/>

        {/* ================= EDIT FORM ================= */}
        <div className="form-area">

          <div className="edit-class-card">

            {/* Card title */}
            <div className="form-card-header">
              Edit Class
            </div>


            <form
              className="edit-class-form"
              onSubmit={handleUpdate}
            >

              {/* CLASS */}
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


              {/* SECTION */}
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

                  <option value="">
                    Select
                  </option>

                  <option value="A">
                    A
                  </option>

                  <option value="B">
                    B
                  </option>

                  <option value="C">
                    C
                  </option>

                  <option value="D">
                    D
                  </option>

                </select>

              </div>


              {/* TEACHER */}
              <div className="mb-4">

                <label className="form-label">
                  Section Class Teacher
                </label>

                <select
                  name="teacher"
                  value={formData.teacher}
                  onChange={handleChange}
                  className="form-select custom-input"
                >

                  <option value="">
                    Select
                  </option>

                  <option value="Devika">
                    Devika
                  </option>

                  <option value="Maria Morris">
                    Maria Morris
                  </option>

                  <option value="Morris Gradape">
                    Morris Gradape
                  </option>

                  <option value="Maria Pedraza">
                    Maria Pedraza
                  </option>

                </select>

              </div>


              {/* UPDATE BUTTON */}
              <div className="form-buttons">

                <button
                  type="submit"
                  className="btn update-btn"
                >
                  Update
                </button>

              </div>

            </form>

          </div>

        </div>

      </main>

    </div>
    </Layout>
  );
}

export default EditClass;