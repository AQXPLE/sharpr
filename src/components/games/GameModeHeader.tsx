"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle2,
  Infinity as InfinityIcon,
  Trophy,
  Sparkles,
} from "lucide-react";
import { CoreGameId, PlayMode } from "@/lib/monetization";
import { formatRawScore, GAME_MAP } from "@/lib/scoring";
import { useSharpR } from "@/context/SharpRContext";
import { cn } from "@/lib/utils";

interface GameModeHeaderProps {
  gameId: CoreGameId;
  activeMode: PlayMode;
  onSelectMode: (mode: PlayMode) => void;
  isPlaying?: boolean;
}

export function GameModeHeader({
  gameId,
  activeMode,
  onSelectMode,
  isPlaying = false,
}: GameModeHeaderProps) {
  const game = GAME_MAP[gameId];
  const {
    isHydrated,
    hasPlayedOfficialToday,
    getTodaysOfficialAttempt,
    state,
  } = useSharpR();

  const officialDone = isHydrated && hasPlayedOfficialToday(gameId);
  const officialAttempt = isHydrated
    ? getTodaysOfficialAttempt(gameId)
    : undefined;
  const personalBest = isHydrated ? state.personalBests[gameId] : null;

  return (
    <div className="mb-6 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-xl bg-white/80 px-3 py-1.5 text-xs font-bold text-ink-muted shadow-sm backdrop-blur-sm transition hover:bg-white hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Games
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {personalBest && (
            <div className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200/80 bg-amber-50/90 px-3 py-1.5 text-xs font-bold text-amber-900 shadow-sm">
              <Trophy className="h-3.5 w-3.5 text-amber-500" />
              <span>Personal Best:</span>
              <span className="font-display tabular-nums">
                {formatRawScore(gameId, personalBest.rawValue)}
              </span>
            </div>
          )}

          {officialDone && officialAttempt && (
            <div className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/90 px-3 py-1.5 text-xs font-bold text-emerald-800 shadow-sm">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
              <span>Today&apos;s Official:</span>
              <span className="font-display tabular-nums">
                {formatRawScore(gameId, officialAttempt.rawValue)}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Title & Mode Switcher */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-white/80 bg-white/85 p-5 shadow-card backdrop-blur-xl sm:flex-row sm:items-center sm:px-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-electric-purple">
            <Sparkles className="h-3.5 w-3.5" />
            {game.badgeText}
          </div>
          <h1 className="mt-0.5 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {game.name}
          </h1>
          <p className="mt-0.5 text-xs text-ink-muted sm:text-sm">
            {game.description}
          </p>
        </div>

        {/* Mode Toggle Pill */}
        <div className="flex shrink-0 flex-col items-start gap-1.5 sm:items-end">
          <div className="inline-flex rounded-2xl bg-purple-950/[0.06] p-1">
            <button
              type="button"
              disabled={officialDone || isPlaying}
              onClick={() => !officialDone && onSelectMode("official")}
              className={cn(
                "relative flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition",
                officialDone
                  ? "cursor-not-allowed text-emerald-700 opacity-75"
                  : activeMode === "official"
                    ? "text-white"
                    : "text-ink-muted hover:text-ink"
              )}
            >
              {!officialDone && activeMode === "official" && (
                <motion.span
                  layoutId={`mode-pill-${gameId}`}
                  transition={{ type: "spring", stiffness: 420, damping: 30 }}
                  className={cn(
                    "absolute inset-0 -z-10 rounded-xl bg-gradient-to-r shadow-sm",
                    game.gradient
                  )}
                />
              )}
              {officialDone ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Daily Done</span>
                </>
              ) : (
                <>
                  <Trophy className="h-3.5 w-3.5" />
                  <span>Official Daily (1/day)</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={isPlaying}
              onClick={() => onSelectMode("practice")}
              className={cn(
                "relative flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition",
                activeMode === "practice" || officialDone
                  ? "text-ink"
                  : "text-ink-muted hover:text-ink"
              )}
            >
              {(activeMode === "practice" || officialDone) && (
                <motion.span
                  layoutId={`mode-pill-${gameId}`}
                  transition={{ type: "spring", stiffness: 420, damping: 30 }}
                  className="absolute inset-0 -z-10 rounded-xl bg-white shadow-sm"
                />
              )}
              <InfinityIcon className="h-3.5 w-3.5 text-electric-purple" />
              <span>Free Practice</span>
            </button>
          </div>

          <span className="text-[11px] font-medium text-ink-subtle">
            {officialDone
              ? "Official score banked for today — enjoy unlimited practice!"
              : activeMode === "official"
                ? "Feeds Today's Brain Score & extends your daily streak"
                : "Warm-up mode — won't use your 1 daily official attempt"}
          </span>
        </div>
      </div>
    </div>
  );
}
