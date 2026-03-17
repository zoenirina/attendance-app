'use client';
import React from "react";

export default function SoftBackground({ children }) {
  return (
    <div className="relative bg-[#f6f6f6] w-full min-h-screen overflow-hidden">
      {/* Background (derrière) */}
      <div className="fixed top-0 left-80 w-full h-screen pointer-events-none z-0">
        {/* Orange Glow */}
        <div className="absolute inset-0">
          <div className="relative h-full w-full [&>div]:absolute [&>div]:bottom-0 [&>div]:left-[-20%] [&>div]:top-[-10%] [&>div]:h-[350px] [&>div]:w-[350px] [&>div]:rounded-full [&>div]:bg-[radial-gradient(circle_farthest-side,rgba(255,87,34,0.1),rgba(255,255,255,0))]">
            <div />
          </div>
        </div>

        {/* Green Glow Light */}
        <div className="absolute inset-0">
          <div className="relative h-full w-full [&>div]:absolute [&>div]:bottom-0 [&>div]:left-[30%] [&>div]:top-[10%] [&>div]:h-[400px] [&>div]:w-[400px] [&>div]:rounded-full [&>div]:bg-[radial-gradient(circle_farthest-side,rgba(212,255,184,0.2),rgba(255,255,255,0))]">
            <div />
          </div>
        </div>

        {/* Green Blur Spot */}
        <div className="absolute inset-0">
          <div className="absolute bottom-0 right-0 h-full w-full bg-transparent [&>div]:absolute [&>div]:bottom-0 [&>div]:right-0 [&>div]:h-[350px] [&>div]:w-[350px] [&>div]:translate-y-[20%] [&>div]:-translate-x-[30%] [&>div]:rounded-full [&>div]:bg-[rgba(109,244,173,0.4)] [&>div]:opacity-50 [&>div]:blur-[70px]">
            <div />
          </div>
        </div>

         <div className="absolute inset-0">
          <div className="absolute bottom-0 left-auto h-full w-full bg-transparent [&>div]:absolute [&>div]:bottom-0 [&>div]:left-0 [&>div]:h-[350px] [&>div]:w-[350px] [&>div]:translate-y-[20%] [&>div]:-translate-x-[30%] [&>div]:rounded-full [&>div]:bg-[rgba(56,85,155,0.2)] [&>div]:opacity-50 [&>div]:blur-[70px]">
            <div />
          </div>
        </div>
      </div>

      {/* Contenu affiché au-dessus du background */}
      <div className="relative z-10 pointer-events-auto">
        {children}
      </div>
    </div>
  );
}
