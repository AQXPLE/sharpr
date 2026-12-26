"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Check, Flame, RotateCcw } from "lucide-react";
import { CoreGameId } from "@/lib/types";
import {
  formatRawScore,
  GAME_MAP,
  GAMES,
  getScoreTierLabel,
} from "@/lib/scoring";
import { RecordAttemptResult } from "@/lib/storage";
import { useSharpR } from "@/context/SharpRContext";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { PersonalBestBurst } from "@/components/editorial/PersonalBestBurst";
import {
  fireMicroCelebration,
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
      return;
    } else if (result.streakIncremented) {
      fireStreakCelebration();
    } else if (
      result.wasOfficialRecorded &&
      result.completedOfficialCountToday === GAMES.length
    ) {
      fireMicroCelebration();
    }
  }, [result]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 360, damping: 28 }}
      className="relative overflow-hidden rounded-[28px] border border-mellow/12 bg-space-elevated p-6 shadow-card sm:p-10"
    >
      <PersonalBestBurst active={result.isNewPersonalBest} />

      {/* Status Tags */}
      <div className="relative flex flex-wrap items-center justify-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em]">
        {result.wasOfficialRecorded ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-signal/35 bg-signal-soft px-3.5 py-1 text-signal">
            <Check className="h-3.5 w-3.5" />
            Official Daily Locked ({result.completedOfficialCountToday}/
            {GAMES.length})
          </span>
        ) : (
          <span className="rounded-full border border-mellow/15 bg-space px-3.5 py-1 text-mid">
            Free Practice Run
          </span>
        )}

        {result.isNewPersonalBest && (
          <motion.span
            initial={{ scale: 0.7 }}
            animate={{ scale: [1.1, 0.96, 1] }}
            className="rounded-full bg-signal px-3.5 py-1 text-mellow"
          >
            New Personal Best
          </motion.span>
        )}

        {result.streakIncremented && (
          <motion.span
            initial={{ scale: 0.7 }}
            animate={{ scale: [1.1, 0.96, 1] }}
            className="inline-flex items-center gap-1 rounded-full bg-mellow px-3.5 py-1 text-space"
          >
            <Flame className="h-3 w-3 fill-signal text-signal" />
            {result.newStreak}-Day Streak
          </motion.span>
        )}
      </div>

      {/* Score Reveal */}
      <div className="relative mt-6 text-center">
        <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-mid">
          {game.name} Result
        </div>

        <div className="mt-2 flex items-baseline justify-center gap-2.5">
          {gameId === "visual-memory" && (
            <span className="font-serif text-4xl italic text-mid sm:text-5xl">
              Level
            </span>
          )}
          <span className="font-archivo text-6xl tracking-tight text-mellow sm:text-8xl">
            <AnimatedNumber
              value={Math.round(result.attempt.rawValue)}
              duration={0.75}
            />
          </span>
          {gameId !== "visual-memory" && (
            <span className="font-mono text-2xl text-mid sm:text-3xl">
              {gameId === "number-memory" &&
              Math.round(result.attempt.rawValue) === 1
                ? "digit"
                : game.unitShort}
            </span>
          )}
        </div>

        <div className="mt-3 inline-flex items-center gap-2.5 rounded-full border border-mellow/12 bg-space px-4 py-1.5 font-mono text-xs">
          <span className="font-bold text-mellow">
            <AnimatedNumber value={result.normalizedScore} duration={0.85} />{" "}
            PTS
          </span>
          <span className="text-mellow/20">/</span>
          <span className="font-bold text-signal">{tierInfo.code}</span>
          <span className="text-mid">· {tierInfo.label}</span>
        </div>
      </div>

      {extraDetail && <div className="relative mt-6">{extraDetail}</div>}

      {/* Percentile Bar */}
      <div className="relative mx-auto mt-7 max-w-lg rounded-2xl border border-mellow/10 bg-space p-4">
        <div className="flex items-center justify-between text-xs font-medium text-mid sm:text-sm">
          <span>
            That&apos;s better than{" "}
            <strong className="font-mono text-base font-bold text-signal">
              <AnimatedNumber
                value={result.percentileToday}
                duration={0.95}
                suffix="%"
              />
            </strong>{" "}
            of attempts today
          </span>
          <span className="font-mono text-[11px] uppercase tracking-wider text-mid">
            Top {Math.max(1, 100 - result.percentileToday)}%
          </span>
        </div>

        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-mellow/10">
          <motion.div
            initial={{ width: "0%" }}
            animate={{ width: `${result.percentileToday}%` }}
            transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
            className="h-full rounded-full bg-signal"
          />
        </div>
      </div>

      {/* Personal Telemetry Comparison */}
      <div className="relative mx-auto mt-4 grid max-w-lg grid-cols-2 gap-3">
        <div className="rounded-2xl border border-mellow/10 bg-space p-4 text-center">
          <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-mid">
            Personal Best
          </div>
          <div className="mt-1 font-archivo text-2xl tracking-tight text-mellow">
            {currentPb ? formatRawScore(gameId, currentPb.rawValue) : "--"}
          </div>
        </div>

        <div className="rounded-2xl border border-mellow/10 bg-space p-4 text-center">
          <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-mid">
            Your 7-Day Avg
          </div>
          <div className="mt-1 font-archivo text-2xl tracking-tight text-mellow">
            {result.sevenDayAverageRaw !== null
              ? formatRawScore(gameId, result.sevenDayAverageRaw)
              : "--"}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="relative mx-auto mt-8 flex max-w-lg flex-col gap-3 sm:flex-row">
        {!officialDoneToday && onPlayOfficialNow ? (
          <>
            <motion.button
              type="button"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={onPlayOfficialNow}
              className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full bg-signal px-6 py-3 text-xs font-semibold text-mellow transition hover:bg-signal-hover"
            >
              <span>Take Official Daily Run</span>
              <ArrowRight className="h-4 w-4" />
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={onPlayAgainPractice}
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-mellow/25 px-6 py-3 text-xs font-semibold text-mellow transition hover:border-signal hover:text-signal"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Warm Up Again
            </motion.button>
          </>
        ) : (
          <>
            <motion.button
              type="button"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={onPlayAgainPractice}
              className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full border border-mellow/25 px-6 py-3 text-xs font-semibold text-mellow transition hover:border-signal hover:text-signal"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Practice Again
            </motion.button>

            {nextGameRoute ? (
              <Link href={nextGameRoute} className="flex-1">
                <motion.div
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex h-full min-h-[48px] items-center justify-center gap-2 rounded-full bg-signal px-6 py-3 text-xs font-semibold text-mellow transition hover:bg-signal-hover"
                >
                  <span>Next Daily Drill</span>
                  <ArrowRight className="h-4 w-4" />
                </motion.div>
              </Link>
            ) : (
              <Link href="/dashboard" className="flex-1">
                <motion.div
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex h-full min-h-[48px] items-center justify-center gap-2 rounded-full bg-signal px-6 py-3 text-xs font-semibold text-mellow transition hover:bg-signal-hover"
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
