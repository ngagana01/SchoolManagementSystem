
// import React, { useEffect, useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import api from "../utils/api";
// import { connectSocket, disconnectSocket } from "../utils/socket";
// import "./Header.css";

// function Header({ onMenuClick }) {
//   const [notifications, setNotifications] = useState([]);
//   const [unreadCount, setUnreadCount] = useState(0);
//   const [showNotifications, setShowNotifications] = useState(false);

//   const navigate = useNavigate();

//   const fetchNotifications = async () => {
//     try {
//       const response = await api.get("/notifications?limit=5");

//       setNotifications(response.data.data || []);
//       setUnreadCount(response.data.unreadCount || 0);
//     } catch (error) {
//       console.error("Unable to fetch notifications:", error);
//     }
//   };

//   useEffect(() => {
//     fetchNotifications();

//     const socket = connectSocket();

//     if (!socket) return;

//     const handleNewNotification = (notification) => {
//       setNotifications((previous) => [
//         notification,
//         ...previous.filter((item) => item._id !== notification._id),
//       ].slice(0, 5));

//       if (!notification.isRead) {
//         setUnreadCount((count) => count + 1);
//       }
//     };

//     const handleNotificationUpdate = (data) => {
//       if (data.action === "read") {
//         setNotifications((previous) =>
//           previous.map((item) =>
//             item._id === data.notificationId
//               ? { ...item, isRead: true }
//               : item
//           )
//         );

//         setUnreadCount((count) => Math.max(0, count - 1));
//       }

//       if (data.action === "readAll") {
//         setNotifications((previous) =>
//           previous.map((item) => ({
//             ...item,
//             isRead: true,
//           }))
//         );

//         setUnreadCount(0);
//       }

//       if (data.action === "delete") {
//         setNotifications((previous) =>
//           previous.filter(
//             (item) => item._id !== data.notificationId
//           )
//         );

//         if (data.wasUnread) {
//           setUnreadCount((count) => Math.max(0, count - 1));
//         }
//       }
//     };

//     socket.on("notification:new", handleNewNotification);
//     socket.on("notification:update", handleNotificationUpdate);

//     return () => {
//       socket.off("notification:new", handleNewNotification);
//       socket.off("notification:update", handleNotificationUpdate);
//       disconnectSocket();
//     };
//   }, []);

//   const handleNotificationClick = async (notification) => {
//     try {
//       if (!notification.isRead) {
//         await api.put(`/notifications/${notification._id}/read`);
//       }

//       setShowNotifications(false);
//       await fetchNotifications();

//       if (notification.link) {
//         navigate(notification.link);
//       }
//     } catch (error) {
//       console.error("Unable to update notification:", error);
//     }
//   };

//   return (
//     <header className="topbar">
//       <button
//         type="button"
//         className="menu-toggle"
//         onClick={onMenuClick}
//         aria-label="Open navigation menu"
//       >
//         <i className="bi bi-list"></i>
//       </button>

//       <div className="search-box">
//         <input type="text" placeholder="Search from courses..." />
//         <span>⌕</span>
//       </div>

//       <div className="topbar-right">
//         <div className="notification-wrapper">
//           <button
//             type="button"
//             className="notification"
//             onClick={() => setShowNotifications(!showNotifications)}
//             aria-label="Notifications"
//             aria-expanded={showNotifications}
//           >
//             <i className="bi bi-bell"></i>

//             {unreadCount > 0 && (
//               <small className="notification-count">
//                 {unreadCount > 99 ? "99+" : unreadCount}
//               </small>
//             )}
//           </button>

//           {showNotifications && (
//             <div className="notification-dropdown">
//               <div className="notification-header">
//                 <strong>Notifications</strong>
//                 <span>{unreadCount} unread</span>
//               </div>

//               <div className="notification-list">
//                 {notifications.length === 0 ? (
//                   <div className="no-notifications">
//                     <i className="bi bi-bell-slash"></i>
//                     <p>No notifications yet</p>
//                   </div>
//                 ) : (
//                   notifications.map((notification) => (
//                     <button
//                       type="button"
//                       key={notification._id}
//                       className={`notification-item ${
//                         !notification.isRead ? "unread" : ""
//                       }`}
//                       onClick={() =>
//                         handleNotificationClick(notification)
//                       }
//                     >
//                       <div className="notification-item-content">
//                         <strong>{notification.title}</strong>
//                         <p>{notification.message}</p>
//                         <small>
//                           {new Date(
//                             notification.createdAt
//                           ).toLocaleString()}
//                         </small>
//                       </div>

//                       {!notification.isRead && (
//                         <span className="unread-dot"></span>
//                       )}
//                     </button>
//                   ))
//                 )}
//               </div>

//               <Link
//                 to="/notifications"
//                 className="view-all-notifications"
//                 onClick={() => setShowNotifications(false)}
//               >
//                 View All Notifications
//               </Link>
//             </div>
//           )}
//         </div>

//         <Link to="/user-profile" className="profile">
//           <div className="profile-avatar">👤</div>
//           <span>My Profile</span>
//           <span>⌄</span>
//         </Link>
//       </div>
//     </header>
//   );
// }

// export default Header;

