import React from "react";
import NeumorphicCard from "../neumorphic/neumorphiccard.jsx";

export default function PaymentMethodSelector({ selected, onSelect }) {
  const methods = [
    { id: "UPI", label: "UPI Payment", src: "/icons/payment/upi.svg", alt: "UPI" },
    { id: "Card", label: "Credit/Debit Card", src: "/icons/payment/card.svg", alt: "Card" },
    { id: "Wallet", label: "Wallet", src: "/icons/payment/wallet.svg", alt: "Wallet" },
    { id: "Cash", label: "Cash Payment", src: "/icons/payment/cash.svg", alt: "Cash" },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {methods.map((method) => {
        const isSelected = selected === method.id;
        
        return (
          <NeumorphicCard
            key={method.id}
            pressed={isSelected}
            className={`cursor-pointer transition-all duration-300 ${
              isSelected ? "scale-95" : "hover:scale-102"
            }`}
          >
            <button
              onClick={() => onSelect(method.id)}
              className="w-full text-center"
            >
              <div className={`mx-auto mb-4 flex items-center justify-center`} style={{width:72,height:72}}>
                <img src={method.src} alt={method.alt} width={72} height={72} style={{display:'block'}} />
              </div>
              <h3 className={`font-semibold ${isSelected ? "text-gray-900" : "text-gray-700"}`}>
                {method.label}
              </h3>
            </button>
          </NeumorphicCard>
        );
      })}
    </div>
  );
}