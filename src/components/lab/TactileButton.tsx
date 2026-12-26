"use client";

import React from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface TactileButtonProps {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: "signal" | "outline" | "mellow" | "ink" | "indigo" | "mint" | "obsidian";
  className?: string;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  labelKey?: string;
}

/**
 * TactileButton (Space Black / Mellow White / Signal Red):
 * Primary actions: solid Signal Red (#FF3B30) with Mellow White (#F2EFE9) text.
 * Secondary actions: outlined Mellow White / transparent fill.
 */
export function TactileButton({
  children,
  href,
  onClick,
  variant = "signal",
  className,
  type = "button",
  disabled = false,
  labelKey,
}: TactileButtonProps) {
  const prefersReducedMotion = useReducedMotion();

  const isPrimary =
    variant === "signal" ||
    variant === "ink" ||
    variant === "indigo" ||
    variant === "mint";

  const surfaceStyles =
    variant === "mellow"
      ? "bg-mellow text-space border border-mellow hover:bg-mellow-dim"
      : isPrimary
        ? "bg-signal text-mellow border border-signal hover:bg-signal-hover"
        : "bg-transparent text-mellow border border-mellow/25 hover:border-mellow/60 hover:bg-mellow/[0.06]";

  const sharedClasses = cn(
    "relative inline-flex min-h-[48px] select-none items-center justify-center rounded-full px-7 text-sm font-semibold transition-all",
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal",
    disabled && "pointer-events-none opacity-45",
    surfaceStyles,
    className
  );

  const innerContent = (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span
        key={labelKey ?? (typeof children === "string" ? children : "content")}
        initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
        className="inline-flex items-center gap-2 whitespace-nowrap"
      >
        {children}
      </motion.span>
    </AnimatePresence>
  );

  const motionProps = prefersReducedMotion
    ? {}
    : {
        whileHover: { scale: 1.02, y: -1 },
        whileTap: { scale: 0.98, y: 1 },
        transition: { type: "spring" as const, stiffness: 520, damping: 32, mass: 0.6 },
      };

  if (href) {
    return (
      <Link href={href} className="inline-flex rounded-full">
        <motion.span layout={!prefersReducedMotion} {...motionProps} className={sharedClasses}>
          {innerContent}
        </motion.span>
      </Link>
    );
  }

  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      layout={!prefersReducedMotion}
      {...motionProps}
      className={sharedClasses}
    >
      {innerContent}
    </motion.button>
  );
}
