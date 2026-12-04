// import React from "react";
// import { Link } from "react-router-dom";
// import "./Header.css";

// function Header() {
//     return (
//         <header className="topbar">

//           <div className="search-box" >
            

//             <input
//               type="text"
//               placeholder="Search from courses..."
//             />

//             <span>⌕</span>

//           </div>


//           <div className="topbar-right">

//             <span className="notification">
//               🔔
//               <small></small>
//             </span>


//             <div className="profile">

//               <div className="profile-avatar">
//                 👤
//               </div>

//               <span>User</span>

//               <span>⌄</span>

//             </div>

//           </div>

//         </header>
//     );
// }
// export default Header;

import React from "react";
import { Link } from "react-router-dom";
import "./Header.css";

function Header({ onMenuClick }) {
  return (
    <header className="topbar">

      {/* Mobile menu button */}
      <button
        type="button"
        className="menu-toggle"
        onClick={onMenuClick}
        aria-label="Open navigation menu"
      >
        <i className="bi bi-list"></i>
      </button>

      {/* Search */}
      <div className="search-box">
        <input
          type="text"
          placeholder="Search from courses..."
        />
        <span>⌕</span>
      </div>

      {/* Right side */}
      <div className="topbar-right">

        <span className="notification">
          🔔
          <small></small>
        </span>

        <Link to="/user-profile" className="profile">
          <div className="profile-avatar">
            👤
          </div>

          <span>My Profile</span>
          <span>⌄</span>
        </Link>

      </div>

    </header>
  );
}

export default Header;