import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../utils/api";
import { connectSocket, disconnectSocket } from "../utils/socket";
import { showSuccess } from "../utils/toast";
import "./Header.css";

const FILE_BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000";
  

const getProfileImageUrl = (path) => {
  if (!path) return "";

  if (path.startsWith("http")) return path;

  return `${FILE_BASE_URL.replace(/\/$/, "")}/${path.replace(/^\/+/, "")}`;
};

function Header({ onMenuClick }) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);

  // GLOBAL SEARCH STATES
  const [searchText, setSearchText] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [profilePicture, setProfilePicture] = useState("");
  const navigate = useNavigate();
  const isDemoMode =
  localStorage.getItem("authMode") === "demo";

// =====================================
// LOGOUT
// =====================================
const handleLogout = () => {
  // Clear authentication session
  localStorage.removeItem("token");
  localStorage.removeItem("user");

  // Reset environment to real school login
  localStorage.removeItem("authMode");

  // Disconnect socket connection
  disconnectSocket();

  // Clear header data
  setNotifications([]);
  setUnreadCount(0);
  setProfilePicture("");

  showSuccess(
    isDemoMode
      ? "Demo session ended successfully."
      : "Logged out successfully."
  );

  navigate("/login", { replace: true });
};
// FETCH LOGGED-IN USER PROFILE PHOTO
// FETCH LOGGED-IN USER PROFILE PHOTO
useEffect(() => {
  const fetchProfilePhoto = async () => {
    try {
      const response = await api.get("/auth/profile");

      const profile = response.data.data;

      setProfilePicture(profile?.profilePicture || "");
    } catch (error) {
      console.error(
        "Unable to fetch profile photo:",
        error.response?.data || error
      );
    }
  };

  fetchProfilePhoto();

  const handleProfileUpdate = (event) => {
    setProfilePicture(event.detail?.profilePicture || "");
  };

  window.addEventListener("profileUpdated", handleProfileUpdate);

  return () => {
    window.removeEventListener("profileUpdated", handleProfileUpdate);
  };
}, []);
  // =====================================
  // FETCH NOTIFICATIONS
  // =====================================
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

  // =====================================
  // GLOBAL SEARCH
  // =====================================
  useEffect(() => {
    const query = searchText.trim();

    if (query.length < 2) {
      setSearchResults([]);
      setShowSearchResults(false);
      setSearchLoading(false);
      setSearchError("");
      return;
    }

    let cancelled = false;

    const timer = setTimeout(async () => {
      try {
        setSearchLoading(true);
        setSearchError("");

        const response = await api.get("/search", {
          params: { q: query },
        });

        if (!cancelled) {
          setSearchResults(response.data.data || []);
          setShowSearchResults(true);
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Global search error:", error);
          setSearchResults([]);
          setShowSearchResults(true);
          setSearchError(
            error.response?.data?.message ||
            "Unable to search. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setSearchLoading(false);
        }
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchText]);

  const handleSearchResultClick = (result) => {
    if (!result.link) return;

    setSearchText("");
    setSearchResults([]);
    setShowSearchResults(false);

    navigate(result.link);
  };

  // =====================================
  // NOTIFICATION CLICK
  // =====================================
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

      {/* GLOBAL SEARCH */}
      <div className="search-box">
        <input
          type="text"
          placeholder="Search students, employees, books..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          onFocus={() => {
            if (searchText.trim().length >= 2) {
              setShowSearchResults(true);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setShowSearchResults(false);
            }
          }}
          autoComplete="off"
          aria-label="Global search"
        />

        <span>
          {searchLoading ? (
            <i className="bi bi-arrow-repeat"></i>
          ) : (
            <i className="bi bi-search"></i>
          )}
        </span>

        {showSearchResults && (
          <div className="search-results">
            <div className="search-results-header">
              Search Results
            </div>

            {searchLoading ? (
              <div className="search-loading">
                Searching...
              </div>
            ) : searchError ? (
              <div className="search-empty">
                {searchError}
              </div>
            ) : searchResults.length === 0 ? (
              <div className="search-empty">
                No matching results found.
              </div>
            ) : (
              searchResults.map((result, index) => (
                <button
                  type="button"
                  key={`${result.type}-${result.id || index}`}
                  className="search-result-item"
                  onClick={() => handleSearchResultClick(result)}
                >
                  <strong>
                    {result.title}
                  </strong>

                  <span>
                    {result.type} {result.subtitle ? `• ${result.subtitle}` : ""}
                  </span>
                </button>
              ))
            )}
          </div>
        )}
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
  <div className="profile-avatar">
    {profilePicture ? (
      <img
        src={getProfileImageUrl(profilePicture)}
        alt="User Profile"
        onError={(e) => {
          e.currentTarget.style.display = "none";
        }}
      />
    ) : (
      <i className="bi bi-person-fill"></i>
    )}
  </div>

  <span>My Profile</span>
  <span>⌄</span>
</Link>
<button
  type="button"
  className="header-logout-button"
  onClick={handleLogout}
  title={isDemoMode ? "Exit Demo" : "Logout"}
>
  <i className="bi bi-box-arrow-right"></i>
  <span>{isDemoMode ? "Exit Demo" : "Logout"}</span>
</button>
      </div>
    </header>
  );
}

export default Header;
