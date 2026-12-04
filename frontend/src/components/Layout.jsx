// import React from "react";
// import Sidebar from "./Sidebar";
// import Header from "./Header";
// import "./Layout.css";

// function Layout({ children }) {
//   return (
//     <div className="layout-container">

//       <Sidebar />

//       <div className="layout-main">

//         <Header />

//         <div className="layout-content">
//           {children}
//         </div>

//       </div>

//     </div>
//   );
// }

// export default Layout;

import React, { useState } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import "./Layout.css";

function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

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

        <main className="layout-content">
          {children}
        </main>

      </div>

    </div>
  );
}

export default Layout;
