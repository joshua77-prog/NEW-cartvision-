import React, { useState } from "react";

export default function NeumorphicButton({ 
  children, 
  onClick, 
  className = "", 
  variant = "default",
  disabled = false,
  type = "button"
}) {
  const [isPressed, setIsPressed] = useState(false);
  
  const baseStyles = "px-8 py-4 rounded-2xl font-semibold transition-all duration-200 text-gray-700";
  const shadowStyles = isPressed
    ? "shadow-[inset_6px_6px_12px_rgba(163,177,198,0.6),inset_-6px_-6px_12px_rgba(255,255,255,0.5)]"
    : "shadow-[6px_6px_12px_rgba(163,177,198,0.6),-6px_-6px_12px_rgba(255,255,255,0.5)]";
  
  const variantStyles = {
    default: "bg-[#e0e0e0]",
    primary: "bg-[#d4d4d4] text-gray-800",
    success: "bg-[#d8e5d8] text-gray-800",
  };
  
  const disabledStyles = disabled 
    ? "opacity-50 cursor-not-allowed" 
    : "hover:bg-[#d8d8d8] active:scale-98 cursor-pointer";

  return (
    <button
      type={type}
      className={`${baseStyles} ${shadowStyles} ${variantStyles[variant]} ${disabledStyles} ${className}`}
      onMouseDown={() => !disabled && setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
      onMouseLeave={() => setIsPressed(false)}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}