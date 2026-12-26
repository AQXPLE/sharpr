"use client";

import React, { useId } from "react";
import { cn } from "@/lib/utils";

type CellKind = "white" | "red" | "redSoft";

const MATRIX_CELLS: Array<{ r: number; c: number; kind: CellKind }> = [
  { r: 0, c: 0, kind: "white" },
  { r: 0, c: 2, kind: "white" },
  { r: 0, c: 4, kind: "red" },
  { r: 1, c: 1, kind: "redSoft" },
  { r: 1, c: 3, kind: "white" },
  { r: 2, c: 0, kind: "white" },
  { r: 2, c: 2, kind: "red" },
  { r: 2, c: 4, kind: "white" },
  { r: 3, c: 1, kind: "white" },
  { r: 3, c: 3, kind: "redSoft" },
  { r: 4, c: 0, kind: "red" },
  { r: 4, c: 2, kind: "white" },
  { r: 4, c: 4, kind: "red" },
];

interface MarkProps {
  /**
   * "flat" (default): crisp non-glowing squircle for nav, footer, and compact UI (Media Kit Panels 02 & 05)
   * "glow": Primary App Icon squircle with soft Signal Red ambient glow for large displays & splash/loading (Panel 01)
   * "monochrome": Pure Mellow White unboxed 13-tile checkerboard (Panel 03)
   */
  variant?: "flat" | "glow" | "monochrome";
  className?: string;
}

export function DailyBenchmarkMark({
  variant = "flat",
  className,
}: MarkProps) {
  const uid = useId().replace(/:/g, "");

  if (variant === "monochrome") {
    const origin = 2;
    const tile = 5;
    const step = 5.75;
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 32 32"
        fill="none"
        className={cn("shrink-0 select-none", className)}
      >
        {MATRIX_CELLS.map(({ r, c }, idx) => (
          <rect
            key={idx}
            x={origin + c * step}
            y={origin + r * step}
            width={tile}
            height={tile}
            rx="0.9"
            fill="#F2EFE9"
          />
        ))}
      </svg>
    );
  }

  if (variant === "glow") {
    const origin = 13;
    const tile = 6.75;
    const step = 7.8;
    const redGlowId = `db-rg-${uid}`;
    const whiteGlowId = `db-wg-${uid}`;
    const auraId = `db-aura-${uid}`;

    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 64 64"
        fill="none"
        className={cn("shrink-0 select-none", className)}
      >
        <defs>
          <radialGradient id={auraId} cx="54%" cy="54%" r="48%">
            <stop offset="0%" stopColor="#FF3B30" stopOpacity="0.22" />
            <stop offset="68%" stopColor="#FF3B30" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#0B0B0D" stopOpacity="0" />
          </radialGradient>
          <filter id={redGlowId} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="2.1" />
          </filter>
          <filter
            id={whiteGlowId}
            x="-30%"
            y="-30%"
            width="160%"
            height="160%"
          >
            <feGaussianBlur stdDeviation="1.1" />
          </filter>
        </defs>
        <rect x="1.5" y="1.5" width="61" height="61" rx="14" fill="#0B0B0D" />
        <rect
          x="1.5"
          y="1.5"
          width="61"
          height="61"
          rx="14"
          fill={`url(#${auraId})`}
        />
        <rect
          x="1.75"
          y="1.75"
          width="60.5"
          height="60.5"
          rx="13.75"
          stroke="#F2EFE9"
          strokeOpacity="0.24"
          strokeWidth="1.25"
        />
        <g filter={`url(#${redGlowId})`} opacity="0.72">
          {MATRIX_CELLS.filter((cell) => cell.kind !== "white").map(
            ({ r, c, kind }, idx) => (
              <rect
                key={idx}
                x={origin + c * step}
                y={origin + r * step}
                width={tile}
                height={tile}
                rx="1.2"
                fill={kind === "redSoft" ? "#FF6257" : "#FF3B30"}
              />
            )
          )}
        </g>
        <g filter={`url(#${whiteGlowId})`} opacity="0.28">
          {MATRIX_CELLS.filter((cell) => cell.kind === "white").map(
            ({ r, c }, idx) => (
              <rect
                key={idx}
                x={origin + c * step}
                y={origin + r * step}
                width={tile}
                height={tile}
                rx="1.2"
                fill="#F2EFE9"
              />
            )
          )}
        </g>
        {MATRIX_CELLS.map(({ r, c, kind }, idx) => (
          <rect
            key={idx}
            x={origin + c * step}
            y={origin + r * step}
            width={tile}
            height={tile}
            rx="1.2"
            fill={
              kind === "white"
                ? "#F2EFE9"
                : kind === "redSoft"
                  ? "#FF6A5F"
                  : "#FF3B30"
            }
          />
        ))}
      </svg>
    );
  }

  // Default: "flat" — crisp non-glowing squircle checkerboard (Media Kit Panels 02 & 05)
  const origin = 5.2;
  const tile = 3.7;
  const step = 4.475;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      fill="none"
      className={cn("shrink-0 select-none", className)}
    >
      <rect
        x="0.75"
        y="0.75"
        width="30.5"
        height="30.5"
        rx="7.2"
        fill="#0B0B0D"
        stroke="#F2EFE9"
        strokeOpacity="0.26"
        strokeWidth="1.1"
      />
      {MATRIX_CELLS.map(({ r, c, kind }, idx) => (
        <rect
          key={idx}
          x={origin + c * step}
          y={origin + r * step}
          width={tile}
          height={tile}
          rx="0.65"
          fill={kind === "white" ? "#F2EFE9" : "#FF3B30"}
        />
      ))}
    </svg>
  );
}

interface LockupProps {
  theme?: "dark" | "light";
  markClassName?: string;
  textClassName?: string;
  className?: string;
}

/**
 * Media Kit Panel 02 Wordmark Lockup:
 * Flat checkerboard squircle mark + bold condensed uppercase "DAILY BENCHMARK".
 */
export function DailyBenchmarkLockup({
  theme = "dark",
  markClassName,
  textClassName,
  className,
}: LockupProps) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-2.5",
        className
      )}
    >
      <DailyBenchmarkMark
        variant="flat"
        className={cn("h-7 w-7", markClassName)}
      />
      <span
        className={cn(
          "whitespace-nowrap font-wordmark text-[20px] font-bold uppercase leading-none tracking-[0.03em] sm:text-[22px]",
          theme === "light" ? "text-space" : "text-mellow",
          textClassName
        )}
      >
        DAILY BENCHMARK
      </span>
    </span>
  );
}
