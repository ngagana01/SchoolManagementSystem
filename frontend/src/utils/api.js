import axios from "axios";

const REAL_API_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000";

const DEMO_API_URL =
  process.env.REACT_APP_DEMO_API_URL ||
  "https://schoolmanagementsystem-1-1gr5.onrender.com";

// Real backend is the default.
const getApiUrl = () => {
  const environment = localStorage.getItem("authMode");

  return environment === "demo"
    ? DEMO_API_URL
    : REAL_API_URL;
};

// Set the backend before login.
export const setApiEnvironment = (environment) => {
  if (!["real", "demo"].includes(environment)) {
    throw new Error("Invalid API environment");
  }

  localStorage.setItem("authMode", environment);
};

const api = axios.create({
  baseURL: `${REAL_API_URL.replace(/\/$/, "")}/api`,
});

api.interceptors.request.use(
  (config) => {
    const API_URL = getApiUrl();

    config.baseURL = `${API_URL.replace(/\/$/, "")}/api`;

    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default api;