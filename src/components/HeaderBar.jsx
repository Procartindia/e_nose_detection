import React from "react";

export default function HeaderBar({ title, subtitle }) {
  return (
    <div className="header">
      <div>
        <div className="title">{title}</div>
        <div className="subtitle">{subtitle}</div>
      </div>
      <div className="badge">Realtime</div>
    </div>
  );
}
