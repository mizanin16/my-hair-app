import React from "react";

export const PrimaryButton: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement>
> = ({ children, style, ...props }) => (
  <button
    {...props}
    style={{
      padding: "10px 18px",
      borderRadius: 999,
      border: "none",
      cursor: "pointer",
      background:
        "linear-gradient(135deg, rgba(56,189,248,1), rgba(59,130,246,1))",
      color: "#ffffff",
      fontWeight: 600,
      fontSize: 14,
      boxShadow: "0 6px 14px rgba(37,99,235,0.3)",
      display: "inline-flex",
      alignItems: "center",
      gap: 8,
      ...style,
    }}
  >
    {children}
  </button>
);

export const GhostButton: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement>
> = ({ children, style, ...props }) => (
  <button
    {...props}
    style={{
      padding: "8px 14px",
      borderRadius: 999,
      border: "1px solid #e5e7eb",
      cursor: "pointer",
      background: "#ffffff",
      color: "#0f172a",
      fontWeight: 500,
      fontSize: 13,
      display: "inline-flex",
      alignItems: "center",
      gap: 6,
      ...style,
    }}
  >
    {children}
  </button>
);
