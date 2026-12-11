"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Flame } from "lucide-react";
import { HeroMiniGame } from "@/components/home/HeroMiniGame";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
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

  const nextWorkoutRoute =
    getNextUnplayedOfficialGameRoute() ?? "/games/reaction-time";

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
      {/* EDITORIAL HERO STAGE */}
      <section className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
        {/* Left Editorial Typography */}
        <div className="lg:col-span-7">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="font-mono text-[11px] uppercase tracking-[0.24em] text-mint"
          >
            DAILY BENCHMARK // YOUR MIND VS. YESTERDAY
          </motion.div>

          {/* Monumental Anton + Italic Instrument Serif Tension */}
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.06 }}
            className="mt-4 leading-[0.88]"
          >
            <span className="block font-display text-[4.25rem] uppercase tracking-[0.015em] text-white sm:text-[5.75rem] lg:text-[6.5rem]">
              GET SHARPER
            </span>
            <span className="mt-1 block font-serif text-[3.4rem] italic font-normal tracking-tight text-mint sm:text-[4.6rem] lg:text-[5.25rem]">
              every single day.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.14 }}
            className="mt-6 max-w-lg text-base leading-relaxed text-chalk/80 sm:text-[17px]"
          >
            Skip ego leaderboards against strangers. Three crisp daily
            benchmarks—visuomotor reflex, working digit span, and spatial
            matrix recall—distilled into one honest daily Brain Score.
          </motion.p>

          {/* Primary Mint Pill CTA + Quiet Secondary Link */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-8 flex flex-wrap items-center gap-5"
          >
            <Link href={nextWorkoutRoute}>
              <motion.div
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center gap-3 rounded-full bg-mint px-7 py-4 text-xs font-bold uppercase tracking-[0.18em] text-onyx shadow-mint transition hover:bg-mint-bright"
              >
                <span>
                  {isHydrated && todaysOfficialCount === 3
                    ? "Unlimited Free Practice"
                    : isHydrated && todaysOfficialCount > 0
                      ? `Continue Session (${todaysOfficialCount}/3)`
                      : "Start Today's Session"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </motion.div>
            </Link>

            <Link
              href="/dashboard"
              className="group inline-flex items-center gap-1.5 border-b border-white/25 pb-1 text-xs font-semibold uppercase tracking-[0.18em] text-chalk/85 transition hover:border-mint hover:text-mint"
            >
              <span>Open Logbook</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </motion.div>

          {/* Editorial Hairline Metadata Strip (directly inspired by reference) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.28 }}
            className="mt-11 grid grid-cols-3 gap-6 border-t border-white/15 pt-6"
          >
            <div>
              <div className="font-display text-3xl tracking-wide text-white sm:text-4xl">
                <AnimatedNumber
                  value={2.4}
                  decimals={1}
                  suffix="M+"
                  duration={1.05}
                  formatThousands={false}
                />
              </div>
              <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-chalk-muted">
                Tests Taken
              </div>
            </div>

            <div>
              <div className="font-display text-3xl tracking-wide text-mint sm:text-4xl">
                <AnimatedNumber
                  value={18.4}
                  decimals={1}
                  prefix="+"
                  suffix="%"
                  duration={1.15}
                  formatThousands={false}
                />
              </div>
              <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-chalk-muted">
                30-Day Lift
              </div>
            </div>

            <div>
              <div className="font-display text-3xl tracking-wide text-white sm:text-4xl">
                <AnimatedNumber value={94200} duration={1.25} />
              </div>
              <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-chalk-muted">
                Active Streaks
              </div>
            </div>
          </motion.div>
        </div>

        {/* Right Live Playable Reflex Instrument */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.14 }}
          className="lg:col-span-5"
        >
          <HeroMiniGame />
        </motion.div>
      </section>

      {/* EDITORIAL BENTO GRID — THE THREE BENCHMARKS */}
      <section className="mt-24">
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.24em] text-mint">
              THE DAILY TRIO // 01 — 03
            </div>
            <h2 className="mt-2 font-display text-4xl uppercase tracking-wide text-white sm:text-5xl">
              THREE DRILLS.{" "}
              <span className="font-serif lowercase italic tracking-normal text-mint">
                one composite score.
              </span>
            </h2>
          </div>

          <div className="max-w-xs space-y-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-chalk-muted sm:text-right">
            <div className="border-b border-white/10 pb-1">
              1 OFFICIAL RUN PER GAME DAILY
            </div>
            <div>UNLIMITED FREE PRACTICE ALWAYS</div>
          </div>
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-12">
          {/* 01 / REACTION TIME (Span 7 — Dark Precision Instrument Card) */}
          {(() => {
            const game = GAMES[0];
            const done = isHydrated && hasPlayedOfficialToday(game.id);
            const todayAttempt = isHydrated
              ? getTodaysOfficialAttempt(game.id)
              : undefined;
            const pb = isHydrated ? state.personalBests[game.id] : null;

            return (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-20px" }}
                transition={{ duration: 0.45 }}
                className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/12 bg-onyx-surface/90 p-7 transition-colors hover:border-mint/45 sm:p-8 lg:col-span-7"
              >
                {/* Subtle Indigo corner spotlight */}
                <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-indigo-electric/25 blur-3xl transition-opacity group-hover:opacity-100" />

                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-mint">
                      {game.badgeText}
                    </div>
                    <h3 className="mt-2 font-display text-4xl uppercase tracking-wide text-white">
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
                        TODAY {formatRawScore(game.id, todayAttempt.rawValue)}
                      </span>
                    ) : (
                      <span className="rounded-full border border-mint/40 px-3 py-1 text-mint">
                        OFFICIAL READY
                      </span>
                    )}
                  </div>
                </div>

                <p className="mt-4 max-w-md text-sm leading-relaxed text-chalk-muted">
                  {game.description}
                </p>

                {/* Bespoke Precision Millisecond Scale Visual + CTA */}
                <div className="mt-8 flex flex-wrap items-end justify-between gap-6 border-t border-white/10 pt-6">
                  <div className="flex items-center gap-3">
                    <div className="flex items-end gap-1">
                      {[14, 24, 18, 30, 12, 22, 28, 16].map((h, idx) => (
                        <span
                          key={idx}
                          style={{ height: `${h}px` }}
                          className={cn(
                            "w-1 rounded-full transition-colors",
                            idx === 3 || idx === 6
                              ? "bg-mint"
                              : "bg-indigo-electric/70"
                          )}
                        />
                      ))}
                    </div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-chalk-subtle">
                      <div className="text-chalk">SUB-MS CAPTURE</div>
                      <div>POINTERDOWN PRECISION</div>
                    </div>
                  </div>

                  <Link href={game.route}>
                    <motion.div
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.96 }}
                      className="inline-flex items-center gap-2 rounded-full bg-mint px-6 py-3 text-[11px] font-bold uppercase tracking-[0.18em] text-onyx shadow-mint"
                    >
                      <span>Play</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </motion.div>
                  </Link>
                </div>
              </motion.div>
            );
          })()}

          {/* 02 / NUMBER MEMORY (Span 5 — Electric Indigo Solid Editorial Color-Block!) */}
          {(() => {
            const game = GAMES[1];
            const done = isHydrated && hasPlayedOfficialToday(game.id);
            const todayAttempt = isHydrated
              ? getTodaysOfficialAttempt(game.id)
              : undefined;
            const pb = isHydrated ? state.personalBests[game.id] : null;

            return (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-20px" }}
                transition={{ duration: 0.45, delay: 0.06 }}
                className="group relative flex flex-col justify-between overflow-hidden rounded-3xl bg-indigo-electric p-7 text-white shadow-indigo sm:p-8 lg:col-span-5"
              >
                {/* Oversized ghost typographic numeral art */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-6 -right-3 select-none font-display text-[8rem] leading-none text-white/[0.08]"
                >
                  73948
                </div>

                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-mint">
                      {game.badgeText}
                    </span>
                    {done && todayAttempt ? (
                      <span className="rounded-full bg-onyx/35 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-mint">
                        {formatRawScore(game.id, todayAttempt.rawValue)}
                      </span>
                    ) : pb ? (
                      <span className="rounded-full bg-white/15 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-white">
                        PB {formatRawScore(game.id, pb.rawValue)}
                      </span>
                    ) : null}
                  </div>

                  <h3 className="mt-2 font-display text-4xl uppercase tracking-wide text-white">
                    {game.name}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-white/85">
                    {game.description}
                  </p>
                </div>

                <div className="relative z-10 mt-8 flex items-center justify-between border-t border-white/20 pt-5">
                  <span className="font-mono text-[11px] tracking-[0.2em] text-mint">
                    1.0S FLASH // +1 DIGIT
                  </span>

                  <Link href={game.route}>
                    <motion.div
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.96 }}
                      className="inline-flex items-center gap-2 rounded-full bg-onyx px-6 py-3 text-[11px] font-bold uppercase tracking-[0.18em] text-mint transition hover:bg-mint hover:text-onyx"
                    >
                      <span>Play</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </motion.div>
                  </Link>
                </div>
              </motion.div>
            );
          })()}

          {/* COMPANION BENTO TILE: YOUR TRAJECTORY (Span 5) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-20px" }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-mint/30 bg-onyx-surface p-7 sm:p-8 lg:col-span-5"
          >
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em]">
              <span className="text-mint">PERSONAL TRAJECTORY</span>
              <span className="inline-flex items-center gap-1 text-chalk">
                <Flame className="h-3.5 w-3.5 fill-mint text-mint" />
                {isHydrated ? currentStreak : 6}D STREAK
              </span>
            </div>

            <div className="my-6">
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-chalk-muted">
                {isHydrated && todaysOfficialCount > 0
                  ? `Today's Brain Score (${todaysOfficialCount}/3)`
                  : "Current Brain Index"}
              </div>
              <div className="mt-2 flex items-baseline gap-2.5">
                <span className="font-display text-7xl leading-none tracking-wide text-white">
                  <AnimatedNumber
                    value={isHydrated ? displayBrainScore : 774}
                    duration={1}
                  />
                </span>
                <span className="font-mono text-sm text-chalk-subtle">
                  / 1000
                </span>
              </div>
            </div>

            <Link href="/dashboard">
              <motion.div
                whileHover={{ x: 2 }}
                className="flex items-center justify-between border-t border-white/10 pt-5 text-xs font-bold uppercase tracking-[0.18em] text-mint"
              >
                <span>Open 30-Day Curve &amp; Heatmap</span>
                <ArrowUpRight className="h-4 w-4" />
              </motion.div>
            </Link>
          </motion.div>

          {/* 03 / VISUAL MEMORY (Span 7 — Dark Spatial Matrix Card) */}
          {(() => {
            const game = GAMES[2];
            const done = isHydrated && hasPlayedOfficialToday(game.id);
            const todayAttempt = isHydrated
              ? getTodaysOfficialAttempt(game.id)
              : undefined;
            const pb = isHydrated ? state.personalBests[game.id] : null;

            return (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-20px" }}
                transition={{ duration: 0.45, delay: 0.14 }}
                className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/12 bg-onyx-surface/90 p-7 transition-colors hover:border-indigo-electric/70 sm:p-8 lg:col-span-7"
              >
                <div className="pointer-events-none absolute -bottom-24 -right-16 h-64 w-64 rounded-full bg-mint/10 blur-3xl" />

                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-mint">
                      {game.badgeText}
                    </div>
                    <h3 className="mt-2 font-display text-4xl uppercase tracking-wide text-white">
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
                        TODAY {formatRawScore(game.id, todayAttempt.rawValue)}
                      </span>
                    ) : (
                      <span className="rounded-full border border-mint/40 px-3 py-1 text-mint">
                        OFFICIAL READY
                      </span>
                    )}
                  </div>
                </div>

                <p className="mt-4 max-w-md text-sm leading-relaxed text-chalk-muted">
                  {game.description}
                </p>

                {/* Live geometric matrix graphic + CTA */}
                <div className="mt-8 flex flex-wrap items-end justify-between gap-6 border-t border-white/10 pt-6">
                  <div className="flex items-center gap-4">
                    <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-white/10 bg-onyx p-2">
                      {[true, false, true, false, true, false, true, false, false].map(
                        (lit, idx) => (
                          <span
                            key={idx}
                            className={cn(
                              "h-3 w-3 rounded-[3px]",
                              lit
                                ? "bg-mint shadow-[0_0_10px_rgba(136,249,192,0.55)]"
                                : "bg-white/10"
                            )}
                          />
                        )
                      )}
                    </div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-chalk-subtle">
                      <div className="text-chalk">3×3 → 7×7 MATRIX</div>
                      <div>3 HEARTS PER RUN</div>
                    </div>
                  </div>

                  <Link href={game.route}>
                    <motion.div
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.96 }}
                      className="inline-flex items-center gap-2 rounded-full bg-mint px-6 py-3 text-[11px] font-bold uppercase tracking-[0.18em] text-onyx shadow-mint"
                    >
                      <span>Play</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </motion.div>
                  </Link>
                </div>
              </motion.div>
            );
          })()}
        </div>
      </section>
    </div>
  );
}
