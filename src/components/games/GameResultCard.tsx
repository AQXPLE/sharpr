"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Check, Flame, RotateCcw } from "lucide-react";
import { CoreGameId } from "@/lib/monetization";
import { formatRawScore, GAME_MAP, getScoreTierLabel } from "@/lib/scoring";
import { RecordAttemptResult } from "@/lib/storage";
import { useSharpR } from "@/context/SharpRContext";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import {
  fireMicroCelebration,
  firePersonalBestConfetti,
  fireStreakCelebration,
} from "@/lib/celebrate";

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
    } else if (
      result.wasOfficialRecorded &&
      result.completedOfficialCountToday === 3
    ) {
      fireMicroCelebration();
    }
  }, [result]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: 14 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 360, damping: 28 }}
      className="relative overflow-hidden rounded-3xl border border-white/15 bg-onyx-surface p-6 shadow-panel sm:p-10"
    >
      {/* Top Indigo glow */}
      <div className="pointer-events-none absolute -top-28 left-1/2 h-56 w-[420px] -translate-x-1/2 rounded-full bg-indigo-electric/35 blur-3xl" />

      {/* Status Tags */}
      <div className="relative flex flex-wrap items-center justify-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.2em]">
        {result.wasOfficialRecorded ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-mint/15 px-3.5 py-1 text-mint">
            <Check className="h-3.5 w-3.5" />
            Official Daily Locked ({result.completedOfficialCountToday}/3)
          </span>
        ) : (
          <span className="rounded-full border border-white/15 px-3.5 py-1 text-chalk-muted">
            Free Practice Run
          </span>
        )}

        {result.isNewPersonalBest && (
          <motion.span
            initial={{ scale: 0.7 }}
            animate={{ scale: [1.12, 0.96, 1] }}
            className="rounded-full bg-mint px-3.5 py-1 text-onyx"
          >
            New Personal Best
          </motion.span>
        )}

        {result.streakIncremented && (
          <motion.span
            initial={{ scale: 0.7 }}
            animate={{ scale: [1.12, 0.96, 1] }}
            className="inline-flex items-center gap-1 rounded-full bg-indigo-electric px-3.5 py-1 text-white"
          >
            <Flame className="h-3 w-3 fill-mint text-mint" />
            {result.newStreak}-Day Streak
          </motion.span>
        )}
      </div>

      {/* Monumental Score Reveal */}
      <div className="relative mt-6 text-center">
        <div className="font-mono text-[11px] uppercase tracking-[0.24em] text-chalk-muted">
          {game.name} // Result
        </div>

        <div className="mt-2 flex items-baseline justify-center gap-2.5">
          {gameId === "visual-memory" && (
            <span className="font-serif text-4xl italic text-chalk-muted sm:text-5xl">
              Level
            </span>
          )}
          <span className="font-display text-7xl tracking-wide text-mint sm:text-8xl">
            <AnimatedNumber
              value={Math.round(result.attempt.rawValue)}
              duration={0.75}
            />
          </span>
          {gameId !== "visual-memory" && (
            <span className="font-mono text-2xl text-chalk-muted sm:text-3xl">
              {gameId === "number-memory" &&
              Math.round(result.attempt.rawValue) === 1
                ? "digit"
                : game.unitShort}
            </span>
          )}
        </div>

        <div className="mt-3 inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-onyx px-4 py-1.5 font-mono text-xs">
          <span className="font-bold text-chalk">
            <AnimatedNumber value={result.normalizedScore} duration={0.85} />{" "}
            PTS
          </span>
          <span className="text-white/20">/</span>
          <span className="text-mint">{tierInfo.code}</span>
          <span className="text-chalk-muted">· {tierInfo.label}</span>
        </div>
      </div>

      {extraDetail && <div className="relative mt-6">{extraDetail}</div>}

      {/* Percentile Bar */}
      <div className="relative mx-auto mt-7 max-w-lg rounded-2xl border border-white/10 bg-onyx p-4">
        <div className="flex items-center justify-between text-xs font-medium text-chalk-muted sm:text-sm">
          <span>
            That&apos;s better than{" "}
            <strong className="font-mono text-base font-bold text-mint">
              <AnimatedNumber
                value={result.percentileToday}
                duration={0.95}
                suffix="%"
              />
            </strong>{" "}
            of attempts today
          </span>
          <span className="font-mono text-[11px] uppercase tracking-wider text-chalk-subtle">
            Top {Math.max(1, 100 - result.percentileToday)}%
          </span>
        </div>

        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
          <motion.div
            initial={{ width: "0%" }}
            animate={{ width: `${result.percentileToday}%` }}
            transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
            className="h-full rounded-full bg-gradient-to-r from-indigo-electric to-mint"
          />
        </div>
      </div>

      {/* Personal Telemetry Comparison */}
      <div className="relative mx-auto mt-4 grid max-w-lg grid-cols-2 gap-3">
        <div className="rounded-2xl border border-white/10 bg-onyx p-4 text-center">
          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-chalk-subtle">
            Personal Best
          </div>
          <div className="mt-1 font-display text-2xl tracking-wide text-white">
            {currentPb ? formatRawScore(gameId, currentPb.rawValue) : "—"}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-onyx p-4 text-center">
          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-chalk-subtle">
            Your 7-Day Avg
          </div>
          <div className="mt-1 font-display text-2xl tracking-wide text-white">
            {result.sevenDayAverageRaw !== null
              ? formatRawScore(gameId, result.sevenDayAverageRaw)
              : "—"}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="relative mx-auto mt-8 flex max-w-lg flex-col gap-3 sm:flex-row">
        {!officialDoneToday && onPlayOfficialNow ? (
          <>
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onPlayOfficialNow}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-mint px-6 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-onyx shadow-mint"
            >
              <span>Take Official Daily Run</span>
              <ArrowRight className="h-4 w-4" />
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onPlayAgainPractice}
              className="flex items-center justify-center gap-2 rounded-full border border-white/20 px-6 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-chalk transition hover:border-white/40"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Warm Up Again
            </motion.button>
          </>
        ) : (
          <>
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onPlayAgainPractice}
              className="flex flex-1 items-center justify-center gap-2 rounded-full border border-white/20 px-6 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-chalk transition hover:border-white/40"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Practice Again
            </motion.button>

            {nextGameRoute ? (
              <Link href={nextGameRoute} className="flex-1">
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex h-full items-center justify-center gap-2 rounded-full bg-mint px-6 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-onyx shadow-mint"
                >
                  <span>Next Daily Drill</span>
                  <ArrowRight className="h-4 w-4" />
                </motion.div>
              </Link>
            ) : (
              <Link href="/dashboard" className="flex-1">
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex h-full items-center justify-center gap-2 rounded-full bg-mint px-6 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-onyx shadow-mint"
                >
                  <span>Open Brain Score</span>
                  <ArrowRight className="h-4 w-4" />
                </motion.div>
              </Link>
            )}
          </>
        )}
      </div>
    </motion.div>
  );
}
