"use client";

import React from "react";

/**
 * Studio atmospheric stage (GPU-optimized for locked 60fps scrolling):
 * Pure multi-stop CSS radial gradients (zero live blur filters, zero full-screen feTurbulence)
 * so scrolling composited layers never trigger software repaints.
 */
export function MeshBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#01010D]"
      style={{
        contain: "strict",
        transform: "translateZ(0)",
        backgroundImage: [
          "radial-gradient(ellipse 68% 52% at 50% -4%, rgba(99, 49, 251, 0.56) 0%, rgba(99, 49, 251, 0.24) 38%, rgba(1, 1, 13, 0) 74%)",
          "radial-gradient(circle 420px at 6% 52%, rgba(99, 49, 251, 0.18) 0%, rgba(1, 1, 13, 0) 72%)",
          "radial-gradient(circle 460px at 92% 94%, rgba(136, 249, 192, 0.09) 0%, rgba(1, 1, 13, 0) 70%)",
        ].join(", "),
      }}
    >
      {/* Crisp architectural vertical hairlines (editorial grid) */}
      <div className="mx-auto flex h-full max-w-6xl justify-between px-6 opacity-[0.035]">
        <div className="h-full w-px bg-white" />
        <div className="hidden h-full w-px bg-white md:block" />
        <div className="hidden h-full w-px bg-white lg:block" />
        <div className="h-full w-px bg-white" />
      </div>
    </div>
  );
}
