import React from "react";

export default function NeumorphicInput({ 
  label, 
  type = "text", 
  value, 
  onChange, 
  placeholder = "",
  required = false
}) {
  return (
    <div className="mb-6">
      {label && (
        <label className="block text-gray-700 font-medium mb-3 text-sm">
          {label} {required && <span className="text-gray-500">*</span>}
        </label>
      )}
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className="w-full px-6 py-4 bg-[#e0e0e0] rounded-2xl 
                   shadow-[inset_4px_4px_8px_rgba(163,177,198,0.5),inset_-4px_-4px_8px_rgba(255,255,255,0.5)]
                   focus:outline-none focus:shadow-[inset_6px_6px_12px_rgba(163,177,198,0.6),inset_-6px_-6px_12px_rgba(255,255,255,0.5)]
                   text-gray-800 placeholder-gray-400 transition-all duration-300"
      />
    </div>
  );
}