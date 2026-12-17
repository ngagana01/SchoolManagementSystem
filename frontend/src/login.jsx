import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./login.css";
import api, { setApiEnvironment } from "./utils/api";
import {
  showSuccess,
  showError,
  showWarning,
} from "./utils/toast";

function Login() {
  const navigate = useNavigate();

  const [loginMode, setLoginMode] = useState(
    () => localStorage.getItem("authMode") || "real"
  );

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [userId, setUserId] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [otpStep, setOtpStep] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(60);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    setApiEnvironment(loginMode);
  }, [loginMode]);

  // OTP resend countdown
  useEffect(() => {
    if (!otpStep || resendTimer <= 0) return;

    const timer = setTimeout(() => {
      setResendTimer((previous) => previous - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [otpStep, resendTimer]);

  // =====================================
  // CHANGE LOGIN MODE
  // =====================================
  const handleModeChange = (mode) => {
    if (loading || otpStep || mode === loginMode) return;

    // Clear previous account session when switching environments.
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setApiEnvironment(mode);
    setLoginMode(mode);

    setEmail("");
    setPassword("");
    setOtp("");
    setUserId("");

    showSuccess(
      mode === "demo"
        ? "Recruiter demo login selected."
        : "School login selected."
    );
  };

  // =====================================
  // SAVE LOGIN SESSION
  // =====================================
  const saveLoginSession = (data) => {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));

    showSuccess("Login Successful");
    navigate("/dashboard", { replace: true });
  };

  // =====================================
  // STEP 1: EMAIL AND PASSWORD LOGIN
  // =====================================
  const handleSubmit = async (e) => {
    e.preventDefault();

    const normalizedEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    if (!emailRegex.test(normalizedEmail)) {
      showWarning("Please enter a valid email address");
      return;
    }

    if (!password) {
      showWarning("Please enter your password");
      return;
    }

    try {
      setLoading(true);

      // Make sure the request uses the selected backend.
      setApiEnvironment(loginMode);

      const res = await api.post("/auth/login", {
        email: normalizedEmail,
        password,
      });

      // Demo login returns a token immediately without OTP.
      if (
        res.data.success &&
        res.data.token &&
        res.data.user
      ) {
        saveLoginSession(res.data);
        return;
      }

      // Normal school login requires OTP.
      if (res.data.success && res.data.otpRequired) {
        setUserId(res.data.userId);
        setEmail(normalizedEmail);
        setOtpStep(true);

        showSuccess(
          "A 6-digit verification code has been sent to your email."
        );
      } else {
        showError(
          "Unexpected login response. Please try again."
        );
      }
    } catch (error) {
      console.error("Login error:", error);

      showError(
        error.response?.data?.message ||
        "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================
  // STEP 2: VERIFY EMAIL OTP
  // =====================================
  const handleVerifyOTP = async (e) => {
    e.preventDefault();

    if (!/^\d{6}$/.test(otp)) {
      showWarning("Please enter a valid 6-digit OTP.");
      return;
    }

    try {
      setLoading(true);

      const res = await api.post("/auth/verify-otp", {
        userId,
        otp,
      });

      if (res.data.success && res.data.token) {
        saveLoginSession(res.data);
      } else {
        showError(
          "OTP verification failed. Please try again."
        );
      }
    } catch (error) {
      console.error("OTP verification error:", error);

      showError(
        error.response?.data?.message ||
        "OTP verification failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================
  // RESEND OTP
  // =====================================
  const handleResendOTP = async () => {
    if (!userId || resendTimer > 0 || resending) return;

    try {
      setResending(true);

      const res = await api.post("/auth/resend-otp", {
        userId,
      });

      if (res.data.success) {
        setOtp("");
        setResendTimer(60);

        showSuccess(
          "A new OTP has been sent to your email."
        );
      }
    } catch (error) {
      showError(
        error.response?.data?.message ||
        "Unable to resend OTP. Please try again."
      );
    } finally {
      setResending(false);
    }
  };

  // =====================================
  // BACK TO LOGIN
  // =====================================
  const handleBackToLogin = () => {
    setOtpStep(false);
    setOtp("");
    setUserId("");
    setPassword("");
    setResendTimer(60);
  };

  return (
    <div className="login-page">
      <div className="background-illustration">
        <img src="/login-illustration.png" alt="" />
      </div>

      <div className="login-card">
        <div className="illustration-section">
          <img
            src="/login-illustration.png"
            alt="School management login"
          />
        </div>

        <div className="form-section">
          {!otpStep ? (
            <>
              <h1>Login</h1>

              {/* LOGIN MODE SELECTOR */}
              <div className="login-mode-selector">
                <button
                  type="button"
                  className={`login-mode-button ${
                    loginMode === "real" ? "active" : ""
                  }`}
                  onClick={() => handleModeChange("real")}
                  disabled={loading}
                >
                  School Login
                </button>

                <button
                  type="button"
                  className={`login-mode-button ${
                    loginMode === "demo" ? "active" : ""
                  }`}
                  onClick={() => handleModeChange("demo")}
                  disabled={loading}
                >
                  Recruiter Demo
                </button>
              </div>

              {loginMode === "demo" && (
                <p className="demo-login-info">
                  Explore the school management system
                  using read-only demo accounts.
                </p>
              )}

              <form onSubmit={handleSubmit}>
                <div className="input-group">
                  <label htmlFor="email">
                    Email Address
                  </label>

                  <input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="username"
                    required
                  />
                </div>

                <div className="mb-4">
                  <label
                    htmlFor="password"
                    className="form-label"
                  >
                    Password
                  </label>

                  <div className="password-wrapper">
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      className="form-control"
                      placeholder="Enter password"
                      value={password}
                      onChange={(e) =>
                        setPassword(e.target.value)
                      }
                      autoComplete="current-password"
                      required
                    />

                    <button
                      type="button"
                      className="eye-button"
                      onClick={() =>
                        setShowPassword(!showPassword)
                      }
                      aria-label={
                        showPassword
                          ? "Hide password"
                          : "Show password"
                      }
                    >
                      {showPassword ? "🙈" : "👁"}
                    </button>
                  </div>
                </div>

                {loginMode === "real" && (
                  <div className="form-options">
                    <Link to="/forgot-password">
                      Forgot Password?
                    </Link>
                  </div>
                )}

                <button
                  type="submit"
                  className="login-button"
                  disabled={loading}
                >
                  {loading
                    ? "Logging in..."
                    : loginMode === "demo"
                    ? "Login to Demo"
                    : "Login"}
                </button>
              </form>

              {loginMode === "real" ? (
                <>
                  <div className="divider">
                    <span></span>
                    <p>OR</p>
                    <span></span>
                  </div>

                  <p className="signup-text">
                    Don't have a login account?
                    <br />
                    Please contact your school Admin.
                  </p>
                </>
              ) : (
                <p className="signup-text">
                  Demo accounts are read-only.
                  <br />
                  Changes to school records are disabled.
                </p>
              )}
            </>
          ) : (
            <>
              <h1>Email Verification</h1>

              <p className="signup-text">
                We have sent a 6-digit verification code to:
                <br />
                <strong>{email}</strong>
              </p>

              <form onSubmit={handleVerifyOTP}>
                <div className="input-group">
                  <label htmlFor="otp">
                    Enter 6-Digit OTP
                  </label>

                  <input
                    id="otp"
                    type="text"
                    inputMode="numeric"
                    maxLength="6"
                    placeholder="Enter OTP"
                    value={otp}
                    onChange={(e) =>
                      setOtp(
                        e.target.value
                          .replace(/\D/g, "")
                          .slice(0, 6)
                      )
                    }
                    autoComplete="one-time-code"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="login-button"
                  disabled={loading || otp.length !== 6}
                >
                  {loading ? "Verifying..." : "Verify OTP"}
                </button>
              </form>

              <div className="resend-otp-section">
                {resendTimer > 0 ? (
                  <p>
                    Resend OTP in <strong>{resendTimer}s</strong>
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={handleResendOTP}
                    disabled={resending}
                    className="resend-otp-button"
                  >
                    {resending ? "Sending..." : "Resend OTP"}
                  </button>
                )}
              </div>

              <p className="signup-text">
                Didn't receive the code?
                <br />
                Check your Spam folder as well.
              </p>

              <button
                type="button"
                className="login-button"
                onClick={handleBackToLogin}
                disabled={loading}
              >
                Back to Login
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default Login;