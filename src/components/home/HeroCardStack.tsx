"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { DailyBenchmarkMark } from "@/components/editorial/DailyBenchmarkLogo";
import { DoodleAsterisk, DoodleTicks } from "@/components/editorial/Doodles";
import { cn } from "@/lib/utils";

interface FloatingBadge {
  id: string;
  name: string;
  stat: string;
  alt: string;
  avatar: string;
  tone: "signal" | "mellow";
  posClass: string;
}

// Restrained to 2 high-signal badges (Brain Score + Reaction Time PB) so the composition breathes
const FLOATING_BADGES: FloatingBadge[] = [
  {
    id: "badge-score",
    name: "Elena R.",
    stat: "847 Brain Score",
    alt: "Elena R., player profile showing 847 Brain Score",
    avatar: "/collage/lifestyle-3.jpg",
    tone: "signal",
    posClass: "left-[12%] top-[0%] z-30",
  },
  {
    id: "badge-reflex",
    name: "Marcus K.",
    stat: "189ms PB",
    alt: "Marcus K., player profile showing 189ms reaction time personal best",
    avatar: "/collage/lifestyle-5.jpg",
    tone: "mellow",
    posClass: "right-[-2%] top-[30%] z-30",
  },
];

const DOT_MATRIX = [
  1, 1, 0, 1, 1, 1, 0,
  1, 0, 1, 1, 2, 1, 1,
  0, 1, 1, 2, 1, 1, 1,
];

/**
 * Focused Hero Card Stack with clear primary/secondary hierarchy:
 * One primary Composite Index card + one compact secondary telemetry accent + 2 floating stat badges.
 */
