"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  Flame,
  RotateCcw,
  Sparkles,
  Trophy,
  TrendingUp,
  CheckCircle2,
} from "lucide-react";
import { CoreGameId } from "@/lib/monetization";
import {
  formatRawScore,
  GAME_MAP,
  getScoreTierLabel,
} from "@/lib/scoring";
import { RecordAttemptResult } from "@/lib/storage";
import { useSharpR } from "@/context/SharpRContext";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import {
  fireMicroCelebration,
  firePersonalBestConfetti,
  fireStreakCelebration,
} from "@/lib/celebrate";
import { cn } from "@/lib/utils";

interface GameResultCardProps {
  gameId: CoreGameId;
  result: RecordAttemptResult;
  onPlayAgainPractice: () => void;
  onPlayOfficialNow?: () => void;
  extraDetail?: React.ReactNode;
}

export function GameResultCard({
  gameId,
  result,
  onPlayAgainPractice,
  onPlayOfficialNow,
  extraDetail,
}: GameResultCardProps) {
  const game = GAME_MAP[gameId];
  const {
    hasPlayedOfficialToday,
    getNextUnplayedOfficialGameRoute,
    state,
  } = useSharpR();

  const officialDoneToday = hasPlayedOfficialToday(gameId);
  const nextGameRoute = getNextUnplayedOfficialGameRoute(gameId);
  const tierInfo = getScoreTierLabel(result.normalizedScore);
  const currentPb = state.personalBests[gameId];

  useEffect(() => {
    if (result.isNewPersonalBest) {
      firePersonalBestConfetti();
    } else if (result.streakIncremented) {
      fireStreakCelebration();
    } else if (result.wasOfficialRecorded && result.completedOfficialCountToday === 3) {
      fireMicroCelebration();
    }
  }, [result]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92, y: 18 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 360, damping: 26 }}
      className="relative overflow-hidden rounded-3xl border border-white/80 bg-white/95 p-6 shadow-card-hover backdrop-blur-xl sm:p-8"
    >
      {/* Ambient top glow */}
      <div
        className={cn(
          "pointer-events-none absolute -top-24 left-1/2 h-48 w-96 -translate-x-1/2 rounded-full bg-gradient-to-r opacity-25 blur-3xl",
          game.gradient
        )}
      />

      {/* Celebration Banners */}
      <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
        {result.wasOfficialRecorded ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3.5 py-1 text-xs font-extrabold text-emerald-800">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            Official Daily Score Locked ({result.completedOfficialCountToday}/3 Today)
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-100 px-3.5 py-1 text-xs font-extrabold text-electric-purple">
            <Sparkles className="h-3.5 w-3.5" />
            Free Practice Run
          </span>
        )}

        {result.isNewPersonalBest && (
          <motion.span
            initial={{ scale: 0.6, rotate: -4 }}
            animate={{ scale: [1.12, 0.96, 1.04, 1], rotate: 0 }}
            transition={{ duration: 0.55 }}
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-400 via-orange-500 to-pink-500 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wide text-white shadow-md"
          >
            <Trophy className="h-3.5 w-3.5" />
            New Personal Best!
          </motion.span>
        )}

        {result.streakIncremented && (
          <motion.span
            initial={{ scale: 0.7 }}
            animate={{ scale: [1.15, 0.95, 1] }}
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-orange-500 to-rose-500 px-3.5 py-1 text-xs font-extrabold text-white shadow-md"
          >
            <Flame className="h-3.5 w-3.5 fill-white" />
            {result.newStreak}-Day Streak Unlocked!
          </motion.span>
        )}
      </div>

      {/* Oversized Score Reveal */}
      <div className="text-center">
        <div className="text-xs font-bold uppercase tracking-widest text-ink-subtle">
          Your {game.name} Result
        </div>

        <div className="mt-2 flex items-baseline justify-center gap-2">
          {gameId === "visual-memory" && (
            <span className="font-display text-3xl font-bold text-ink-muted sm:text-4xl">
              Lvl
            </span>
          )}
          <span
            className={cn(
              "bg-gradient-to-r bg-clip-text font-display text-6xl font-bold tracking-tight text-transparent sm:text-7xl",
              game.gradient
            )}
          >
            <AnimatedNumber
              value={Math.round(result.attempt.rawValue)}
              duration={0.8}
            />
          </span>
          {gameId !== "visual-memory" && (
            <span className="font-display text-2xl font-bold text-ink-muted sm:text-3xl">
              {gameId === "number-memory" && Math.round(result.attempt.rawValue) === 1
                ? "digit"
                : game.unitShort}
            </span>
          )}
        </div>

        {/* Normalized Brain Score Pill */}
        <div className="mt-3 inline-flex items-center gap-2 rounded-2xl border border-purple-200/60 bg-purple-50/80 px-4 py-1.5">
          <span className="text-sm">{tierInfo.emoji}</span>
          <span className="font-display text-sm font-bold text-ink">
            <AnimatedNumber value={result.normalizedScore} duration={0.9} /> pts
          </span>
          <span className="text-xs font-semibold text-ink-muted">
            · {tierInfo.label}
          </span>
        </div>
      </div>

      {extraDetail && <div className="mt-5">{extraDetail}</div>}

      {/* Daily Percentile Callout */}
      <div className="mx-auto mt-6 max-w-lg rounded-2xl border border-purple-100 bg-gradient-to-r from-purple-50/80 via-pink-50/60 to-orange-50/70 p-4">
        <div className="flex items-center justify-between text-sm font-bold text-ink">
          <span>
            That&apos;s better than{" "}
            <span className="bg-gradient-to-r from-electric-purple to-electric-pink bg-clip-text font-display text-lg font-extrabold text-transparent">
              <AnimatedNumber value={result.percentileToday} duration={1} suffix="%" />
            </span>{" "}
            of attempts today
          </span>
          <span className="text-xs font-semibold text-ink-muted">
            Top {Math.max(1, 100 - result.percentileToday)}%
          </span>
        </div>

        <div className="mt-2.5 h-3 w-full overflow-hidden rounded-full bg-white shadow-inner">
          <motion.div
            initial={{ width: "0%" }}
            animate={{ width: `${result.percentileToday}%` }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.12 }}
            className={cn("h-full rounded-full bg-gradient-to-r", game.gradient)}
          />
        </div>
      </div>

      {/* Personal Progress Comparison Grid */}
      <div className="mx-auto mt-4 grid max-w-lg grid-cols-2 gap-3">
        <div className="rounded-2xl border border-purple-100/80 bg-white p-3.5 text-center shadow-sm">
          <div className="flex items-center justify-center gap-1 text-[11px] font-bold uppercase tracking-wider text-ink-subtle">
            <Trophy className="h-3 w-3 text-amber-500" />
            Your Personal Best
          </div>
          <div className="mt-1 font-display text-xl font-bold text-ink">
            {currentPb ? formatRawScore(gameId, currentPb.rawValue) : "—"}
          </div>
        </div>

        <div className="rounded-2xl border border-purple-100/80 bg-white p-3.5 text-center shadow-sm">
          <div className="flex items-center justify-center gap-1 text-[11px] font-bold uppercase tracking-wider text-ink-subtle">
            <TrendingUp className="h-3 w-3 text-electric-purple" />
            Your 7-Day Avg
          </div>
          <div className="mt-1 font-display text-xl font-bold text-ink">
            {result.sevenDayAverageRaw !== null
              ? formatRawScore(gameId, result.sevenDayAverageRaw)
              : "—"}
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mx-auto mt-7 flex max-w-lg flex-col gap-3 sm:flex-row">
        {!officialDoneToday && onPlayOfficialNow ? (
          <>
            <motion.button
              type="button"
              whileHover={{ scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.97 }}
              onClick={onPlayOfficialNow}
              className={cn(
                "flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r px-5 py-3.5 font-display text-sm font-bold text-white shadow-glow",
                game.gradient
              )}
            >
              <Trophy className="h-4 w-4" />
              Take Official Daily Run
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={onPlayAgainPractice}
              className="flex items-center justify-center gap-2 rounded-2xl border border-purple-200 bg-white px-5 py-3.5 font-display text-sm font-bold text-ink transition hover:bg-purple-50"
            >
              <RotateCcw className="h-4 w-4" />
              Warm Up Again
            </motion.button>
          </>
        ) : (
          <>
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={onPlayAgainPractice}
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl border-2 border-purple-200 bg-white px-5 py-3.5 font-display text-sm font-bold text-ink transition hover:border-purple-300 hover:bg-purple-50/50"
            >
              <RotateCcw className="h-4 w-4 text-electric-purple" />
              Practice Again
            </motion.button>

            {nextGameRoute ? (
              <Link href={nextGameRoute} className="flex-1">
                <motion.div
                  whileHover={{ scale: 1.02, y: -1 }}
                  whileTap={{ scale: 0.97 }}
                  className="flex h-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-electric-purple via-electric-pink to-electric-orange px-5 py-3.5 font-display text-sm font-bold text-white shadow-glow-pink"
                >
                  <span>Next Daily Game</span>
                  <ArrowRight className="h-4 w-4" />
                </motion.div>
              </Link>
            ) : (
              <Link href="/dashboard" className="flex-1">
                <motion.div
                  whileHover={{ scale: 1.02, y: -1 }}
                  whileTap={{ scale: 0.97 }}
                  className="flex h-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-electric-purple via-electric-pink to-electric-orange px-5 py-3.5 font-display text-sm font-bold text-white shadow-glow-pink"
                >
                  <BarChart3 className="h-4 w-4" />
                  <span>See Today&apos;s Brain Score</span>
                </motion.div>
              </Link>
            )}
          </>
        )}
      </div>
    </motion.div>
  );
}
