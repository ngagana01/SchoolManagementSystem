
import React, { useState } from "react";
import Layout from "./components/Layout";
import PageTitle from "./components/PageTitle";
import api from "./utils/api";
import { showSuccess, showError } from "./utils/toast";
import "./SendNotification.css";

function SendNotification() {
  const [formData, setFormData] = useState({
    title: "",
    message: "",
    audience: "staff",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim() || !formData.message.trim()) {
      showError("Please enter notification title and message");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post(
        "/notifications/send",
        {
          title: formData.title.trim(),
          message: formData.message.trim(),
          audience: formData.audience,
        }
      );

      showSuccess(
        `Notification sent successfully to ${response.data.recipientsCount} users`
      );

      setFormData({
        title: "",
        message: "",
        audience: "staff",
      });
    } catch (error) {
      showError(
        error.response?.data?.message ||
        "Unable to send notification"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="send-notification-page">
        <PageTitle title="Send Notification" />

        <div className="send-notification-card">
          <div className="notification-form-heading">
            <div className="notification-form-icon">
              <i className="bi bi-bell-fill"></i>
            </div>

            <div>
              <h4>Send New Notification</h4>
              <p>
                Send important updates to staff, teachers or students.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="send-notification-field">
              <label>Notification Title *</label>

              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Enter notification title"
                maxLength={100}
                required
              />
            </div>

            <div className="send-notification-field">
              <label>Notification Message *</label>

              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="Write your notification message..."
                rows="5"
                maxLength={2000}
                required
              />

              <small>
                {formData.message.length}/2000 characters
              </small>
            </div>

            <div className="send-notification-field">
              <label>Send Notification To *</label>

              <select
                name="audience"
                value={formData.audience}
                onChange={handleChange}
                required
              >
                <option value="staff">Staff Only</option>
                <option value="teachers">Teachers Only</option>
                <option value="students">Students Only</option>
                <option value="everyone">Everyone</option>
              </select>
            </div>

            <div className="notification-audience-info">
              <i className="bi bi-info-circle"></i>

              <span>
                {formData.audience === "staff" &&
                  "This notification will be sent to principals, librarians and accountants."}

                {formData.audience === "teachers" &&
                  "This notification will be sent to all active teachers."}

                {formData.audience === "students" &&
                  "This notification will be sent to all active students."}

                {formData.audience === "everyone" &&
                  "This notification will be sent to all active users, including administrators."}
              </span>
            </div>

            <div className="send-notification-actions">
              <button
                type="button"
                className="notification-reset-btn"
                onClick={() =>
                  setFormData({
                    title: "",
                    message: "",
                    audience: "staff",
                  })
                }
                disabled={loading}
              >
                Reset
              </button>

              <button
                type="submit"
                className="notification-send-btn"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    Sending...
                  </>
                ) : (
                  <>
                    <i className="bi bi-send-fill me-2"></i>
                    Send Notification
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}

export default SendNotification;
