"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Activity, ArrowRight, Check, Flame } from "lucide-react";
import { useSharpR } from "@/context/SharpRContext";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { HandUnderline } from "@/components/editorial/Doodles";
import { GameDoodleIcon } from "@/components/editorial/GameDoodleIcon";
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
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6 sm:pt-12">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-3 border-b border-mellow/10 pb-6 sm:flex-row sm:items-end">
        <div>
          <div className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-signal">
            Personal Logbook
          </div>
          <h1 className="mt-1.5 font-archivo text-3xl tracking-tight text-mellow sm:text-4xl">
            Your Cognitive{" "}
            <span className="relative inline-block">
              Dashboard
              <HandUnderline
                color="#FF3B30"
                className="absolute -bottom-1.5 left-0 h-3 w-full"
              />
            </span>
          </h1>
        </div>

        <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-mid">
          {isHydrated && todaysOfficialCount === GAMES.length ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-signal/35 bg-signal-soft px-3.5 py-1.5 font-semibold text-signal">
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

      {/* TOP ROW: Brain Score Card (Span 8) + Streak Card (Span 4) */}
      <div className="grid gap-5 lg:grid-cols-12">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="rounded-[28px] border border-mellow/10 bg-space-elevated p-6 shadow-card sm:p-8 lg:col-span-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] font-bold uppercase tracking-[0.18em]">
            <span className="inline-flex items-center gap-2 text-signal">
              <span className="chunky-icon flex h-7 w-7 items-center justify-center rounded-xl border border-mellow/12">
                <Activity className="h-3.5 w-3.5 text-signal" />
              </span>
              <span>
                {isHydrated && todaysCompositeScore !== null
                  ? `Today's Brain Score · ${todaysOfficialCount} of ${GAMES.length}`
                  : hasAnyScore
                    ? `Latest Baseline Index · 0 of ${GAMES.length} Today`
                    : `Today's Brain Score · 0 of ${GAMES.length} Completed`}
              </span>
            </span>
            <span className="rounded-full border border-mellow/12 bg-space px-3 py-1 text-mellow">
              {tier.code} · {tier.label}
            </span>
          </div>

          <div className="mt-5 flex items-baseline gap-2.5 sm:gap-3">
            <span className="font-archivo text-6xl leading-none tracking-tight text-mellow sm:text-[5.5rem]">
              <AnimatedNumber value={scoreToShow} duration={0.95} />
            </span>
            <span className="font-mono text-base text-mid sm:text-lg">
              / 1000
            </span>
          </div>

          <p className="mt-2.5 max-w-md text-xs leading-relaxed text-mid sm:text-sm">
            {isHydrated && todaysOfficialCount === 0
              ? hasAnyScore
                ? "Showing your most recent baseline score. Run today's drills below to post today's official index."
                : "Your logbook is fresh. Complete any of the 6 drills below to establish your first official Brain Score."
              : isHydrated && todaysOfficialCount < GAMES.length
                ? `Provisional average from ${todaysOfficialCount} benchmark${todaysOfficialCount === 1 ? "" : "s"} today. Finish more drills to refine your score.`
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
                    className="flex h-full flex-col justify-between rounded-2xl border border-mellow/10 bg-space p-3.5 transition hover:border-signal/50 sm:p-4"
                  >
                    <div className="flex items-center justify-between gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.12em]">
                      <span className="flex min-w-0 items-center gap-2 text-mellow">
                        <GameDoodleIcon
                          gameId={game.id}
                          className="h-7 w-7"
                        />
                        <span className="truncate">{game.shortName}</span>
                      </span>
                      {attempt ? (
                        <Check className="h-3.5 w-3.5 shrink-0 text-signal" />
                      ) : (
                        <span className="shrink-0 text-signal">OPEN</span>
                      )}
                    </div>

                    {attempt ? (
                      <div className="mt-3">
                        <div className="font-archivo text-2xl tracking-tight text-signal">
                          {attempt.normalizedScore}{" "}
                          <span className="font-mono text-[10px] font-medium text-mid">
                            PTS
                          </span>
                        </div>
                        <div className="font-mono text-[11px] text-mid">
                          {formatRawScore(game.id, attempt.rawValue)}
                        </div>
                      </div>
                    ) : (
                      <div className="mt-3 flex items-center justify-between font-mono text-[11px] font-semibold uppercase tracking-wider text-mellow">
                        <span>Run Drill</span>
                        <ArrowRight className="h-3.5 w-3.5 text-signal" />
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
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.06 }}
          className="flex flex-col justify-between rounded-[28px] border border-mellow/10 bg-space-elevated p-6 shadow-card sm:p-7 lg:col-span-4"
        >
          <div>
            <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-[0.18em]">
              <span className="text-signal">STREAK COUNTER</span>
              <span className="text-mid">
                BEST {isHydrated ? bestStreak : 0}D
              </span>
            </div>

            <div className="mt-6 flex items-center gap-4">
              <div className="chunky-icon flex h-16 w-16 shrink-0 items-center justify-center rounded-[22px] border border-signal/35 text-signal">
                <Flame className="h-8 w-8 fill-signal text-signal" />
              </div>

              <div>
                <div className="flex items-baseline gap-2">
                  <span className="font-archivo text-6xl leading-none tracking-tight text-mellow">
                    <AnimatedNumber
                      value={isHydrated ? currentStreak : 0}
                      duration={0.9}
                    />
                  </span>
                  <span className="font-sans text-base font-medium text-mid">
                    {currentStreak === 1 ? "day" : "days"}
                  </span>
                </div>
                <div className="mt-1 text-xs text-mid">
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
          <div className="mt-7 border-t border-mellow/10 pt-5">
            <div className="mb-3 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-mid">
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
                        ? "bg-signal text-mellow"
                        : day.isToday
                          ? "border border-dashed border-signal/70 bg-signal-soft text-signal"
                          : "border border-mellow/10 bg-space text-mid"
                    )}
                  >
                    {day.played ? (
                      <Flame className="h-4 w-4 fill-mellow" />
                    ) : (
                      <span className="font-mono text-xs">·</span>
                    )}
                  </div>
                  <span
                    className={cn(
                      "font-mono text-[10px]",
                      day.isToday ? "font-bold text-signal" : "text-mid"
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
                className="mt-5 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-signal py-2.5 text-xs font-semibold text-mellow transition hover:bg-signal-hover"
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
