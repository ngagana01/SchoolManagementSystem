
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import "./ForgotPassword.css";
import { showSuccess, showError, showWarning } from "./utils/toast";

const API_URL = "http://localhost:5000/api/auth";

function ForgotPassword() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  
   const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const clearMessages = () => {
  };
  const passwordStrength = () => {
  let score = 0;

  if (newPassword.length >= 8) score++;
  if (/[A-Z]/.test(newPassword)) score++;
  if (/[a-z]/.test(newPassword)) score++;
  if (/[0-9]/.test(newPassword)) score++;
  if (/[^A-Za-z0-9]/.test(newPassword)) score++;

  if (score <= 2) return "Weak";
  if (score <= 4) return "Medium";
  return "Strong";
};

  // STEP 1: SEND OTP
  const handleSendOTP = async (e) => {
    e.preventDefault();
    clearMessages();

    if (!email.trim()) {
      showWarning("Please enter your registered email address.");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        `${API_URL}/forgot-password`,
        { email: email.trim().toLowerCase() }
      );

      showSuccess(response.data.message || "OTP sent successfully.");
      setStep(2);
    } catch (err) {
      showError(
        err.response?.data?.message ||
        "Unable to send OTP. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // STEP 2: VERIFY OTP
  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    clearMessages();

    if (!/^\d{6}$/.test(otp)) {
      showWarning("Please enter a valid 6-digit OTP.");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        `${API_URL}/verify-forgot-password-otp`,
        {
          email: email.trim().toLowerCase(),
          otp,
        }
      );

      if (response.data.success && response.data.resetToken) {
        setResetToken(response.data.resetToken);
        showSuccess("OTP verified successfully.");
        setStep(3);
      }
    } catch (err) {
      showError(
        err.response?.data?.message ||
        "OTP verification failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // STEP 3: RESET PASSWORD
  const handleResetPassword = async (e) => {
    e.preventDefault();
    clearMessages();

    if (newPassword !== confirmPassword) {
      showWarning("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        `${API_URL}/reset-password`,
        {
          email: email.trim().toLowerCase(),
          resetToken,
          newPassword,
          confirmPassword,
        }
      );

      if (response.data.success) {
        showSuccess("Password reset successfully. Please log in.");
        
        navigate("/login", { replace: true });
      }
    } catch (err) {
      showError(
        err.response?.data?.message ||
        "Unable to reset password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-password-page">
      <div className="forgot-password-card">

        <div className="forgot-password-header">
          <h2>
            {step === 1 && "Forgot Password?"}
            {step === 2 && "Verify Your Email"}
            {step === 3 && "Create New Password"}
          </h2>

          <p>
            {step === 1 &&
              "Enter your registered email address to receive a verification code."}

            {step === 2 &&
              `Enter the 6-digit verification code sent to ${email}.`}

            {step === 3 &&
              "Choose a strong new password for your account."}
          </p>
        </div>

        

       

        {/* STEP 1 */}
        {step === 1 && (
          <form onSubmit={handleSendOTP}>
            <label>Email Address</label>

            <input
              type="email"
              placeholder="Enter your registered email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearMessages();
              }}
              required
            />

            <button type="submit" disabled={loading}>
              {loading ? "Sending OTP..." : "Send OTP"}
            </button>
          </form>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <form onSubmit={handleVerifyOTP}>
            <label>6-Digit OTP</label>

            <input
              type="text"
              inputMode="numeric"
              placeholder="Enter OTP"
              maxLength={6}
              value={otp}
              onChange={(e) => {
                setOtp(e.target.value.replace(/\D/g, "").slice(0, 6));
                clearMessages();
              }}
              required
            />

            <button type="submit" disabled={loading}>
              {loading ? "Verifying..." : "Verify OTP"}
            </button>

            <button
              type="button"
              className="forgot-secondary-button"
              onClick={() => {
                setStep(1);
                setOtp("");
                clearMessages();
              }}
            >
              Change Email Address
            </button>
          </form>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <form onSubmit={handleResetPassword}>
            {/* <label>New Password</label>

            <input
              type="password"
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                clearMessages();
              }}
              required
            />

            <label>Confirm New Password</label>

            <input
              type="password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                clearMessages();
              }}
              required
            /> */}
            <label>New Password</label>

<div className="password-input-wrapper">
  <input
    type={showNewPassword ? "text" : "password"}
    placeholder="Enter new password"
    value={newPassword}
    onChange={(e) => {
      setNewPassword(e.target.value);
      clearMessages();
    }}
    required
  />

  <button
    type="button"
    className="password-toggle"
    onClick={() => setShowNewPassword(!showNewPassword)}
  >
    {showNewPassword ? "Hide" : "Show"}
  </button>
</div>

{newPassword && (
  <div className="password-strength">
    <span>Password Strength: </span>
    <strong className={passwordStrength().toLowerCase()}>
      {passwordStrength()}
    </strong>
  </div>
)}

<label>Confirm New Password</label>

<div className="password-input-wrapper">
  <input
    type={showConfirmPassword ? "text" : "password"}
    placeholder="Confirm new password"
    value={confirmPassword}
    onChange={(e) => {
      setConfirmPassword(e.target.value);
      clearMessages();
    }}
    required
  />

  <button
    type="button"
    className="password-toggle"
    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
  >
    {showConfirmPassword ? "Hide" : "Show"}
  </button>
</div>

            <small className="password-hint">
              Minimum 8 characters with uppercase, lowercase,
              number and special character.
            </small>

            <button type="submit" disabled={loading}>
              {loading ? "Updating Password..." : "Reset Password"}
            </button>
          </form>
        )}

        <div className="forgot-back-link">
          <Link to="/login">← Back to Login</Link>
        </div>

      </div>
    </div>
  );
}

export default ForgotPassword;
