import React from "react";
import NeumorphicCard from "../neumorphic/neumorphiccard.jsx";

function IconBox(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
      <path d="M3.27 6.96 12 12l8.73-5.04"/>
      <path d="M12 22V12"/>
    </svg>
  );
}

function IconMinus(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M5 12h14"/>
    </svg>
  );
}

function IconPlus(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 5v14M5 12h14"/>
    </svg>
  );
}

function IconTrash(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 6h18"/>
      <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
      <path d="M10 11v6M14 11v6"/>
    </svg>
  );
}

export default function CartItemCard({ item, onUpdateQuantity, onRemove }) {
  return (
    <NeumorphicCard className="mb-4">
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 bg-[#d8d8d8] rounded-2xl flex items-center justify-center
                        shadow-[inset_3px_3px_6px_rgba(163,177,198,0.4),inset_-3px_-3px_6px_rgba(255,255,255,0.4)]">
          {item.image_url ? (
            <img src={item.image_url} alt={item.product_name} className="w-12 h-12 object-cover rounded-xl" />
          ) : (
            <IconBox className="w-8 h-8 text-gray-500" />
          )}
        </div>
        
        <div className="flex-1">
          <h3 className="font-semibold text-gray-800 text-lg">{item.product_name}</h3>
          <p className="text-gray-500 text-sm">{item.product_code}</p>
          <p className="text-gray-700 font-bold mt-1">₹{item.price.toFixed(2)}</p>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={() => onUpdateQuantity(item.id, -1)}
            className="w-10 h-10 rounded-xl bg-[#e0e0e0] flex items-center justify-center
                       shadow-[4px_4px_8px_rgba(163,177,198,0.6),-4px_-4px_8px_rgba(255,255,255,0.5)]
                       active:shadow-[inset_3px_3px_6px_rgba(163,177,198,0.6),inset_-3px_-3px_6px_rgba(255,255,255,0.5)]
                       transition-all duration-200"
          >
            <IconMinus className="w-4 h-4 text-gray-700" />
          </button>
          
          <span className="w-8 text-center font-bold text-gray-800">{item.quantity}</span>
          
          <button
            onClick={() => onUpdateQuantity(item.id, 1)}
            className="w-10 h-10 rounded-xl bg-[#e0e0e0] flex items-center justify-center
                       shadow-[4px_4px_8px_rgba(163,177,198,0.6),-4px_-4px_8px_rgba(255,255,255,0.5)]
                       active:shadow-[inset_3px_3px_6px_rgba(163,177,198,0.6),inset_-3px_-3px_6px_rgba(255,255,255,0.5)]
                       transition-all duration-200"
          >
            <IconPlus className="w-4 h-4 text-gray-700" />
          </button>
          
          <button
            onClick={() => onRemove(item.id)}
            className="w-10 h-10 rounded-xl bg-[#e0e0e0] flex items-center justify-center
                       shadow-[4px_4px_8px_rgba(163,177,198,0.6),-4px_-4px_8px_rgba(255,255,255,0.5)]
                       active:shadow-[inset_3px_3px_6px_rgba(163,177,198,0.6),inset_-3px_-3px_6px_rgba(255,255,255,0.5)]
                       transition-all duration-200 ml-2"
          >
            <IconTrash className="w-4 h-4 text-gray-600" />
          </button>
        </div>
      </div>
    </NeumorphicCard>
  );
}