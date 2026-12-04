// import React, { useState } from "react";
// import Layout from "./components/Layout";
// import "./StudentAdmission.css";
// import api from "./utils/api";
// import PageTitle from "./components/PageTitle";
// import {
//   showSuccess,
//   showError,
//   showWarning,
// } from "./utils/toast";

// function StudentAdmission() {

//   const [step, setStep] = useState(1);

//   const [formData, setFormData] = useState({
//     studentId: "",
//     firstName: "",
//     middleName: "",
//     lastName: "",
//     dob: "",
//     gender: "",
//     nationality: "",
//     blood: "",
//     religion: "",
//     category: "",
//     studentPhoto: "",

//     state: "",
//     city: "",
//     email: "",
//     fatherName: "",
//     motherName: "",
//     parentsContact: "",
//     phone: "",
//     address: "",

//     admissionDate: "",
//     rollNumber: "",
//     academicYear: "",
//     previousSchool: "",
//     currentClass: "",
//     section: "",
//     transferCertificate: ""
//   });
// const handleChange = (e) => {
//   const { name, value, files, type } = e.target;

//   setFormData((prev) => ({
//     ...prev,
//     [name]: type === "file" ? files[0] || null : value,
//   }));
// };
 

//   const nextStep = () => {

//     if (step < 3) {
//       setStep(step + 1);
//     }

//   };

//   const previousStep = () => {

//     if (step > 1) {
//       setStep(step - 1);
//     }

//   };

//   const handleSubmit = async (e) => {
//   e.preventDefault();

//   try {
//     const payload = new FormData();

//     Object.entries(formData).forEach(([key, value]) => {
//       if (value !== null && value !== undefined && value !== "") {
//         payload.append(key, value);
//       }
//     });

//     const response = await api.post(
//       "/students",
//       payload,
//       {
//         headers: {
//           "Content-Type": "multipart/form-data",
//         },
//       }
//     );

//     showSuccess(
//       response.data.message || "Student added successfully!"
//     );

//     console.log("Student Added:", response.data);

//   } catch (error) {
//     console.error("Add Student Error:", error);

//     showError(
//       error.response?.data?.message ||
//         "Failed to add student. Please try again."
//     );
//   }
// };
 

//   return (
//     <Layout>

//     <div className="dashboard-container">

//       {/* Existing Sidebar */}
      

//       <main className="main-content">

//         {/* Existing Topbar */}
        

//         {/* Page Header */}
//         {/* <div className="page-title">

//             <div className="page-title-left">

//               <i className="bi bi-grid-1x2-fill"></i>

//               <span>Students</span>

//               <i className="bi bi-chevron-right"></i>

//               <strong>student admission</strong>

//             </div>

//           </div> */}

//           {/* <div className="student-page-title">
//           <div className="student-page-title-left">
//             <i className="bi bi-grid-1x2-fill"></i>

//             <span>Student</span>

//             <span className="student-title-slash">/</span>

//             <strong>Student Admission</strong>
//           </div>
//         </div> */}
//         <PageTitle
//   section="Student"
//   title="Student Admission"
// />

//           {/* ADD NEW BUTTON */}

          

        

//         {/* Progress */}
//         <div className="admission-progress">

//           <div
//             className={`progress-step ${
//               step >= 1 ? "active" : ""
//             }`}
//           >
//             Step 1 of 3
//           </div>

//         </div>

//         <form onSubmit={handleSubmit}>

//           {/* STEP 1 */}

//           {step === 1 && (

//             <div className="form-card">

//               <div className="form-card-header">
//                 Personal Information
//               </div>

//               <div className="p-4">

//                 <div className="row g-4">

//                   <FormInput
//                     label="Student ID / Admission Number"
//                     name="studentId"
//                     value={formData.studentId}
//                     onChange={handleChange}
//                     required
//                   />

//                   <FormInput
//                     label="First Name"
//                     name="firstName"
//                     value={formData.firstName}
//                     onChange={handleChange}
//                     required
//                   />

//                   <FormInput
//                     label="Middle Name"
//                     name="middleName"
//                     value={formData.middleName}
//                     onChange={handleChange}
//                   />

