"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ArrowUpRight, Flame } from "lucide-react";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { HeroBrain } from "@/components/home/HeroBrain";
import { useSharpR } from "@/context/SharpRContext";
import { formatRawScore, GAMES } from "@/lib/scoring";
import { cn } from "@/lib/utils";

export default function HomePage() {
  const {
    isHydrated,
    displayBrainScore,
    todaysOfficialCount,
    currentStreak,
    hasPlayedOfficialToday,
    getTodaysOfficialAttempt,
    getNextUnplayedOfficialGameRoute,
    state,
  } = useSharpR();

  const totalGames = GAMES.length;
  const nextWorkoutRoute =
    getNextUnplayedOfficialGameRoute() ?? "/games/reaction-time";

  const heroRunwayRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress: heroOpenProgress } = useScroll({
    target: heroRunwayRef,
    offset: ["start start", "end end"],
  });
  const scrollCueOpacity = useTransform(heroOpenProgress, [0, 0.72, 0.85], [0.7, 0.7, 0]);
  const scrollCueScaleX = useTransform(heroOpenProgress, [0, 0.74], [0.06, 1]);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-4 sm:px-6 sm:pt-6 lg:pt-0">
      {/* PINNED SCROLL-LOCKED HERO STAGE:
          Locked at top of desktop viewport across 250vh runway while zooming into the brain
          and opening the 4 anatomical regions + neuroscience stats before releasing into games */}
      <div
        ref={heroRunwayRef}
        className="relative lg:h-[250vh]"
      >
        <section className="relative grid items-center gap-10 lg:sticky lg:top-[68px] lg:grid-cols-12 lg:gap-6 lg:pt-7 lg:pb-8">
          {/* Left Editorial Typography */}
          <div className="lg:col-span-6">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="font-mono text-[11px] uppercase tracking-[0.24em] text-mint"
          >
            DAILY BENCHMARK // YOUR MIND VS. YESTERDAY
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.06 }}
            className="mt-4 leading-[0.88]"
          >
            <span className="block font-display text-[3.35rem] uppercase tracking-[0.015em] text-white sm:text-[5.5rem] lg:text-[6.5rem]">
              GET SHARPER
            </span>
            <span className="mt-1 block font-serif text-[2.6rem] italic font-normal tracking-tight text-mint sm:text-[4.5rem] lg:text-[5.25rem]">
              every single day.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.14 }}
            className="mt-5 max-w-lg text-base leading-relaxed text-chalk/80 sm:mt-6 sm:text-[17px]"
          >
            Skip ego leaderboards against strangers. Six quick daily
            benchmarks—reflex, digit span, spatial recall, typing, color clash,
            and mental math—distilled into one honest Brain Score.
          </motion.p>

          {/* Primary Mint Pill CTA + Secondary Link */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-7 flex flex-col items-stretch gap-4 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-5"
          >
            <Link href={nextWorkoutRoute} className="w-full sm:w-auto">
              <motion.div
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex w-full touch-manipulation items-center justify-center gap-3 rounded-full bg-mint px-7 py-4 text-xs font-bold uppercase tracking-[0.18em] text-onyx shadow-mint transition hover:bg-mint-bright sm:w-auto"
              >
                <span>
                  {isHydrated && todaysOfficialCount === totalGames
                    ? "Unlimited Free Practice"
                    : isHydrated && todaysOfficialCount > 0
                      ? `Continue Session (${todaysOfficialCount}/${totalGames})`
                      : "Start Today's Session"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </motion.div>
            </Link>

            <Link
              href="/dashboard"
              className="group inline-flex items-center justify-center gap-1.5 border-b border-white/25 pb-1 text-xs font-semibold uppercase tracking-[0.18em] text-chalk/85 transition hover:border-mint hover:text-mint sm:justify-start"
            >
              <span>Open Logbook</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </motion.div>

          {/* Animated Stat Counters with Custom Generated Icons */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.28 }}
            className="mt-9 grid grid-cols-3 gap-3 border-t border-white/15 pt-5 sm:mt-11 sm:gap-6 sm:pt-6"
          >
            <div className="flex items-start gap-2.5 sm:gap-3">
              <img
                src="/icons/stat-tests.png"
                alt="Tests taken icon"
                width={36}
                height={36}
                className="mt-0.5 hidden h-8 w-8 shrink-0 rounded-lg border border-white/10 object-cover sm:block sm:h-9 sm:w-9"
              />
              <div>
                <div className="font-display text-2xl tracking-wide text-white sm:text-4xl">
                  <AnimatedNumber
                    value={2.4}
                    decimals={1}
                    suffix="M+"
                    duration={1.05}
                    formatThousands={false}
                  />
                </div>
                <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-chalk-muted">
                  Tests Taken
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2.5 sm:gap-3">
              <img
                src="/icons/stat-lift.png"
                alt="30-day lift icon"
                width={36}
                height={36}
                className="mt-0.5 hidden h-8 w-8 shrink-0 rounded-lg border border-white/10 object-cover sm:block sm:h-9 sm:w-9"
              />
              <div>
                <div className="font-display text-2xl tracking-wide text-mint sm:text-4xl">
                  <AnimatedNumber
                    value={18.4}
                    decimals={1}
                    prefix="+"
                    suffix="%"
                    duration={1.15}
                    formatThousands={false}
                  />
                </div>
                <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-chalk-muted">
                  30-Day Lift
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2.5 sm:gap-3">
              <img
                src="/icons/stat-streaks.png"
                alt="Active streaks icon"
                width={36}
                height={36}
                className="mt-0.5 hidden h-8 w-8 shrink-0 rounded-lg border border-white/10 object-cover sm:block sm:h-9 sm:w-9"
              />
              <div>
                <div className="font-display text-2xl tracking-wide text-white sm:text-4xl">
                  <AnimatedNumber value={94200} duration={1.25} />
                </div>
                <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-chalk-muted">
                  Active Streaks
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Right Sculpted 3D Brain — Zoom-In + Exploded Anatomical Regions */}
        <HeroBrain progress={heroOpenProgress} />

        {/* Subtle desktop scroll-open progress cue */}
        <motion.div
          style={{ opacity: scrollCueOpacity }}
          className="pointer-events-none hidden lg:col-span-12 lg:flex lg:items-center lg:gap-3 lg:pt-2"
        >
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-chalk-subtle">
            Scroll to explore the brain
          </span>
          <div className="h-[1.5px] w-28 overflow-hidden rounded-full bg-white/10">
            <motion.div
              style={{ scaleX: scrollCueScaleX, transformOrigin: "left" }}
              className="h-full w-full bg-mint"
            />
          </div>
        </motion.div>
        </section>
      </div>

      {/* BENTO GRID — ALL 6 DAILY GAMES + TRAJECTORY TILE (7+5, 6+6, 4+4+4) */}
      <section className="mt-14 sm:mt-16 lg:mt-8">
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-mint">
              Daily Benchmarks
            </div>
            <h2 className="mt-1.5 font-sans text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Six daily drills, one Brain Score.
            </h2>
          </div>

          <div className="max-w-xs space-y-1 font-mono text-[10px] uppercase tracking-[0.16em] text-chalk-muted sm:text-right">
            <div className="border-b border-white/10 pb-1">
              1 Official Run Per Game Daily
            </div>
            <div>Unlimited Free Practice Always</div>
          </div>
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-12">
          {/* ROW 1: 01 Reaction Time (7) + 02 Number Memory (5) */}
          {(() => {
            const game = GAMES[0];
            const done = isHydrated && hasPlayedOfficialToday(game.id);
            const todayAttempt = isHydrated
              ? getTodaysOfficialAttempt(game.id)
              : undefined;
            const pb = isHydrated ? state.personalBests[game.id] : null;

            return (
              <div className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/12 bg-onyx-surface/90 p-6 transition-colors hover:border-mint/45 sm:p-8 lg:col-span-7">
                <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-indigo-electric/25 blur-3xl" />

                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-mint">
                      {game.badgeText}
                    </div>
                    <h3 className="mt-1.5 font-display text-3xl uppercase tracking-wide text-white sm:text-4xl">
                      {game.name}
                    </h3>
                  </div>

                  <div className="flex flex-wrap gap-2 font-mono text-[10px] uppercase tracking-widest">
                    {pb && (
                      <span className="rounded-full border border-white/15 px-3 py-1 text-chalk-muted">
                        PB {formatRawScore(game.id, pb.rawValue)}
                      </span>
                    )}
                    {done && todayAttempt ? (
                      <span className="rounded-full bg-mint/15 px-3 py-1 font-semibold text-mint">
                        Today {formatRawScore(game.id, todayAttempt.rawValue)}
                      </span>
                    ) : (
                      <span className="rounded-full border border-mint/40 px-3 py-1 text-mint">
                        Official Ready
                      </span>
                    )}
                  </div>
                </div>

                <p className="mt-4 max-w-md text-sm leading-relaxed text-chalk-muted">
                  {game.description}
                </p>

                <div className="mt-7 flex flex-wrap items-end justify-between gap-4 border-t border-white/10 pt-5">
                  <div className="flex items-center gap-3">
                    <div className="flex items-end gap-1">
                      {[14, 24, 18, 30, 12, 22, 28, 16].map((h, idx) => (
                        <span
                          key={idx}
                          style={{ height: `${h}px` }}
                          className={cn(
                            "w-1 rounded-full",
                            idx === 3 || idx === 6
                              ? "bg-mint"
                              : "bg-indigo-electric/70"
                          )}
                        />
                      ))}
                    </div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-chalk-subtle">
                      <div className="text-chalk">Sub-ms Capture</div>
                      <div>Zero-lag pointerdown</div>
                    </div>
                  </div>

                  <Link href={game.route}>
                    <div className="inline-flex items-center gap-2 rounded-xl bg-mint px-5 py-2.5 text-xs font-bold text-onyx transition hover:bg-mint-bright">
                      <span>Play</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </div>
                  </Link>
                </div>
              </div>
            );
          })()}

          {(() => {
            const game = GAMES[1];
            const done = isHydrated && hasPlayedOfficialToday(game.id);
            const todayAttempt = isHydrated
              ? getTodaysOfficialAttempt(game.id)
              : undefined;
            const pb = isHydrated ? state.personalBests[game.id] : null;

            return (
              <div className="group relative flex flex-col justify-between overflow-hidden rounded-3xl bg-indigo-electric p-6 text-white shadow-indigo sm:p-8 lg:col-span-5">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-6 -right-3 select-none font-display text-[7.5rem] leading-none text-white/[0.08]"
                >
                  73948
                </div>

                <div>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-mint">
                      {game.badgeText}
                    </span>
                    <div className="flex flex-wrap gap-1.5 font-mono text-[10px] uppercase tracking-widest">
                      {pb && (
                        <span className="rounded-full bg-white/15 px-2.5 py-1 text-white">
                          PB {formatRawScore(game.id, pb.rawValue)}
                        </span>
                      )}
                      {done && todayAttempt ? (
                        <span className="rounded-full bg-onyx/40 px-2.5 py-1 text-mint">
                          {formatRawScore(game.id, todayAttempt.rawValue)}
                        </span>
                      ) : (
                        <span className="rounded-full bg-onyx/30 px-2.5 py-1 text-mint">
                          Ready
                        </span>
                      )}
                    </div>
                  </div>

                  <h3 className="mt-2 font-display text-3xl uppercase tracking-wide text-white sm:text-4xl">
                    {game.name}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-white/85">
                    {game.description}
                  </p>
                </div>

                <div className="relative z-10 mt-7 flex items-center justify-between border-t border-white/20 pt-5">
                  <span className="font-mono text-[11px] tracking-[0.14em] text-mint">
                    1s Flash · +1 Digit
                  </span>

                  <Link href={game.route}>
                    <div className="inline-flex items-center gap-2 rounded-xl bg-onyx px-5 py-2.5 text-xs font-bold text-mint transition hover:bg-mint hover:text-onyx">
                      <span>Play</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </div>
                  </Link>
                </div>
              </div>
            );
          })()}

          {/* ROW 2: 04 Typing Speed (6) + 03 Visual Memory (6) */}
          {(() => {
            const game = GAMES[3];
            const done = isHydrated && hasPlayedOfficialToday(game.id);
            const todayAttempt = isHydrated
              ? getTodaysOfficialAttempt(game.id)
              : undefined;
            const pb = isHydrated ? state.personalBests[game.id] : null;

            return (
              <div className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/12 bg-onyx-surface/90 p-6 transition-colors hover:border-mint/45 sm:p-8 lg:col-span-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-mint">
                      {game.badgeText}
                    </div>
                    <h3 className="mt-1.5 font-display text-3xl uppercase tracking-wide text-white sm:text-4xl">
                      {game.name}
                    </h3>
                  </div>

                  <div className="flex flex-wrap gap-2 font-mono text-[10px] uppercase tracking-widest">
                    {pb && (
                      <span className="rounded-full border border-white/15 px-3 py-1 text-chalk-muted">
                        PB {formatRawScore(game.id, pb.rawValue)}
                      </span>
                    )}
                    {done && todayAttempt ? (
                      <span className="rounded-full bg-mint/15 px-3 py-1 font-semibold text-mint">
                        Today {formatRawScore(game.id, todayAttempt.rawValue)}
                      </span>
                    ) : (
                      <span className="rounded-full border border-mint/40 px-3 py-1 text-mint">
                        Official 30s
                      </span>
                    )}
                  </div>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-chalk-muted">
                  {game.description}
                </p>

                <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] text-chalk-muted">
                    {["15s", "30s", "60s", "120s"].map((dur) => (
                      <span
                        key={dur}
                        className={cn(
                          "rounded-md border px-2 py-0.5",
                          dur === "30s"
                            ? "border-mint/40 bg-mint/10 text-mint"
                            : "border-white/10 bg-onyx"
                        )}
                      >
                        {dur}
                      </span>
                    ))}
                  </div>

                  <Link href={game.route}>
                    <div className="inline-flex items-center gap-2 rounded-xl bg-mint px-5 py-2.5 text-xs font-bold text-onyx transition hover:bg-mint-bright">
                      <span>Play</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </div>
                  </Link>
                </div>
              </div>
            );
          })()}

          {(() => {
            const game = GAMES[2];
            const done = isHydrated && hasPlayedOfficialToday(game.id);
            const todayAttempt = isHydrated
              ? getTodaysOfficialAttempt(game.id)
              : undefined;
            const pb = isHydrated ? state.personalBests[game.id] : null;

            return (
              <div className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/12 bg-onyx-surface/90 p-6 transition-colors hover:border-indigo-electric/70 sm:p-8 lg:col-span-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-mint">
                      {game.badgeText}
                    </div>
                    <h3 className="mt-1.5 font-display text-3xl uppercase tracking-wide text-white sm:text-4xl">
                      {game.name}
                    </h3>
                  </div>

                  <div className="flex flex-wrap gap-2 font-mono text-[10px] uppercase tracking-widest">
                    {pb && (
                      <span className="rounded-full border border-white/15 px-3 py-1 text-chalk-muted">
                        PB {formatRawScore(game.id, pb.rawValue)}
                      </span>
                    )}
                    {done && todayAttempt ? (
                      <span className="rounded-full bg-mint/15 px-3 py-1 font-semibold text-mint">
                        Today {formatRawScore(game.id, todayAttempt.rawValue)}
                      </span>
                    ) : (
                      <span className="rounded-full border border-mint/40 px-3 py-1 text-mint">
                        Official Ready
                      </span>
                    )}
                  </div>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-chalk-muted">
                  {game.description}
                </p>

                <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                  <div className="flex items-center gap-3">
                    <div className="grid grid-cols-3 gap-1 rounded-lg border border-white/10 bg-onyx p-1.5">
                      {[true, false, true, false, true, false, true, false, false].map(
                        (lit, idx) => (
                          <span
                            key={idx}
                            className={cn(
                              "h-2.5 w-2.5 rounded-[2px]",
                              lit ? "bg-mint" : "bg-white/10"
                            )}
                          />
                        )
                      )}
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-chalk-subtle">
                      3×3 → 7×7 Grids
                    </span>
                  </div>

                  <Link href={game.route}>
                    <div className="inline-flex items-center gap-2 rounded-xl bg-mint px-5 py-2.5 text-xs font-bold text-onyx transition hover:bg-mint-bright">
                      <span>Play</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </div>
                  </Link>
                </div>
              </div>
            );
          })()}

          {/* ROW 3: 05 Color Clash (4) + 06 Speed Math (4) + Your Trajectory (4) */}
          {(() => {
            const game = GAMES[4];
            const done = isHydrated && hasPlayedOfficialToday(game.id);
            const todayAttempt = isHydrated
              ? getTodaysOfficialAttempt(game.id)
              : undefined;
            const pb = isHydrated ? state.personalBests[game.id] : null;

            return (
              <div className="flex flex-col justify-between rounded-3xl border border-white/12 bg-onyx-surface/90 p-6 transition-colors hover:border-mint/45 sm:p-7 lg:col-span-4">
                <div>
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider">
                    <span className="text-mint">{game.badgeText}</span>
                    {pb && (
                      <span className="text-chalk-muted">
                        PB {formatRawScore(game.id, pb.rawValue)}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 font-display text-3xl uppercase tracking-wide text-white">
                    {game.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-chalk-muted">
                    {game.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
                  <span className="font-mono text-xs font-bold text-mint">
                    {done && todayAttempt
                      ? formatRawScore(game.id, todayAttempt.rawValue)
                      : "30s · 60s"}
                  </span>
                  <Link href={game.route}>
                    <div className="inline-flex items-center gap-1.5 rounded-xl bg-mint px-4 py-2 text-xs font-bold text-onyx transition hover:bg-mint-bright">
                      <span>Play</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </div>
                  </Link>
                </div>
              </div>
            );
          })()}

          {(() => {
            const game = GAMES[5];
            const done = isHydrated && hasPlayedOfficialToday(game.id);
            const todayAttempt = isHydrated
              ? getTodaysOfficialAttempt(game.id)
              : undefined;
            const pb = isHydrated ? state.personalBests[game.id] : null;

            return (
              <div className="flex flex-col justify-between rounded-3xl border border-white/12 bg-onyx-surface/90 p-6 transition-colors hover:border-indigo-electric/70 sm:p-7 lg:col-span-4">
                <div>
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider">
                    <span className="text-mint">{game.badgeText}</span>
                    {pb && (
                      <span className="text-chalk-muted">
                        PB {formatRawScore(game.id, pb.rawValue)}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 font-display text-3xl uppercase tracking-wide text-white">
                    {game.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-chalk-muted">
                    {game.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
                  <span className="font-mono text-xs font-bold text-chalk-muted">
                    {done && todayAttempt
                      ? formatRawScore(game.id, todayAttempt.rawValue)
                      : "30s · 60s · 90s"}
                  </span>
                  <Link href={game.route}>
                    <div className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-electric px-4 py-2 text-xs font-bold text-white transition hover:bg-indigo-glow">
                      <span>Play</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </div>
                  </Link>
                </div>
              </div>
            );
          })()}

          {/* Companion Bento Tile: Personal Trajectory */}
          <div className="flex flex-col justify-between rounded-3xl border border-mint/30 bg-onyx-surface p-6 sm:p-7 lg:col-span-4">
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em]">
              <span className="text-mint">Your Trajectory</span>
              <span className="inline-flex items-center gap-1 text-chalk">
                <Flame className="h-3.5 w-3.5 fill-mint text-mint" />
                {isHydrated ? currentStreak : 0}{" "}
                {currentStreak === 1 ? "day" : "days"}
              </span>
            </div>

            <div className="my-5">
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-chalk-muted">
                {isHydrated && todaysOfficialCount > 0
                  ? `Today's Brain Score (${todaysOfficialCount}/${totalGames})`
                  : isHydrated && displayBrainScore > 0
                    ? "Current Brain Index"
                    : "Ready for Day 1"}
              </div>
              <div className="mt-1.5 flex items-baseline gap-2">
                <span className="font-display text-6xl leading-none tracking-wide text-white">
                  <AnimatedNumber
                    value={isHydrated ? displayBrainScore : 0}
                    duration={1}
                  />
                </span>
                <span className="font-mono text-sm text-chalk-subtle">
                  / 1000
                </span>
              </div>
            </div>

            <Link href="/dashboard">
              <div className="flex items-center justify-between border-t border-white/10 pt-4 text-xs font-bold uppercase tracking-[0.14em] text-mint">
                <span>Open 30-Day Dashboard</span>
                <ArrowUpRight className="h-4 w-4" />
              </div>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
