
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../utils/api";
import { connectSocket, disconnectSocket } from "../utils/socket";
import "./Header.css";

function Header({ onMenuClick }) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);

  const navigate = useNavigate();

  const fetchNotifications = async () => {
    try {
      const response = await api.get("/notifications?limit=5");

      setNotifications(response.data.data || []);
      setUnreadCount(response.data.unreadCount || 0);
    } catch (error) {
      console.error("Unable to fetch notifications:", error);
    }
  };

  useEffect(() => {
    fetchNotifications();

    const socket = connectSocket();

    if (!socket) return;

    const handleNewNotification = (notification) => {
      setNotifications((previous) => [
        notification,
        ...previous.filter((item) => item._id !== notification._id),
      ].slice(0, 5));

      if (!notification.isRead) {
        setUnreadCount((count) => count + 1);
      }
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
      disconnectSocket();
    };
  }, []);

  const handleNotificationClick = async (notification) => {
    try {
      if (!notification.isRead) {
        await api.put(`/notifications/${notification._id}/read`);
      }

      setShowNotifications(false);
      await fetchNotifications();

      if (notification.link) {
        navigate(notification.link);
      }
    } catch (error) {
      console.error("Unable to update notification:", error);
    }
  };

  return (
    <header className="topbar">
      <button
        type="button"
        className="menu-toggle"
        onClick={onMenuClick}
        aria-label="Open navigation menu"
      >
        <i className="bi bi-list"></i>
      </button>

      <div className="search-box">
        <input type="text" placeholder="Search from courses..." />
        <span>⌕</span>
      </div>

      <div className="topbar-right">
        <div className="notification-wrapper">
          <button
            type="button"
            className="notification"
            onClick={() => setShowNotifications(!showNotifications)}
            aria-label="Notifications"
            aria-expanded={showNotifications}
          >
            <i className="bi bi-bell"></i>

            {unreadCount > 0 && (
              <small className="notification-count">
                {unreadCount > 99 ? "99+" : unreadCount}
              </small>
            )}
          </button>

          {showNotifications && (
            <div className="notification-dropdown">
              <div className="notification-header">
                <strong>Notifications</strong>
                <span>{unreadCount} unread</span>
              </div>

              <div className="notification-list">
                {notifications.length === 0 ? (
                  <div className="no-notifications">
                    <i className="bi bi-bell-slash"></i>
                    <p>No notifications yet</p>
                  </div>
                ) : (
                  notifications.map((notification) => (
                    <button
                      type="button"
                      key={notification._id}
                      className={`notification-item ${
                        !notification.isRead ? "unread" : ""
                      }`}
                      onClick={() =>
                        handleNotificationClick(notification)
                      }
                    >
                      <div className="notification-item-content">
                        <strong>{notification.title}</strong>
                        <p>{notification.message}</p>
                        <small>
                          {new Date(
                            notification.createdAt
                          ).toLocaleString()}
                        </small>
                      </div>

                      {!notification.isRead && (
                        <span className="unread-dot"></span>
                      )}
                    </button>
                  ))
                )}
              </div>

              <Link
                to="/notifications"
                className="view-all-notifications"
                onClick={() => setShowNotifications(false)}
              >
                View All Notifications
              </Link>
            </div>
          )}
        </div>

        <Link to="/user-profile" className="profile">
          <div className="profile-avatar">👤</div>
          <span>My Profile</span>
          <span>⌄</span>
        </Link>
      </div>
    </header>
  );
}

export default Header;
