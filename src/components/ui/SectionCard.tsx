import React from "react";

export const SectionCard: React.FC<{
  title: string;
  children: React.ReactNode;
}> = ({ title, children }) => (
  <div
    style={{
      background: "#ffffff",
      borderRadius: 16,
      padding: 20,
      boxShadow: "0 8px 20px rgba(15,23,42,0.06)",
      marginBottom: 20,
    }}
  >
    <h2
      style={{
        margin: "0 0 12px",
        fontSize: 20,
        fontWeight: 600,
        color: "#0f172a",
      }}
    >
      {title}
    </h2>
    <div style={{ fontSize: 14, color: "#0f172a" }}>{children}</div>
  </div>
);