//                   <FormInput
//                     label="Last Name"
//                     name="lastName"
//                     value={formData.lastName}
//                     onChange={handleChange}
//                   />

//                   <FormInput
//                     label="Date of Birth"
//                     name="dob"
//                     type="date"
//                     value={formData.dob}
//                     onChange={handleChange}
//                   />

//                   <FormSelect
//                     label="Gender"
//                     name="gender"
//                     value={formData.gender}
//                     onChange={handleChange}
//                     options={[
//                       "Male",
//                       "Female",
//                       "Other"
//                     ]}
//                   />

//                   <FormInput
//                     label="Nationality"
//                     name="nationality"
//                     value={formData.nationality}
//                     onChange={handleChange}
//                   />

//                   <FormSelect
//                     label="Blood"
//                     name="blood"
//                     value={formData.blood}
//                     onChange={handleChange}
//                     options={[
//                       "A+",
//                       "A-",
//                       "B+",
//                       "B-",
//                       "AB+",
//                       "AB-",
//                       "O+",
//                       "O-"
//                     ]}
//                   />

//                   <FormInput
//                     label="Religion"
//                     name="religion"
//                     value={formData.religion}
//                     onChange={handleChange}
//                   />

//                   <FormInput
//                     label="Category (General/SC/ST/OBC/etc.)"
//                     name="category"
//                     value={formData.category}
//                     onChange={handleChange}
//                   />

//                   <FormInput
//                     label="Student Photo"
//                     name="studentPhoto"
//                     type="file"
//                     onChange={handleChange}
//                   />

//                 </div>

//                 <div className="form-buttons">

//                   <button
//                     type="button"
//                     className="btn btn-primary"
//                     onClick={nextStep}
//                   >
//                     Next
//                   </button>

//                 </div>

//               </div>

//             </div>

//           )}

//           {/* STEP 2 */}

//           {step === 2 && (

//             <div className="form-card">

//               <div className="form-card-header">
//                 Contact Information
//               </div>

//               <div className="p-4">

//                 <div className="row g-4">

//                   <FormInput
//                     label="State"
//                     name="state"
//                     value={formData.state}
//                     onChange={handleChange}
//                   />

//                   <FormInput
//                     label="City"
//                     name="city"
//                     value={formData.city}
//                     onChange={handleChange}
//                   />

//                   <FormInput
//                     label="Email"
//                     name="email"
//                     type="email"
//                     value={formData.email}
//                     onChange={handleChange}
//                   />

//                   <FormInput
//                     label="Father's Name"
//                     name="fatherName"
//                     value={formData.fatherName}
//                     onChange={handleChange}
//                   />

//                   <FormInput
//                     label="Mother's Name"
//                     name="motherName"
//                     value={formData.motherName}
//                     onChange={handleChange}
//                   />

//                   <FormInput
//                     label="Parent's Contact Number"
//                     name="parentsContact"
//                     value={formData.parentsContact}
//                     onChange={handleChange}
//                   />

//                   <FormInput
//                     label="Phone Number"
//                     name="phone"
//                     value={formData.phone}
//                     onChange={handleChange}
//                     required
//                   />

//                   <div className="col-12">

//                     <label className="form-label">
//                       Address <span>*</span>
//                     </label>

//                     <textarea
//                       className="form-control custom-input"
//                       name="address"
//                       rows="4"
//                       value={formData.address}
//                       onChange={handleChange}
//                     />

//                   </div>

//                 </div>

//                 <div className="form-buttons">

//                   <button
//                     type="button"
//                     className="btn btn-secondary"
//                     onClick={previousStep}
//                   >
//                     Previous
//                   </button>

//                   <button
//                     type="button"
//                     className="btn btn-primary"
//                     onClick={nextStep}
//                   >
//                     Next
//                   </button>

//                 </div>

//               </div>

//             </div>

//           )}

//           {/* STEP 3 */}

//           {step === 3 && (

//             <div className="form-card">

//               <div className="form-card-header">
//                 Academic Information
//               </div>

//               <div className="p-4">

//                 <div className="row g-4">

