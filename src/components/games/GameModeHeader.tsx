"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Check } from "lucide-react";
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
    <div className="mb-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-chalk-muted transition hover:text-mint"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Index
        </Link>

        <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em]">
          {personalBest && (
            <span className="rounded-full border border-white/15 px-3 py-1 text-chalk-muted">
              PB{" "}
              <strong className="text-chalk">
                {formatRawScore(gameId, personalBest.rawValue)}
              </strong>
            </span>
          )}

          {officialDone && officialAttempt && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-mint/15 px-3 py-1 text-mint">
              <Check className="h-3 w-3" />
              TODAY {formatRawScore(gameId, officialAttempt.rawValue)}
            </span>
          )}
        </div>
      </div>

      {/* Editorial Title & Mode Switcher */}
      <div className="flex flex-col justify-between gap-5 rounded-3xl border border-white/12 bg-onyx-surface/90 p-5 backdrop-blur-xl sm:flex-row sm:items-center sm:px-7 sm:py-6">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-mint">
            {game.badgeText}
          </div>
          <h1 className="mt-1 font-display text-3xl uppercase tracking-wide text-white sm:text-4xl">
            {game.name}
          </h1>
          <p className="mt-1 max-w-md text-xs text-chalk-muted sm:text-sm">
            {game.description}
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
          <div className="relative isolate inline-flex rounded-full border border-white/15 bg-onyx p-1">
            <button
              type="button"
              disabled={officialDone || isPlaying}
              onClick={() => !officialDone && onSelectMode("official")}
              className={cn(
                "relative flex items-center gap-1.5 rounded-full px-4 py-2 text-[11px] font-bold uppercase tracking-[0.14em] transition",
                officialDone
                  ? "cursor-not-allowed text-mint/70"
                  : activeMode === "official"
                    ? "text-onyx"
                    : "text-chalk-muted hover:text-chalk"
              )}
            >
              {!officialDone && activeMode === "official" && (
                <motion.span
                  layoutId={`mode-pill-${gameId}`}
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 z-0 rounded-full bg-mint"
                />
              )}
              <span className="relative z-10 flex items-center gap-1.5">
                {officialDone ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Daily Done</span>
                  </>
                ) : (
                  <span>Official (1/Day)</span>
                )}
              </span>
            </button>

            <button
              type="button"
              disabled={isPlaying}
              onClick={() => onSelectMode("practice")}
              className={cn(
                "relative flex items-center gap-1.5 rounded-full px-4 py-2 text-[11px] font-bold uppercase tracking-[0.14em] transition",
                activeMode === "practice" || officialDone
                  ? "text-white"
                  : "text-chalk-muted hover:text-chalk"
              )}
            >
              {(activeMode === "practice" || officialDone) && (
                <motion.span
                  layoutId={`mode-pill-${gameId}`}
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 z-0 rounded-full bg-indigo-electric"
                />
              )}
              <span className="relative z-10">Free Practice</span>
            </button>
          </div>

          <span className="font-mono text-[10px] tracking-wider text-chalk-subtle">
            {officialDone
              ? "Official score banked today — unlimited practice open"
              : activeMode === "official"
                ? "Counts toward today's Brain Score & streak"
                : "Warm-up mode — keeps your official daily run open"}
          </span>
        </div>
      </div>
    </div>
  );
}
