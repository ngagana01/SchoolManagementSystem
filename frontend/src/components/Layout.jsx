import React, { useState } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import "./Layout.css";

function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isDemoMode =
    localStorage.getItem("authMode") === "demo";

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <div className="layout-container">

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={closeSidebar}
        ></div>
      )}

      <Sidebar
        isOpen={sidebarOpen}
        onClose={closeSidebar}
      />

      <div className="layout-main">

        <Header onMenuClick={toggleSidebar} />

        {isDemoMode && (
          <div className="demo-mode-banner">
            <span className="demo-banner-icon">ℹ</span>
            <div>
              <strong>Recruiter Demo Mode</strong>
              <p>
                You are exploring a read-only demo.
                Changes to school records are disabled.
              </p>
            </div>
          </div>
        )}

        <main className="layout-content">
          {children}
        </main>

      </div>

    </div>
  );
}

export default Layout;