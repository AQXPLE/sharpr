"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Flame,
  Grid3X3,
  Hash,
  Play,
  Sparkles,
  Trophy,
  Zap,
} from "lucide-react";
import { useSharpR } from "@/context/SharpRContext";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { BrainScoreChart } from "@/components/dashboard/BrainScoreChart";
import { ActivityHeatmap } from "@/components/dashboard/ActivityHeatmap";
import { ProLockedSection } from "@/components/dashboard/ProLockedSection";
import { formatRawScore, GAMES, getScoreTierLabel } from "@/lib/scoring";
import {
  cn,
  formatWeekdayShort,
  getRelativeDateKey,
} from "@/lib/utils";

const GAME_ICONS = {
  "reaction-time": Zap,
  "number-memory": Hash,
  "visual-memory": Grid3X3,
};

export default function DashboardPage() {
  const {
    isHydrated,
    displayBrainScore,
    todaysCompositeScore,
    todaysOfficialCount,
    currentStreak,
    bestStreak,
    chart30Days,
    heatmapWeeks,
    getTodaysOfficialAttempt,
    state,
  } = useSharpR();

  const scoreToShow = isHydrated ? displayBrainScore : 774;
  const tier = getScoreTierLabel(scoreToShow);

  // Rolling 7-day check-in pills (6 days ago -> Today)
  const last7Days = Array.from({ length: 7 }, (_, idx) => {
    const daysAgo = 6 - idx;
    const key = getRelativeDateKey(daysAgo);
    const rec = state.dailyRecords[key];
    const played = !!rec && Object.keys(rec.official).length > 0;
    return {
      key,
      label: daysAgo === 0 ? "Today" : formatWeekdayShort(key),
      played,
      isToday: daysAgo === 0,
    };
  });

  return (
    <div className="mx-auto max-w-6xl px-4 pb-12 pt-8 sm:px-6">
      {/* Page Title */}
      <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-electric-purple">
            <Sparkles className="h-3.5 w-3.5 text-electric-pink" />
            Personal Progress HQ
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Your Cognitive Dashboard
          </h1>
        </div>

        <div className="text-xs font-semibold text-ink-muted sm:text-sm">
          {isHydrated && todaysOfficialCount === 3 ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3.5 py-1.5 font-bold text-emerald-800">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              All 3 daily official games completed today!
            </span>
          ) : (
            <span>
              Complete all 3 official games daily to lock your full Brain Score
            </span>
          )}
        </div>
      </div>

      {/* TOP ROW: Today's Composite Brain Score (Span 8) + Streak Flame Card (Span 4) */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Composite Brain Score Hero Card */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-electric-purple via-electric-pink to-electric-orange p-6 text-white shadow-glow-pink sm:p-8 lg:col-span-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider backdrop-blur-sm">
              {isHydrated && todaysCompositeScore !== null
                ? `Today's Brain Score · ${todaysOfficialCount}/3 Logged`
                : "Latest Composite Brain Score · 0/3 Today"}
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold backdrop-blur-sm">
              <span>{tier.emoji}</span>
              <span>{tier.label}</span>
            </span>
          </div>

          <div className="mt-4 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <div className="flex items-baseline gap-2.5">
                <span className="font-display text-7xl font-bold leading-none tracking-tight sm:text-8xl">
                  <AnimatedNumber value={scoreToShow} duration={1.1} />
                </span>
                <span className="font-display text-xl font-bold text-white/80">
                  / 1000
                </span>
              </div>
              <p className="mt-2 max-w-md text-xs font-medium text-white/90 sm:text-sm">
                {isHydrated && todaysOfficialCount === 0
                  ? "Showing your latest baseline score. Play today's official games below to post today's Brain Score!"
                  : isHydrated && todaysOfficialCount < 3
                    ? `Provisional average from ${todaysOfficialCount} game${todaysOfficialCount === 1 ? "" : "s"} today — finish the remaining ${3 - todaysOfficialCount} to lock it in!`
                    : "Official 3-game composite locked in for today. Practice freely anytime!"}
              </p>
            </div>
          </div>

          {/* 3 Daily Sub-Score Breakdown Tiles */}
          <div className="mt-7 grid gap-3 sm:grid-cols-3">
            {GAMES.map((game) => {
              const Icon = GAME_ICONS[game.id];
              const attempt = isHydrated
                ? getTodaysOfficialAttempt(game.id)
                : undefined;

              return (
                <Link key={game.id} href={game.route}>
                  <motion.div
                    whileHover={{ y: -2, scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex h-full flex-col justify-between rounded-2xl bg-white/15 p-3.5 backdrop-blur-md transition hover:bg-white/25"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Icon className="h-4 w-4 text-white" />
                        <span className="text-xs font-bold">{game.shortName}</span>
                      </div>
                      {attempt ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                      ) : (
                        <span className="rounded-full bg-white/25 px-2 py-0.5 text-[10px] font-extrabold uppercase">
                          Play
                        </span>
                      )}
                    </div>

                    {attempt ? (
                      <div className="mt-2.5">
                        <div className="font-display text-xl font-bold">
                          {attempt.normalizedScore}{" "}
                          <span className="text-xs font-normal text-white/80">
                            pts
                          </span>
                        </div>
                        <div className="text-[11px] font-medium text-white/80">
                          {formatRawScore(game.id, attempt.rawValue)}
                        </div>
                      </div>
                    ) : (
                      <div className="mt-2.5 flex items-center justify-between text-xs font-bold text-amber-200">
                        <span>Log daily score</span>
                        <Play className="h-3.5 w-3.5 fill-amber-200" />
                      </div>
                    )}
                  </motion.div>
                </Link>
              );
            })}
          </div>
        </motion.div>

        {/* Streak Counter Card */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="flex flex-col justify-between rounded-3xl border border-white/90 bg-white/90 p-6 shadow-card backdrop-blur-xl sm:p-7 lg:col-span-4"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-orange-600">
                Daily Momentum
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800 ring-1 ring-amber-200/70">
                <Trophy className="h-3 w-3 text-amber-500" />
                Best: {isHydrated ? bestStreak : 14}d
              </span>
            </div>

            {/* Flame + Oversized Streak Number */}
            <div className="mt-5 flex items-center gap-4">
              <motion.div
                animate={{
                  scale: [1, 1.09, 1],
                  rotate: [0, -4, 4, 0],
                }}
                transition={{ duration: 2.5, repeat: Infinity }}
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 text-white shadow-glow-orange"
              >
                <Flame className="h-9 w-9 fill-white" />
              </motion.div>

              <div>
                <div className="flex items-baseline gap-1.5">
                  <span className="bg-gradient-to-r from-orange-500 to-pink-600 bg-clip-text font-display text-6xl font-bold leading-none text-transparent">
                    <AnimatedNumber
                      value={isHydrated ? currentStreak : 6}
                      duration={0.9}
                    />
                  </span>
                  <span className="font-display text-lg font-bold text-ink-muted">
                    days
                  </span>
                </div>
                <div className="mt-1 text-xs font-semibold text-ink-muted">
                  {isHydrated && todaysOfficialCount > 0
                    ? "Today's streak is locked in!"
                    : "Play 1 official game today to hit day " +
                      ((isHydrated ? currentStreak : 6) + 1) +
                      "!"}
                </div>
              </div>
            </div>
          </div>

          {/* 7-Day Check-In Strip */}
          <div className="mt-6">
            <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-ink-subtle">
              Last 7 Days
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {last7Days.map((day) => (
                <div
                  key={day.key}
                  className="flex flex-col items-center gap-1.5"
                >
                  <div
                    className={cn(
                      "flex h-9 w-9 items-center justify-center rounded-xl text-xs font-bold transition",
                      day.played
                        ? "bg-gradient-to-br from-orange-500 to-pink-500 text-white shadow-sm"
                        : day.isToday
                          ? "border-2 border-dashed border-orange-400 bg-orange-50 text-orange-600"
                          : "bg-purple-100/60 text-ink-subtle"
                    )}
                  >
                    {day.played ? (
                      <Flame className="h-4 w-4 fill-white" />
                    ) : (
                      <span>·</span>
                    )}
                  </div>
                  <span
                    className={cn(
                      "text-[10px] font-bold",
                      day.isToday ? "text-electric-pink" : "text-ink-subtle"
                    )}
                  >
                    {day.label}
                  </span>
                </div>
              ))}
            </div>

            {isHydrated && todaysOfficialCount === 0 && (
              <Link
                href="/games/reaction-time"
                className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl bg-orange-50 py-2.5 text-xs font-extrabold text-orange-600 transition hover:bg-orange-100"
              >
                <span>Extend streak in 10 seconds</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </motion.div>
      </div>

      {/* 30-DAY LINE CHART */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.14 }}
        className="mt-6"
      >
        <BrainScoreChart data={chart30Days} isHydrated={isHydrated} />
      </motion.div>

      {/* GITHUB-STYLE HEATMAP */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="mt-6"
      >
        <ActivityHeatmap weeks={heatmapWeeks} />
      </motion.div>

      {/* LOCKED / BLURRED PRO SECTION */}
      <motion.div
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.26 }}
        className="mt-8"
      >
        <ProLockedSection />
      </motion.div>
    </div>
  );
}
