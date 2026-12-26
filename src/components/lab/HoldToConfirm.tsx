"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface HoldToConfirmProps {
  label: string;
  holdingLabel?: string;
  confirmedLabel?: string;
  durationMs?: number;
  onConfirm: () => void;
  icon?: React.ReactNode;
  variant?: "mint" | "subtle";
  className?: string;
}

/**
 * HoldToConfirm (inspired by dqnamo.com/lab/hold-to-confirm):
 * Deliberate press-and-hold action for destructive controls.
 * Fills smoothly while held, springs back on early release, and triggers on completion.
 */
export function HoldToConfirm({
  label,
  holdingLabel = "Keep holding...",
  confirmedLabel = "Done",
  durationMs = 850,
  onConfirm,
  icon,
  variant = "subtle",
  className,
}: HoldToConfirmProps) {
  const prefersReducedMotion = useReducedMotion();
  const [holding, setHolding] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const timerRef = useRef<number | null>(null);
  const resetRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      if (resetRef.current) window.clearTimeout(resetRef.current);
    };
  }, []);

  const startHold = () => {
    if (confirmed) return;
    setHolding(true);
    timerRef.current = window.setTimeout(() => {
      setHolding(false);
      setConfirmed(true);
      onConfirm();
      resetRef.current = window.setTimeout(() => setConfirmed(false), 1800);
    }, durationMs);
  };

  const cancelHold = () => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setHolding(false);
  };

  const fillColor =
    variant === "mint" ? "bg-signal/25" : "bg-mellow/14";

  const borderColor =
    variant === "mint"
      ? "border-signal/45 text-signal hover:border-signal/80"
      : "border-mellow/15 text-mid hover:border-mellow/35 hover:text-mellow";

  return (
    <motion.button
      type="button"
      onPointerDown={startHold}
      onPointerUp={cancelHold}
      onPointerLeave={cancelHold}
      onPointerCancel={cancelHold}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          startHold();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          cancelHold();
        }
      }}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
      aria-label={`${label} (press and hold to confirm)`}
      className={cn(
        "relative inline-flex min-h-[36px] touch-none select-none items-center gap-1.5 overflow-hidden rounded-full border px-3.5 py-1.5 text-[11px] font-medium transition-colors",
        borderColor,
        className
      )}
    >
      <motion.span
        aria-hidden="true"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: holding ? 1 : 0 }}
        transition={
          holding
            ? { duration: durationMs / 1000, ease: "linear" }
            : { type: "spring", stiffness: 420, damping: 34 }
        }
        style={{ transformOrigin: "left center" }}
        className={cn("pointer-events-none absolute inset-0", fillColor)}
      />

      <span className="relative z-10 inline-flex items-center gap-1.5">
        {confirmed ? <Check className="h-3.5 w-3.5 text-signal" /> : icon}
        <span>
          {confirmed ? confirmedLabel : holding ? holdingLabel : label}
        </span>
      </span>
    </motion.button>
  );
}
