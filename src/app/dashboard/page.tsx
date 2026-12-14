"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Check, Flame } from "lucide-react";
import { useSharpR } from "@/context/SharpRContext";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { BrainScoreChart } from "@/components/dashboard/BrainScoreChart";
import { ActivityHeatmap } from "@/components/dashboard/ActivityHeatmap";
import { formatRawScore, GAMES, getScoreTierLabel } from "@/lib/scoring";
import { cn, formatWeekdayShort, getRelativeDateKey } from "@/lib/utils";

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

  const scoreToShow = isHydrated ? displayBrainScore : 0;
  const hasAnyScore = scoreToShow > 0;
  const tier = hasAnyScore
    ? getScoreTierLabel(scoreToShow)
    : { code: "NEW", label: "Unranked" };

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
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6 sm:pt-10">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-3 border-b border-white/10 pb-6 sm:flex-row sm:items-end">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-mint">
            Personal Logbook
          </div>
          <h1 className="mt-1.5 font-sans text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Your Cognitive Dashboard
          </h1>
        </div>

        <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-chalk-muted">
          {isHydrated && todaysOfficialCount === GAMES.length ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-mint/15 px-3.5 py-1.5 text-mint">
              <Check className="h-3.5 w-3.5" />
              {GAMES.length}/{GAMES.length} Daily Benchmarks Logged
            </span>
          ) : (
            <span>
              Play any of today&apos;s {GAMES.length} official drills to update
              your score
            </span>
          )}
        </div>
      </div>

      {/* TOP ROW: Brain Score Hero (Span 8) + Streak Instrument (Span 4) */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Composite Brain Score — Electric Indigo Stage Card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-electric via-indigo-deep to-onyx p-6 text-white shadow-indigo sm:p-8 lg:col-span-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.22em]">
            <span className="text-mint">
              {isHydrated && todaysCompositeScore !== null
                ? `Today's Brain Score · ${todaysOfficialCount} of ${GAMES.length}`
                : hasAnyScore
                  ? `Latest Baseline Index · 0 of ${GAMES.length} Today`
                  : `Today's Brain Score · 0 of ${GAMES.length} Completed`}
            </span>
            <span className="rounded-full border border-white/25 px-3 py-0.5 text-white">
              {tier.code} · {tier.label}
            </span>
          </div>

          <div className="mt-5 flex items-baseline gap-2.5 sm:gap-3">
            <span className="font-display text-6xl leading-none tracking-wide text-white sm:text-[6.5rem]">
              <AnimatedNumber value={scoreToShow} duration={1.05} />
            </span>
            <span className="font-mono text-base text-white/60 sm:text-lg">/ 1000</span>
          </div>

          <p className="mt-2 max-w-md text-xs leading-relaxed text-white/80 sm:text-sm">
            {isHydrated && todaysOfficialCount === 0
              ? hasAnyScore
                ? "Showing your most recent baseline score. Run today's drills below to post today's official index."
                : "Your logbook is fresh. Complete any of the 6 drills below to establish your first official Brain Score."
              : isHydrated && todaysOfficialCount < GAMES.length
                ? `Provisional average from ${todaysOfficialCount} benchmark${todaysOfficialCount === 1 ? "" : "s"} today—finish more drills to refine your score.`
                : `All ${GAMES.length} daily benchmarks locked in for today. Unlimited free practice remains open.`}
          </p>

          {/* 6 Daily Pillars */}
          <div className="mt-7 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
            {GAMES.map((game) => {
              const attempt = isHydrated
                ? getTodaysOfficialAttempt(game.id)
                : undefined;

              return (
                <Link key={game.id} href={game.route}>
                  <motion.div
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex h-full flex-col justify-between rounded-2xl border border-white/15 bg-onyx/45 p-4 backdrop-blur-md transition hover:border-mint/60"
                  >
                    <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em]">
                      <span className="text-chalk-muted">
                        {game.indexLabel} {game.shortName}
                      </span>
                      {attempt ? (
                        <Check className="h-3.5 w-3.5 text-mint" />
                      ) : (
                        <span className="text-mint">OPEN</span>
                      )}
                    </div>

                    {attempt ? (
                      <div className="mt-3">
                        <div className="font-display text-2xl tracking-wide text-mint">
                          {attempt.normalizedScore}{" "}
                          <span className="font-mono text-[10px] text-white/60">
                            PTS
                          </span>
                        </div>
                        <div className="font-mono text-[11px] text-white/75">
                          {formatRawScore(game.id, attempt.rawValue)}
                        </div>
                      </div>
                    ) : (
                      <div className="mt-3 flex items-center justify-between font-mono text-[11px] font-semibold uppercase tracking-wider text-white">
                        <span>Run Drill</span>
                        <ArrowRight className="h-3.5 w-3.5 text-mint" />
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
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="flex flex-col justify-between rounded-3xl border border-white/12 bg-onyx-surface/90 p-6 shadow-panel sm:p-7 lg:col-span-4"
        >
          <div>
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em]">
              <span className="text-mint">STREAK COUNTER</span>
              <span className="text-chalk-muted">
                BEST {isHydrated ? bestStreak : 0}D
              </span>
            </div>

            <div className="mt-6 flex items-center gap-4">
              <motion.div
                animate={{ scale: [1, 1.07, 1] }}
                transition={{ duration: 2.6, repeat: Infinity }}
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-mint/40 bg-mint/15 text-mint shadow-[0_0_25px_-5px_rgba(136,249,192,0.4)]"
              >
                <Flame className="h-8 w-8 fill-mint text-mint" />
              </motion.div>

              <div>
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-7xl leading-none tracking-wide text-white">
                    <AnimatedNumber
                      value={isHydrated ? currentStreak : 0}
                      duration={0.9}
                    />
                  </span>
                  <span className="font-sans text-base font-medium text-chalk-muted">
                    {currentStreak === 1 ? "day" : "days"}
                  </span>
                </div>
                <div className="mt-1 text-xs text-chalk-muted">
                  {isHydrated && todaysOfficialCount > 0
                    ? "Today's check-in is locked."
                    : currentStreak === 0
                      ? "Play 1 official drill today to start Day 1."
                      : `Play 1 official drill to reach day ${currentStreak + 1}.`}
                </div>
              </div>
            </div>
          </div>

          {/* 7-Day Rolling Check-In Grid */}
          <div className="mt-7 border-t border-white/10 pt-5">
            <div className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-chalk-subtle">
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
                      "flex aspect-square w-full max-w-[36px] items-center justify-center rounded-xl transition",
                      day.played
                        ? "bg-mint text-onyx shadow-[0_0_14px_rgba(136,249,192,0.35)]"
                        : day.isToday
                          ? "border border-dashed border-mint/70 bg-mint/10 text-mint"
                          : "border border-white/10 bg-onyx text-chalk-subtle"
                    )}
                  >
                    {day.played ? (
                      <Flame className="h-4 w-4 fill-onyx" />
                    ) : (
                      <span className="font-mono text-xs">·</span>
                    )}
                  </div>
                  <span
                    className={cn(
                      "font-mono text-[10px]",
                      day.isToday ? "text-mint" : "text-chalk-subtle"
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
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-mint py-2.5 text-xs font-bold text-onyx transition hover:bg-mint-bright"
              >
                <span>Extend streak now</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </motion.div>
      </div>

      {/* 30-DAY LINE CHART */}
      <div className="mt-6">
        <BrainScoreChart data={chart30Days} isHydrated={isHydrated} />
      </div>

      {/* CONSISTENCY HEATMAP */}
      <div className="mt-6">
        <ActivityHeatmap weeks={heatmapWeeks} />
      </div>
    </div>
  );
}
