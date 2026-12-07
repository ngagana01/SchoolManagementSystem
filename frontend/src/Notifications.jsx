
import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "./components/Layout";
import api from "./utils/api";
import "./Notifications.css";
import { connectSocket } from "./utils/socket";

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const navigate = useNavigate();

  // Fetch notifications
  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);

      const response = await api.get(
        `/notifications?page=${page}&limit=10`
      );

      setNotifications(response.data.data || []);
      setUnreadCount(response.data.unreadCount || 0);
      setTotalPages(response.data.totalPages || 1);
    } catch (error) {
      console.error("Fetch notifications error:", error);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Real-time notifications using Socket.IO
  useEffect(() => {
    const socket = connectSocket();

    if (!socket) return;

    const handleNewNotification = (notification) => {
      setNotifications((previous) => {
        if (previous.some((item) => item._id === notification._id)) {
          return previous;
        }

        if (page !== 1) {
          return previous;
        }

        return [notification, ...previous].slice(0, 10);
      });

      setUnreadCount((count) =>
        notification.isRead ? count : count + 1
      );
    };

    const handleNotificationUpdate = (data) => {
      if (data.action === "read") {
        setNotifications((previous) =>
          previous.map((item) =>
            item._id === data.notificationId
              ? { ...item, isRead: true }
              : item
          )
        );

        setUnreadCount((count) => Math.max(0, count - 1));
      }

      if (data.action === "readAll") {
        setNotifications((previous) =>
          previous.map((item) => ({
            ...item,
            isRead: true,
          }))
        );

        setUnreadCount(0);
      }

      if (data.action === "delete") {
        setNotifications((previous) =>
          previous.filter(
            (item) => item._id !== data.notificationId
          )
        );

        if (data.wasUnread) {
          setUnreadCount((count) => Math.max(0, count - 1));
        }
      }
    };

    socket.on("notification:new", handleNewNotification);
    socket.on("notification:update", handleNotificationUpdate);

    return () => {
      socket.off("notification:new", handleNewNotification);
      socket.off("notification:update", handleNotificationUpdate);
    };
  }, [page]);

  // Mark one notification as read
  const handleMarkAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      await fetchNotifications();
    } catch (error) {
      console.error("Mark as read error:", error);
      alert("Unable to update notification.");
    }
  };

  // Mark all notifications as read
  const handleMarkAllAsRead = async () => {
    try {
      await api.put("/notifications/read-all");
      await fetchNotifications();
    } catch (error) {
      console.error("Mark all as read error:", error);
      alert("Unable to update notifications.");
    }
  };

  // Delete notification
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this notification?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/notifications/${id}`);
      await fetchNotifications();
    } catch (error) {
      console.error("Delete notification error:", error);
      alert("Unable to delete notification.");
    }
  };

  // Open notification
  const handleOpenNotification = async (notification) => {
    try {
      if (!notification.isRead) {
        await api.put(
          `/notifications/${notification._id}/read`
        );
      }

      if (notification.link) {
        navigate(notification.link);
      }

      await fetchNotifications();
    } catch (error) {
      console.error("Open notification error:", error);
    }
  };

  const getNotificationIcon = (type) => {
    const icons = {
      Assignment: "bi-journal-text",
      Attendance: "bi-calendar-check",
      Fees: "bi-cash-stack",
      Marks: "bi-award",
      Announcement: "bi-megaphone",
      Timetable: "bi-calendar-week",
      General: "bi-bell",
    };

    return icons[type] || "bi-bell";
  };

  return (
    <Layout>
      <div className="notifications-page">
        <div className="notifications-page-header">
          <div>
            <h2>Notifications</h2>
            <p>Stay updated with your school activities.</p>
          </div>

          <button
            type="button"
            className="mark-all-read-btn"
            onClick={handleMarkAllAsRead}
            disabled={unreadCount === 0}
          >
            <i className="bi bi-check2-all"></i>
            Mark All as Read
          </button>
        </div>

        <div className="notification-summary">
          <div>
            <span>Total Notifications</span>
            <h3>{notifications.length}</h3>
          </div>

          <div>
            <span>Unread Notifications</span>
            <h3>{unreadCount}</h3>
          </div>
        </div>

        <div className="notifications-card">
          <div className="notifications-card-header">
            <h3>All Notifications</h3>
            <span>{unreadCount} unread</span>
          </div>

          {loading ? (
            <div className="notifications-message">
              Loading notifications...
            </div>
          ) : notifications.length === 0 ? (
            <div className="notifications-empty">
              <i className="bi bi-bell-slash"></i>
              <h4>No Notifications Yet</h4>
              <p>
                You will see school updates and important
                notifications here.
              </p>
            </div>
          ) : (
            <div className="notifications-items">
              {notifications.map((notification) => (
                <div
                  key={notification._id}
                  className={`notifications-row ${
                    !notification.isRead ? "notification-unread" : ""
                  }`}
                >
                  <div className="notification-type-icon">
                    <i
                      className={`bi ${getNotificationIcon(
                        notification.type
                      )}`}
                    ></i>
                  </div>

                  <div
                    className="notification-details"
                    onClick={() =>
                      handleOpenNotification(notification)
                    }
                  >
                    <div className="notification-title-row">
                      <h4>{notification.title}</h4>

                      {!notification.isRead && (
                        <span className="unread-label">
                          Unread
                        </span>
                      )}
                    </div>

                    <p>{notification.message}</p>

                    <div className="notification-meta">
                      <span>{notification.type}</span>
                      <span>
                        {new Date(
                          notification.createdAt
                        ).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div className="notification-actions">
                    {!notification.isRead && (
                      <button
                        type="button"
                        title="Mark as read"
                        onClick={() =>
                          handleMarkAsRead(notification._id)
                        }
                      >
                        <i className="bi bi-check2"></i>
                      </button>
                    )}

                    <button
                      type="button"
                      title="Delete notification"
                      onClick={() =>
                        handleDelete(notification._id)
                      }
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!loading && totalPages > 1 && (
            <div className="notifications-pagination">
              <button
                type="button"
                disabled={page === 1}
                onClick={() => setPage((prev) => prev - 1)}
              >
                Previous
              </button>

              <span>
                Page {page} of {totalPages}
              </span>

              <button
                type="button"
                disabled={page === totalPages}
                onClick={() => setPage((prev) => prev + 1)}
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

export default Notifications;