//                   <FormInput
//                     label="Admission Date"
//                     name="admissionDate"
//                     type="date"
//                     value={formData.admissionDate}
//                     onChange={handleChange}
//                   />

//                   <FormInput
//                     label="Roll Number"
//                     name="rollNumber"
//                     value={formData.rollNumber}
//                     onChange={handleChange}
//                     required
//                   />

//                   <FormInput
//                     label="Academic Year"
//                     name="academicYear"
//                     value={formData.academicYear}
//                     onChange={handleChange}
//                   />

//                   <FormInput
//                     label="Previous School (if any)"
//                     name="previousSchool"
//                     value={formData.previousSchool}
//                     onChange={handleChange}
//                   />

//                   <FormInput
//                     label="Current Class"
//                     name="currentClass"
//                     value={formData.currentClass}
//                     onChange={handleChange}
//                   />

//                   <FormInput
//                     label="Section"
//                     name="section"
//                     value={formData.section}
//                     onChange={handleChange}
//                   />

//                   <FormInput
//                     label="Transfer Certificate"
//                     name="transferCertificate"
//                     type="file"
//                     onChange={handleChange}
//                   />

//                 </div>

//                 <div className="form-buttons">

//                   <button
//                     type="button"
//                     className="btn btn-secondary"
//                     onClick={previousStep}
//                   >
//                     Previous
//                   </button>

//                   <button
//                     type="submit"
//                     className="btn btn-success"
//                   >
//                     Submit
//                   </button>

//                 </div>

//               </div>

//             </div>

//           )}

//         </form>

//       </main>

//     </div>
//     </Layout>

//   );
// }


// /* Reusable input */

// function FormInput({
//   label,
//   name,
//   type = "text",
//   value,
//   onChange,
//   required
// }) {

//   return (

//     <div className="col-lg-4 col-md-6">

//       <label className="form-label">

//         {label}

//         {required && <span> *</span>}

//       </label>

//       <input
//         type={type}
//         name={name}
//         value={type === "file" ? undefined : value}
//         onChange={onChange}
//         required={required}
//         className="form-control custom-input"
//       />

//     </div>

//   );

// }


// /* Reusable select */

// function FormSelect({
//   label,
//   name,
//   value,
//   onChange,
//   options
// }) {

//   return (

//     <div className="col-lg-4 col-md-6">

//       <label className="form-label">
//         {label}
//       </label>

//       <select
//         name={name}
//         value={value}
//         onChange={onChange}
//         className="form-select custom-input"
//       >

//         <option value="">
//           Select
//         </option>

//         {options.map((option) => (

//           <option
//             key={option}
//             value={option}
//           >
//             {option}
//           </option>

//         ))}

//       </select>

//     </div>

//   );

// }

// export default StudentAdmission;


import React, { useState } from "react";
import Layout from "./components/Layout";
import "./StudentAdmission.css";
import api from "./utils/api";
import PageTitle from "./components/PageTitle";
import { useNavigate } from "react-router-dom";
import {
  showSuccess,
  showError,
  showWarning,
} from "./utils/toast";

