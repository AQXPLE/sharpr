"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Flame,
  Grid3X3,
  Hash,
  Play,
  Sparkles,
  Trophy,
  TrendingUp,
  Zap,
} from "lucide-react";
import { HeroMiniGame } from "@/components/home/HeroMiniGame";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { useSharpR } from "@/context/SharpRContext";
import { formatRawScore, GAMES } from "@/lib/scoring";
import { cn } from "@/lib/utils";

const GAME_ICONS = {
  "reaction-time": Zap,
  "number-memory": Hash,
  "visual-memory": Grid3X3,
};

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
    <div className="mx-auto max-w-6xl px-4 pb-12 pt-8 sm:px-6 sm:pt-12">
      {/* HERO SECTION */}
      <section className="grid items-center gap-10 lg:grid-cols-12 lg:gap-10">
        {/* Left Copy + Social Proof Counters */}
        <div className="lg:col-span-7">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="inline-flex items-center gap-2 rounded-full border border-purple-200/80 bg-white/85 px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-electric-purple shadow-sm backdrop-blur-md"
          >
            <Sparkles className="h-3.5 w-3.5 text-electric-pink" />
            <span>Your Daily 3-Minute Cognitive Workout</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.06 }}
            className="mt-5 font-display text-5xl font-bold leading-[1.03] tracking-tight text-ink sm:text-6xl lg:text-7xl"
          >
            Get{" "}
            <span className="bg-gradient-to-r from-electric-purple via-electric-pink to-electric-orange bg-clip-text text-transparent">
              sharper
            </span>{" "}
            every day.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.12 }}
            className="mt-5 max-w-xl text-base font-medium leading-relaxed text-ink-muted sm:text-lg"
          >
            Forget ego leaderboards against strangers. Track{" "}
            <strong className="font-bold text-ink">your own</strong> reaction
            speed, number span, and spatial recall — build an unstoppable daily
            streak and watch your composite Brain Score climb.
          </motion.p>

          {/* Hero CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.18 }}
            className="mt-7 flex flex-wrap items-center gap-3.5"
          >
            <Link href={nextWorkoutRoute}>
              <motion.div
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.96 }}
                className="inline-flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-electric-purple via-electric-pink to-electric-orange px-7 py-4 font-display text-base font-bold text-white shadow-glow-pink"
              >
                <Play className="h-4 w-4 fill-white" />
                <span>
                  {isHydrated && todaysOfficialCount === 3
                    ? "Play Unlimited Practice"
                    : isHydrated && todaysOfficialCount > 0
                      ? `Continue Daily Workout (${todaysOfficialCount}/3)`
                      : "Start Today's Workout"}
                </span>
              </motion.div>
            </Link>

            <Link href="/dashboard">
              <motion.div
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center gap-2 rounded-2xl border-2 border-purple-200/80 bg-white/85 px-6 py-4 font-display text-base font-bold text-ink shadow-sm backdrop-blur-md transition hover:border-purple-300 hover:bg-white"
              >
                <BarChart3 className="h-4 w-4 text-electric-purple" />
                <span>Your Dashboard</span>
              </motion.div>
            </Link>
          </motion.div>

          {/* Big Animated Stat Counters */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.25 }}
            className="mt-10 grid grid-cols-3 gap-3 sm:gap-4"
          >
            <div className="rounded-2xl border border-white/80 bg-white/75 p-4 shadow-card backdrop-blur-md">
              <div className="bg-gradient-to-r from-electric-purple to-electric-pink bg-clip-text font-display text-2xl font-bold text-transparent sm:text-4xl">
                <AnimatedNumber
                  value={2.4}
                  decimals={1}
                  suffix="M+"
                  duration={1.15}
                  formatThousands={false}
                />
              </div>
              <div className="mt-1 text-xs font-bold text-ink-muted">
                Tests taken
              </div>
            </div>

            <div className="rounded-2xl border border-white/80 bg-white/75 p-4 shadow-card backdrop-blur-md">
              <div className="bg-gradient-to-r from-electric-pink to-electric-orange bg-clip-text font-display text-2xl font-bold text-transparent sm:text-4xl">
                <AnimatedNumber
                  value={18.4}
                  decimals={1}
                  prefix="+"
                  suffix="%"
                  duration={1.25}
                  formatThousands={false}
                />
              </div>
              <div className="mt-1 text-xs font-bold text-ink-muted">
                30-day score lift
              </div>
            </div>

            <div className="rounded-2xl border border-white/80 bg-white/75 p-4 shadow-card backdrop-blur-md">
              <div className="bg-gradient-to-r from-orange-500 to-amber-500 bg-clip-text font-display text-2xl font-bold text-transparent sm:text-4xl">
                <AnimatedNumber value={94200} duration={1.35} />
              </div>
              <div className="mt-1 text-xs font-bold text-ink-muted">
                Daily streaks alive
              </div>
            </div>
          </motion.div>
        </div>

        {/* Right Live Playable Hero Mini-Game */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 26, delay: 0.14 }}
          className="lg:col-span-5"
        >
          <HeroMiniGame />
        </motion.div>
      </section>

      {/* BENTO-STYLE GAME GRID */}
      <section className="mt-20">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-widest text-electric-purple">
              Daily Cognitive Trio
            </div>
            <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Three quick drills. One daily Brain Score.
            </h2>
          </div>
          <p className="max-w-md text-sm font-medium text-ink-muted">
            1 official run per game each day feeds your composite score — plus{" "}
            <span className="font-bold text-ink">unlimited free practice</span>{" "}
            whenever you want to warm up.
          </p>
        </div>

        {/* Asymmetric Bento Grid: 2 rows on lg (7+5 and 5+7) */}
        <div className="mt-8 grid gap-5 lg:grid-cols-12">
          {/* Card 1: Reaction Time (Span 7) */}
          {(() => {
            const game = GAMES[0];
            const Icon = GAME_ICONS[game.id];
            const done = isHydrated && hasPlayedOfficialToday(game.id);
            const todayAttempt = isHydrated
              ? getTodaysOfficialAttempt(game.id)
              : undefined;
            const pb = isHydrated ? state.personalBests[game.id] : null;

            return (
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.45 }}
                whileHover={{ y: -4 }}
                className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/90 bg-white/85 p-6 shadow-card backdrop-blur-xl transition-shadow hover:shadow-card-hover sm:p-8 lg:col-span-7"
              >
                <div
                  className={cn(
                    "pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-gradient-to-br opacity-20 blur-3xl transition-opacity group-hover:opacity-35",
                    game.gradient
                  )}
                />

                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div
                      className={cn(
                        "flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg",
                        game.gradient
                      )}
                    >
                      <Icon className="h-7 w-7 fill-white/20" />
                    </div>
                    <div>
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-orange-600">
                        {game.badgeText}
                      </span>
                      <h3 className="font-display text-2xl font-bold text-ink">
                        {game.name}
                      </h3>
                    </div>
                  </div>

                  {/* Status / PB Badges */}
                  <div className="flex flex-wrap items-center gap-2">
                    {pb && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800 ring-1 ring-amber-200/80">
                        <Trophy className="h-3 w-3 text-amber-500" />
                        PB: {formatRawScore(game.id, pb.rawValue)}
                      </span>
                    )}
                    {done && todayAttempt ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                        <CheckCircle2 className="h-3 w-3" />
                        Today: {formatRawScore(game.id, todayAttempt.rawValue)}
                      </span>
                    ) : (
                      <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-orange-600 ring-1 ring-orange-200/70">
                        Daily Official Ready
                      </span>
                    )}
                  </div>
                </div>

                <p className="mt-4 max-w-lg text-sm font-medium leading-relaxed text-ink-muted sm:text-base">
                  {game.description}
                </p>

                {/* Visual micro-preview strip + Play CTA */}
                <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-2 rounded-2xl bg-purple-950/[0.04] px-3.5 py-2 text-xs font-bold text-ink-muted">
                    <span className="h-3 w-3 rounded-full bg-rose-500" />
                    <span>→</span>
                    <span className="h-3 w-3 animate-pulse rounded-full bg-emerald-500" />
                    <span className="font-display text-ink">~215 ms target</span>
                  </div>

                  <Link href={game.route}>
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className={cn(
                        "inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r px-6 py-3 font-display text-sm font-bold text-white shadow-md",
                        game.gradient
                      )}
                    >
                      <Play className="h-4 w-4 fill-white" />
                      <span>Play</span>
                    </motion.div>
                  </Link>
                </div>
              </motion.div>
            );
          })()}

          {/* Card 2: Number Memory (Span 5) */}
          {(() => {
            const game = GAMES[1];
            const Icon = GAME_ICONS[game.id];
            const done = isHydrated && hasPlayedOfficialToday(game.id);
            const todayAttempt = isHydrated
              ? getTodaysOfficialAttempt(game.id)
              : undefined;
            const pb = isHydrated ? state.personalBests[game.id] : null;

            return (
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.45, delay: 0.08 }}
                whileHover={{ y: -4 }}
                className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/90 bg-white/85 p-6 shadow-card backdrop-blur-xl transition-shadow hover:shadow-card-hover sm:p-8 lg:col-span-5"
              >
                <div
                  className={cn(
                    "pointer-events-none absolute -right-14 -top-14 h-48 w-48 rounded-full bg-gradient-to-br opacity-20 blur-3xl transition-opacity group-hover:opacity-35",
                    game.gradient
                  )}
                />

                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={cn(
                        "flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg",
                        game.gradient
                      )}
                    >
                      <Icon className="h-7 w-7" />
                    </div>

                    {done && todayAttempt ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                        <CheckCircle2 className="h-3 w-3" />
                        {formatRawScore(game.id, todayAttempt.rawValue)}
                      </span>
                    ) : pb ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-purple-50 px-3 py-1 text-xs font-bold text-electric-purple ring-1 ring-purple-200">
                        <Trophy className="h-3 w-3 text-amber-500" />
                        PB: {formatRawScore(game.id, pb.rawValue)}
                      </span>
                    ) : null}
                  </div>

                  <span className="mt-4 block text-[11px] font-extrabold uppercase tracking-wider text-electric-purple">
                    {game.badgeText}
                  </span>
                  <h3 className="font-display text-2xl font-bold text-ink">
                    {game.name}
                  </h3>
                  <p className="mt-2 text-sm font-medium leading-relaxed text-ink-muted">
                    {game.description}
                  </p>
                </div>

                {/* Floating digit chips + Play button */}
                <div className="mt-6 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1">
                    {["7", "3", "9", "4", "8"].map((digit, idx) => (
                      <span
                        key={idx}
                        className="flex h-8 w-7 items-center justify-center rounded-lg border border-purple-200/70 bg-purple-50/80 font-display text-sm font-bold text-electric-purple"
                      >
                        {digit}
                      </span>
                    ))}
                  </div>

                  <Link href={game.route}>
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className={cn(
                        "inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r px-6 py-3 font-display text-sm font-bold text-white shadow-md",
                        game.gradient
                      )}
                    >
                      <Play className="h-4 w-4 fill-white" />
                      <span>Play</span>
                    </motion.div>
                  </Link>
                </div>
              </motion.div>
            );
          })()}

          {/* Bento Tile 3 (Span 5): Live Personal Trajectory / Streak Snapshot */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.45, delay: 0.12 }}
            whileHover={{ y: -4 }}
            className="relative flex flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-electric-purple via-electric-pink to-electric-orange p-6 text-white shadow-glow-pink sm:p-8 lg:col-span-5"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-wider backdrop-blur-sm">
                <TrendingUp className="h-3.5 w-3.5" />
                Your Trajectory
              </span>

              <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-1 font-display text-xs font-bold backdrop-blur-sm">
                <Flame className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
                {isHydrated ? currentStreak : 6}-day streak
              </span>
            </div>

            <div className="my-5">
              <div className="text-xs font-bold uppercase tracking-wider text-white/80">
                {isHydrated && todaysOfficialCount > 0
                  ? `Today's Brain Score (${todaysOfficialCount}/3)`
                  : "Current Brain Score Baseline"}
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-display text-5xl font-bold tracking-tight sm:text-6xl">
                  <AnimatedNumber
                    value={isHydrated ? displayBrainScore : 774}
                    duration={1}
                  />
                </span>
                <span className="font-display text-lg font-semibold text-white/80">
                  / 1000
                </span>
              </div>
            </div>

            <Link href="/dashboard">
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="flex items-center justify-between rounded-2xl bg-white px-5 py-3 font-display text-sm font-bold text-ink shadow-md"
              >
                <span>Open 30-Day Analytics &amp; Heatmap</span>
                <ArrowRight className="h-4 w-4 text-electric-purple" />
              </motion.div>
            </Link>
          </motion.div>

          {/* Card 3: Visual Memory (Span 7) */}
          {(() => {
            const game = GAMES[2];
            const Icon = GAME_ICONS[game.id];
            const done = isHydrated && hasPlayedOfficialToday(game.id);
            const todayAttempt = isHydrated
              ? getTodaysOfficialAttempt(game.id)
              : undefined;
            const pb = isHydrated ? state.personalBests[game.id] : null;

            return (
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.45, delay: 0.16 }}
                whileHover={{ y: -4 }}
                className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/90 bg-white/85 p-6 shadow-card backdrop-blur-xl transition-shadow hover:shadow-card-hover sm:p-8 lg:col-span-7"
              >
                <div
                  className={cn(
                    "pointer-events-none absolute -bottom-16 -right-12 h-56 w-56 rounded-full bg-gradient-to-br opacity-20 blur-3xl transition-opacity group-hover:opacity-35",
                    game.gradient
                  )}
                />

                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div
                      className={cn(
                        "flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg",
                        game.gradient
                      )}
                    >
                      <Icon className="h-7 w-7" />
                    </div>
                    <div>
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-electric-pink">
                        {game.badgeText}
                      </span>
                      <h3 className="font-display text-2xl font-bold text-ink">
                        {game.name}
                      </h3>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {pb && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800 ring-1 ring-amber-200/80">
                        <Trophy className="h-3 w-3 text-amber-500" />
                        PB: {formatRawScore(game.id, pb.rawValue)}
                      </span>
                    )}
                    {done && todayAttempt ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                        <CheckCircle2 className="h-3 w-3" />
                        Today: {formatRawScore(game.id, todayAttempt.rawValue)}
                      </span>
                    ) : (
                      <span className="rounded-full bg-pink-50 px-3 py-1 text-xs font-bold text-electric-pink ring-1 ring-pink-200/70">
                        Daily Official Ready
                      </span>
                    )}
                  </div>
                </div>

                <p className="mt-4 max-w-lg text-sm font-medium leading-relaxed text-ink-muted sm:text-base">
                  {game.description}
                </p>

                {/* Mini animated 3x3 pattern tile preview + Play button */}
                <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="grid grid-cols-3 gap-1 rounded-xl bg-purple-950/[0.05] p-1.5">
                      {[true, false, true, false, true, false, true, false, false].map(
                        (lit, idx) => (
                          <span
                            key={idx}
                            className={cn(
                              "h-3.5 w-3.5 rounded-[4px]",
                              lit
                                ? "bg-gradient-to-br from-electric-pink to-electric-orange shadow-sm"
                                : "bg-white/80"
                            )}
                          />
                        )
                      )}
                    </div>
                    <span className="text-xs font-bold text-ink-muted">
                      3×3 → 4×4 → 5×5+ expanding grids
                    </span>
                  </div>

                  <Link href={game.route}>
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className={cn(
                        "inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r px-6 py-3 font-display text-sm font-bold text-white shadow-md",
                        game.gradient
                      )}
                    >
                      <Play className="h-4 w-4 fill-white" />
                      <span>Play</span>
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
