import React from "react";

export default function NeumorphicCard({ children, className = "", pressed = false }) {
  const baseStyles = "bg-[#e0e0e0] rounded-3xl p-6 transition-all duration-300";
  const shadowStyles = pressed 
    ? "shadow-[inset_6px_6px_12px_rgba(163,177,198,0.6),inset_-6px_-6px_12px_rgba(255,255,255,0.5)]"
    : "shadow-[8px_8px_16px_rgba(163,177,198,0.6),-8px_-8px_16px_rgba(255,255,255,0.5)]";
  
  return (
    <div className={`${baseStyles} ${shadowStyles} ${className}`}>
      {children}
    </div>
  );
}