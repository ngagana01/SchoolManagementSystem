import React from "react";
import "./PageTitle.css";

function PageTitle({ section, title }) {
  return (
    <div className="common-page-title">
      <i className="bi bi-grid-1x2-fill"></i>

      <span>{section}</span>

      <span className="common-title-slash">/</span>

      <strong>{title}</strong>
    </div>
  );
}

export default PageTitle;