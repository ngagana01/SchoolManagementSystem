
import React from "react";
import { Link } from "react-router-dom";
import "./signup.css";

function SignUp() {
  return (
    <div className="signup-page">

      <div className="background-illustration">
        <img src="/login-illustration.png" alt="" />
      </div>

      <div className="signup-card">

        <div className="illustration-section">
          <img
            src="/login-illustration.png"
            alt="School management"
          />
        </div>

        <div className="form-section">

          <h1>Student Account</h1>

          <p>
            Online registration is currently disabled.
          </p>

          <p>
            Student login accounts are created by the school
            Admin after student admission.
          </p>

          <p>
            Please contact your school Admin to receive your
            login email and password.
          </p>

          <Link to="/login" className="SignUp-button">
            Back to Login
          </Link>

        </div>

      </div>
    </div>
  );
}

export default SignUp;
