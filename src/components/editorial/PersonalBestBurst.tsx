"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

interface PersonalBestBurstProps {
  active: boolean;
}

const DOODLE_PARTICLES = [
  { id: 1, x: -135, y: -78, rotate: -35, color: "#FF3B30", kind: "asterisk" },
  { id: 2, x: 140, y: -72, rotate: 40, color: "#F2EFE9", kind: "asterisk" },
  { id: 3, x: -95, y: -110, rotate: -18, color: "#FF3B30", kind: "tick" },
  { id: 4, x: 96, y: -108, rotate: 24, color: "#FF3B30", kind: "squiggle" },
  { id: 5, x: -155, y: 12, rotate: -65, color: "#F2EFE9", kind: "tick" },
  { id: 6, x: 158, y: 18, rotate: 55, color: "#FF3B30", kind: "asterisk" },
  { id: 7, x: -65, y: -128, rotate: -12, color: "#FF3B30", kind: "squiggle" },
  { id: 8, x: 58, y: -124, rotate: 16, color: "#F2EFE9", kind: "tick" },
] as const;

export function PersonalBestBurst({ active }: PersonalBestBurstProps) {
  const prefersReducedMotion = useReducedMotion();
  const [showToast, setShowToast] = useState(active);

  useEffect(() => {
    if (!active) return;
    setShowToast(true);
    const t = setTimeout(() => setShowToast(false), 3200);
    return () => clearTimeout(t);
  }, [active]);

  if (!active) return null;

  return (
    <>
      {!prefersReducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-16 z-20 -translate-x-1/2"
        >
          {DOODLE_PARTICLES.map((p, idx) => (
            <motion.svg
              key={p.id}
              viewBox="0 0 28 28"
              fill="none"
              initial={{ x: 0, y: 0, scale: 0.3, opacity: 0, rotate: 0 }}
              animate={{
                x: p.x,
                y: p.y,
                scale: [0.4, 1.15, 0.9],
                opacity: [0, 1, 1, 0],
                rotate: p.rotate,
              }}
              transition={{
                duration: 1.35,
                delay: idx * 0.035,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="absolute -left-3.5 -top-3.5 h-7 w-7"
            >
              {p.kind === "asterisk" && (
                <path
                  d="M14 4V24M5 9L23 19M23 9L5 19"
                  stroke={p.color}
                  strokeWidth="2.3"
                  strokeLinecap="round"
                />
              )}
              {p.kind === "tick" && (
                <path
                  d="M6 19L12 7M16 21L22 10"
                  stroke={p.color}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              )}
              {p.kind === "squiggle" && (
                <path
                  d="M4 16C7 9 11 9 14 15C17 21 21 21 24 13"
                  stroke={p.color}
                  strokeWidth="2.3"
                  strokeLinecap="round"
                />
              )}
            </motion.svg>
          ))}
        </div>
      )}

      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: 8, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            role="status"
            className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2.5 rounded-full border border-mellow/15 bg-space-elevated px-5 py-2.5 text-xs font-bold text-mellow shadow-carousel"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-signal" />
            <span>New Personal Best!</span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
