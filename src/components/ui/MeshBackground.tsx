"use client";

import React from "react";

/**
 * Studio atmospheric stage:
 * Deep Onyx Black (#01010D) canvas infused with a dramatic Electric Indigo (#6331FB)
 * spotlight stage, a whisper of Tropical Mint (#88F9C0) edge light, and analog film grain.
 */
export function MeshBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#01010D]"
    >
      {/* Dramatic top-center Electric Indigo stage wash (echoing the reference poster) */}
      <div
        className="absolute -top-[22%] left-1/2 h-[680px] w-[1150px] -translate-x-1/2 rounded-full opacity-75 blur-[135px]"
        style={{
          background:
            "radial-gradient(ellipse at center, #6331FB 0%, rgba(99, 49, 251, 0.45) 42%, rgba(1, 1, 13, 0) 75%)",
        }}
      />

      {/* Secondary asymmetric indigo pool */}
      <div
        className="absolute -left-40 top-[42%] h-[520px] w-[520px] rounded-full opacity-30 blur-[140px]"
        style={{
          background:
            "radial-gradient(circle, #6331FB 0%, rgba(99, 49, 251, 0) 72%)",
        }}
      />

      {/* Subtle Tropical Mint rim light at lower right */}
      <div
        className="absolute -bottom-48 right-[-10%] h-[460px] w-[540px] rounded-full opacity-[0.11] blur-[140px]"
        style={{
          background:
            "radial-gradient(circle, #88F9C0 0%, rgba(136, 249, 192, 0) 70%)",
        }}
      />

      {/* Crisp architectural vertical hairlines (editorial grid) */}
      <div className="mx-auto flex h-full max-w-6xl justify-between px-6 opacity-[0.035]">
        <div className="h-full w-px bg-white" />
        <div className="hidden h-full w-px bg-white md:block" />
        <div className="hidden h-full w-px bg-white lg:block" />
        <div className="h-full w-px bg-white" />
      </div>

      {/* Analog SVG film grain overlay to break digital gradient banding */}
      <svg className="absolute inset-0 h-full w-full opacity-[0.035] mix-blend-overlay">
        <filter id="sharpr-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.82"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#sharpr-grain)" />
      </svg>
    </div>
  );
}