function StudentAdmission() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    studentId: "",
    firstName: "",
    middleName: "",
    lastName: "",
    dob: "",
    gender: "",
    nationality: "",
    blood: "",
    religion: "",
    category: "",
    studentPhoto: null,

    state: "",
    city: "",
    email: "",
    fatherName: "",
    motherName: "",
    parentsContact: "",
    phone: "",
    address: "",

    admissionDate: "",
    rollNumber: "",
    academicYear: "",
    previousSchool: "",
    currentClass: "",
    section: "",
    transferCertificate: null,
  });

  const progressPercentage = (step / 3) * 100;

  const handleChange = (e) => {
    const { name, value, files, type } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "file" ? files[0] || null : value,
    }));
  };

  // Validate each page before moving forward.
  const validateStep = () => {
    if (step === 1) {
      if (!formData.studentId.trim()) {
        showWarning("Please enter Student ID / Admission Number.");
        return false;
      }

      if (!formData.firstName.trim()) {
        showWarning("Please enter First Name.");
        return false;
      }
    }

    if (step === 2) {
      if (!formData.phone.trim()) {
        showWarning("Please enter Phone Number.");
        return false;
      }

      if (!formData.address.trim()) {
        showWarning("Please enter Address.");
        return false;
      }
    }

    if (step === 3) {
      if (!formData.rollNumber.trim()) {
        showWarning("Please enter Roll Number.");
        return false;
      }

      if (!formData.currentClass.trim()) {
        showWarning("Please enter Current Class.");
        return false;
      }
    }

    return true;
  };

  const nextStep = () => {
    if (!validateStep()) return;

    if (step < 3) {
      setStep((prev) => prev + 1);
    }
  };

  const previousStep = () => {
    if (step > 1) {
      setStep((prev) => prev - 1);
    }
  };

  const handleReset = () => {
    setFormData({
      studentId: "",
      firstName: "",
      middleName: "",
      lastName: "",
      dob: "",
      gender: "",
      nationality: "",
      blood: "",
      religion: "",
      category: "",
      studentPhoto: null,

      state: "",
      city: "",
      email: "",
      fatherName: "",
      motherName: "",
      parentsContact: "",
      phone: "",
      address: "",

      admissionDate: "",
      rollNumber: "",
      academicYear: "",
      previousSchool: "",
      currentClass: "",
      section: "",
      transferCertificate: null,
    });

    setStep(1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateStep()) return;

    try {
      setIsSubmitting(true);

      const payload = new FormData();

      Object.entries(formData).forEach(([key, value]) => {
        if (value !== null && value !== undefined && value !== "") {
          payload.append(key, value);
        }
      });

      const response = await api.post("/students", payload);

      showSuccess(
        response.data.message || "Student added successfully!"
      );

      console.log("Student Added:", response.data);

      handleReset();
      navigate("/StudentList",);
    } catch (error) {
      console.error("Add Student Error:", error);

      const backendMessage = error.response?.data?.message;

      showError(
        backendMessage || "Failed to add student. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Layout>
      <div className="dashboard-container">
        <main className="main-content">

          <PageTitle
            section="Student"
            title="Student Admission"
          />

          {/* PROGRESS BAR */}
          <div
            className="admission-progress"
            role="progressbar"
            aria-valuenow={progressPercentage}
            aria-valuemin="0"
            aria-valuemax="100"
          >
            <div
              className="progress-step"
              style={{ width: `${progressPercentage}%` }}
            >
              Step {step} of 3
            </div>
          </div>

          <form onSubmit={handleSubmit}>

            {/* STEP 1: PERSONAL INFORMATION */}
            {step === 1 && (
              <div className="form-card">

                <div className="form-card-header">
                  Personal Information
                </div>

                <div className="p-4">
                  <div className="row g-4">

                    <FormInput
                      label="Student ID / Admission Number"
                      name="studentId"
                      value={formData.studentId}
                      onChange={handleChange}
                      required
                    />

                    <FormInput
                      label="First Name"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      required
                    />

                    <FormInput
                      label="Middle Name"
                      name="middleName"
                      value={formData.middleName}
                      onChange={handleChange}
                    />

                    <FormInput
                      label="Last Name"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                    />

                    <FormInput
                      label="Date of Birth"
                      name="dob"
                      type="date"
                      value={formData.dob}
                      onChange={handleChange}
                    />

                    <FormSelect
                      label="Gender"
                      name="gender"
                      value={formData.gender}
                      onChange={handleChange}
                      options={["Male", "Female", "Other"]}
                    />

                    <FormInput
                      label="Nationality"
                      name="nationality"
                      value={formData.nationality}
                      onChange={handleChange}
                    />

                    <FormSelect
                      label="Blood"
                      name="blood"
                      value={formData.blood}
                      onChange={handleChange}
                      options={[
                        "A+", "A-", "B+", "B-",
                        "AB+", "AB-", "O+", "O-"
                      ]}
                    />

                    <FormInput
                      label="Religion"
                      name="religion"
                      value={formData.religion}
                      onChange={handleChange}
                    />

                    <FormInput
                      label="Category (General/SC/ST/OBC/etc.)"
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                    />

                    <FormInput
                      label="Student Photo"
                      name="studentPhoto"
                      type="file"
                      onChange={handleChange}
                    />

                  </div>

                  <div className="form-buttons">
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={nextStep}
                    >
                      Next
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: CONTACT INFORMATION */}
            {step === 2 && (
              <div className="form-card">

                <div className="form-card-header">
                  Contact Information
                </div>

                <div className="p-4">
                  <div className="row g-4">

                    <FormInput
                      label="State"
                      name="state"
                      value={formData.state}
                      onChange={handleChange}
                    />

                    <FormInput
                      label="City"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                    />

                    <FormInput
                      label="Email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                    />

                    <FormInput
                      label="Father's Name"
                      name="fatherName"
                      value={formData.fatherName}
                      onChange={handleChange}
                    />

                    <FormInput
                      label="Mother's Name"
                      name="motherName"
                      value={formData.motherName}
                      onChange={handleChange}
                    />

                    <FormInput
                      label="Parent's Contact Number"
                      name="parentsContact"
                      value={formData.parentsContact}
                      onChange={handleChange}
                    />

                    <FormInput
                      label="Phone Number"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                    />

                    <div className="col-12">
                      <label className="form-label">
                        Address <span>*</span>
                      </label>

                      <textarea
                        className="form-control custom-input"
                        name="address"
                        rows="4"
                        value={formData.address}
                        onChange={handleChange}
                        required
                      />
                    </div>

                  </div>

                  <div className="form-buttons">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={previousStep}
                    >
                      Previous
                    </button>

                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={nextStep}
                    >
                      Next
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: ACADEMIC INFORMATION */}
            {step === 3 && (
              <div className="form-card">

                <div className="form-card-header">
                  Academic Information
                </div>

                <div className="p-4">
                  <div className="row g-4">

                    <FormInput
                      label="Admission Date"
                      name="admissionDate"
                      type="date"
                      value={formData.admissionDate}
                      onChange={handleChange}
                    />

                    <FormInput
                      label="Roll Number"
                      name="rollNumber"
                      value={formData.rollNumber}
                      onChange={handleChange}
                      required
                    />

                    <FormInput
                      label="Academic Year"
                      name="academicYear"
                      value={formData.academicYear}
                      onChange={handleChange}
                    />

                    <FormInput
                      label="Previous School (if any)"
                      name="previousSchool"
                      value={formData.previousSchool}
                      onChange={handleChange}
                    />

                    <FormInput
                      label="Current Class"
                      name="currentClass"
                      value={formData.currentClass}
                      onChange={handleChange}
                      required
                    />

                    <FormInput
                      label="Section"
                      name="section"
                      value={formData.section}
                      onChange={handleChange}
                    />

                    <FormInput
                      label="Transfer Certificate"
                      name="transferCertificate"
                      type="file"
                      onChange={handleChange}
                    />

                  </div>

                  <div className="form-buttons">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={previousStep}
                      disabled={isSubmitting}
                    >
                      Previous
                    </button>

                    <button
                      type="submit"
                      className="btn btn-success"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? "Submitting..." : "Submit"}
                    </button>
                  </div>
                </div>
              </div>
            )}

          </form>
        </main>
      </div>
    </Layout>
  );
}

/* REUSABLE INPUT */

function FormInput({
  label,
  name,
  type = "text",
  value,
  onChange,
  required
}) {
  return (
    <div className="col-lg-4 col-md-6">
      <label className="form-label">
        {label}
        {required && <span> *</span>}
      </label>

      <input
        type={type}
        name={name}
        value={type === "file" ? undefined : value}
        onChange={onChange}
        required={required}
        className="form-control custom-input"
      />
    </div>
  );
}

/* REUSABLE SELECT */

function FormSelect({
  label,
  name,
  value,
  onChange,
  options
}) {
  return (
    <div className="col-lg-4 col-md-6">
      <label className="form-label">
        {label}
      </label>

      <select
        name={name}
        value={value}
        onChange={onChange}
        className="form-select custom-input"
      >
        <option value="">Select</option>

        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

export default StudentAdmission;
