"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface DoodleProps {
  className?: string;
  color?: string;
}

/**
 * Hand-drawn marker-style wavy underline swipe (Signal Red #FF3B30).
 */
export function HandUnderline({
  className,
  color = "#FF3B30",
}: DoodleProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 220 20"
      fill="none"
      preserveAspectRatio="none"
      className={cn("pointer-events-none select-none", className)}
    >
      <motion.path
        d="M4 13.5C34 7.8 71 15.2 110 10.6C149 6.1 184 12.8 216 8.2"
        stroke={color}
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0.4 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.7, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  );
}

/**
 * Thin, single-weight imperfect hand-drawn asterisk doodle (Signal Red #FF3B30).
 */
export function DoodleAsterisk({
  className,
  color = "#FF3B30",
}: DoodleProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 48"
      fill="none"
      className={cn("pointer-events-none select-none", className)}
    >
      <path
        d="M24.8 5.2C24.2 17.5 23.6 30.8 24.4 42.6M7.5 16.4C18.2 21.8 29.8 27.1 40.9 31.8M41.2 15.3C30.4 21.5 18.8 27.2 7.2 33.4"
        stroke={color}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Loose hand-drawn circular scribble loop (Signal Red #FF3B30).
 */
export function DoodleScribbleLoop({
  className,
  color = "#FF3B30",
}: DoodleProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 88 54"
      fill="none"
      className={cn("pointer-events-none select-none", className)}
    >
      <path
        d="M19 37C6 29 9 11 31 7C55 3 82 12 80 28C78 44 48 49 25 45C11 42 5 30 16 19C27 9 54 9 71 17"
        stroke={color}
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Three short hand-drawn editorial tick marks (Signal Red #FF3B30).
 */
export function DoodleTicks({
  className,
  color = "#FF3B30",
}: DoodleProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 44 36"
      fill="none"
      className={cn("pointer-events-none select-none", className)}
    >
      <path
        d="M8 29L15 16M21 25L24 9M33 27L39 17"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