export function HeroCardStack() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="relative isolate w-full">
      {/* DESKTOP / LARGE TABLET STACKED CARDS + 2 FLOATING BADGES */}
      <div className="relative mx-auto hidden h-[395px] w-full max-w-[520px] sm:block lg:h-[420px]">
        {/* Signal Red doodle accents (brand identity) */}
        <DoodleAsterisk
          color="#FF3B30"
          className="absolute left-[2%] top-[6%] z-0 h-8 w-8 -rotate-12"
        />
        <DoodleTicks
          color="#FF3B30"
          className="absolute bottom-[8%] left-[8%] z-0 h-8 w-10 rotate-12"
        />

        {/* PRIMARY CARD — Warm Mellow White (#F2EFE9) Composite Index */}
        <motion.div
          whileHover={
            prefersReducedMotion
              ? undefined
              : {
                  rotate: -4,
                  y: -4,
                  transition: { type: "spring", stiffness: 280, damping: 24 },
                }
          }
          className="absolute left-[6%] top-[9%] z-20 w-[78%] -rotate-[6deg] rounded-[26px] border border-mellow/40 bg-mellow p-6 text-space shadow-[0_26px_60px_-18px_rgba(0,0,0,0.85)]"
        >
          <div className="flex items-center justify-between">
            <DailyBenchmarkMark variant="flat" className="h-8 w-8" />
            <span className="font-brand text-[9px] uppercase tracking-[0.18em] text-space/60">
              DAILY PASS · 6/6
            </span>
          </div>

          <div className="mt-6 flex items-end justify-between gap-4">
            <div>
              <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-space/55">
                Composite Brain Score
              </div>
              <div className="mt-1 font-archivo text-5xl leading-none tracking-tight tabular-nums text-space">
                847
                <span className="ml-1.5 font-mono text-xs font-medium text-space/50">
                  / 1000
                </span>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {DOT_MATRIX.map((val, idx) => (
                <span
                  key={idx}
                  className={cn(
                    "h-2 w-2 rounded-full",
                    val === 2
                      ? "bg-signal"
                      : val === 1
                        ? "bg-space"
                        : "bg-space/15"
                  )}
                />
              ))}
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-space/12 pt-3.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-space/65">
            <span>Personal 30-Day Baseline</span>
            <span className="text-signal">+14 pts this week</span>
          </div>
        </motion.div>

        {/* SECONDARY COMPACT ELEMENT — Embossed Space Black Telemetry Strip tucked beneath primary card */}
        <motion.div
          whileHover={
            prefersReducedMotion
              ? undefined
              : {
                  rotate: 3,
                  y: -2,
                  transition: { type: "spring", stiffness: 280, damping: 24 },
                }
          }
          className="chunky-icon absolute bottom-[7%] right-[5%] z-10 w-[58%] rotate-[5deg] rounded-[22px] border border-mellow/14 px-5 py-4 text-mellow"
        >
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-mid">
              <span className="h-1.5 w-1.5 rounded-full bg-signal" />
              <span>Today&apos;s Splits</span>
            </span>
            <span className="rounded-full bg-signal px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-mellow">
              +14 pts
            </span>
          </div>

          <div className="mt-3 font-brand text-base tracking-[0.12em] tabular-nums text-mellow">
            194 <span className="text-[11px] text-signal">MS</span> · 11{" "}
            <span className="text-[11px] text-mid">DIG</span>
          </div>
        </motion.div>

        {/* 2 FOCUSED FLOATING AVATAR STAT BADGES */}
        {FLOATING_BADGES.map((badge, idx) => (
          <motion.div
            key={badge.id}
            whileHover={
              prefersReducedMotion
                ? undefined
                : {
                    scale: 1.04,
                    y: -2,
                    transition: { type: "spring", stiffness: 400, damping: 24 },
                  }
            }
            animate={
              prefersReducedMotion
                ? undefined
                : { y: [0, idx % 2 === 0 ? -4 : 4, 0] }
            }
            transition={
              prefersReducedMotion
                ? undefined
                : {
                    duration: 4.4 + idx * 0.6,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }
            }
            className={cn(
              "absolute flex items-center gap-2.5 rounded-full py-1.5 pl-1.5 pr-4 shadow-[0_14px_30px_-8px_rgba(0,0,0,0.72)]",
              badge.tone === "signal"
                ? "border border-signal/80 bg-signal text-mellow"
                : "border border-mellow/40 bg-mellow text-space",
              badge.posClass
            )}
          >
            <img
              src={badge.avatar}
              alt={badge.alt}
              width={36}
              height={36}
              className="h-9 w-9 shrink-0 rounded-full border border-space/20 object-cover grayscale contrast-125 brightness-95"
            />
            <div className="leading-tight">
              <div
                className={cn(
                  "text-xs font-bold",
                  badge.tone === "signal" ? "text-mellow" : "text-space"
                )}
              >
                {badge.name}
              </div>
              <div
                className={cn(
                  "font-mono text-[11px] font-semibold tabular-nums",
                  badge.tone === "signal"
                    ? "text-mellow/90"
                    : "text-space/70"
                )}
              >
                {badge.stat}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* MOBILE COMPACT CARD + 2 BADGES (< sm) */}
      <div className="relative space-y-3 sm:hidden">
        <div className="relative mx-auto max-w-[330px] pb-3 pt-4">
          {/* Primary Tilted Mellow White Card */}
          <div className="-rotate-[2.5deg] rounded-[22px] border border-mellow/30 bg-mellow p-5 text-space shadow-card">
            <div className="flex items-center justify-between">
              <DailyBenchmarkMark variant="flat" className="h-7 w-7" />
              <span className="font-brand text-[9px] uppercase tracking-[0.14em] text-space/60">
                DAILY PASS · 6/6
              </span>
            </div>
            <div className="mt-4 flex items-baseline justify-between">
              <div className="font-archivo text-3xl tabular-nums text-space">
                847
                <span className="ml-1 font-mono text-xs text-space/55">
                  / 1000
                </span>
              </div>
              <span className="font-mono text-[10px] font-bold uppercase text-signal">
                +14 pts
              </span>
            </div>
          </div>

          {/* Secondary Compact Telemetry Strip */}
          <div className="chunky-icon -mt-2.5 ml-10 rotate-[2deg] rounded-[18px] border border-mellow/15 px-4 py-3 text-mellow">
            <div className="flex items-center justify-between font-brand text-[10px] tracking-[0.14em]">
              <span>194 MS · 11 DIG</span>
              <span className="font-mono text-[10px] text-mid">Today</span>
            </div>
          </div>
        </div>

        {/* Clean 2-Badge Row */}
        <div className="grid grid-cols-2 gap-2">
          {FLOATING_BADGES.map((badge) => (
            <div
              key={badge.id}
              className={cn(
                "flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-3",
                badge.tone === "signal"
                  ? "bg-signal text-mellow"
                  : "bg-mellow text-space"
              )}
            >
              <img
                src={badge.avatar}
                alt={badge.alt}
                width={28}
                height={28}
                className="h-7 w-7 shrink-0 rounded-full object-cover grayscale contrast-125"
              />
              <div className="min-w-0 leading-tight">
                <div className="truncate text-[11px] font-bold">
                  {badge.name}
                </div>
                <div
                  className={cn(
                    "truncate font-mono text-[10px] font-semibold",
                    badge.tone === "signal"
                      ? "text-mellow/90"
                      : "text-space/70"
                  )}
                >
                  {badge.stat}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
