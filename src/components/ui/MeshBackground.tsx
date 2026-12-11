"use client";

import React from "react";

export function MeshBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#FDFBFF]"
    >
      {/* Top-left electric purple / violet mesh orb */}
      <div
        className="animate-float absolute -left-32 -top-32 h-[520px] w-[520px] rounded-full opacity-35 blur-[110px]"
        style={{
          background:
            "radial-gradient(circle, rgba(124,58,237,0.75) 0%, rgba(168,85,247,0.35) 55%, transparent 75%)",
        }}
      />

      {/* Top-right vivid pink / tangerine mesh orb */}
      <div
        className="animate-float-delayed absolute -right-24 -top-16 h-[500px] w-[500px] rounded-full opacity-35 blur-[115px]"
        style={{
          background:
            "radial-gradient(circle, rgba(255,107,44,0.7) 0%, rgba(236,72,153,0.5) 50%, transparent 75%)",
        }}
      />

      {/* Mid-page magenta / amber warm glow */}
      <div
        className="animate-float absolute left-1/2 top-[38%] h-[460px] w-[640px] -translate-x-1/2 rounded-full opacity-25 blur-[130px]"
        style={{
          background:
            "radial-gradient(circle, rgba(236,72,153,0.6) 0%, rgba(255,184,0,0.35) 55%, transparent 78%)",
        }}
      />

      {/* Bottom electric violet accent */}
      <div
        className="animate-float-delayed absolute -bottom-36 left-1/4 h-[420px] w-[520px] rounded-full opacity-25 blur-[120px]"
        style={{
          background:
            "radial-gradient(circle, rgba(139,92,246,0.65) 0%, rgba(255,46,147,0.3) 55%, transparent 78%)",
        }}
      />

      {/* Subtle architectural dot matrix for crisp visual texture */}
      <div
        className="absolute inset-0 opacity-[0.28]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(124, 58, 237, 0.16) 1px, transparent 1px)",
          backgroundSize: "26px 26px",
        }}
      />
    </div>
  );
}
