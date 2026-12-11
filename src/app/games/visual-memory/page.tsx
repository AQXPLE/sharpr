"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Heart } from "lucide-react";
import { GameModeHeader } from "@/components/games/GameModeHeader";
import { GameResultCard } from "@/components/games/GameResultCard";
import { useSharpR } from "@/context/SharpRContext";
import { PlayMode } from "@/lib/monetization";
import { RecordAttemptResult } from "@/lib/storage";
import { cn } from "@/lib/utils";

type Phase =
  | "intro"
  | "preview"
  | "recall"
  | "level_up"
  | "reveal_fail"
  | "result";

function getLevelSpec(level: number): { gridSize: number; targetCount: number } {
  let gridSize = 3;
  if (level >= 11) gridSize = 7;
  else if (level >= 8) gridSize = 6;
  else if (level >= 5) gridSize = 5;
  else if (level >= 3) gridSize = 4;

  const targetCount = Math.min(gridSize * gridSize - 3, level + 2);
  return { gridSize, targetCount };
}

function pickRandomIndices(totalTiles: number, count: number): Set<number> {
  const indices = Array.from({ length: totalTiles }, (_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  return new Set(indices.slice(0, count));
}

export default function VisualMemoryPage() {
  const { isHydrated, hasPlayedOfficialToday, recordAttempt } = useSharpR();

  const [mode, setMode] = useState<PlayMode>("official");
  const [phase, setPhase] = useState<Phase>("intro");
  const [level, setLevel] = useState<number>(1);
  const [lives, setLives] = useState<number>(3);
  const [targets, setTargets] = useState<Set<number>>(new Set());
  const [foundTiles, setFoundTiles] = useState<Set<number>>(new Set());
  const [wrongTiles, setWrongTiles] = useState<Set<number>>(new Set());
  const [result, setResult] = useState<RecordAttemptResult | null>(null);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (isHydrated && hasPlayedOfficialToday("visual-memory")) {
      setMode("practice");
    }
  }, [isHydrated, hasPlayedOfficialToday]);

  const clearTimers = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const setupLevel = useCallback(
    (nextLevel: number) => {
      clearTimers();
      const { gridSize, targetCount } = getLevelSpec(nextLevel);
      const chosen = pickRandomIndices(gridSize * gridSize, targetCount);

      setLevel(nextLevel);
      setTargets(chosen);
      setFoundTiles(new Set());
      setWrongTiles(new Set());
      setPhase("preview");

      const flashMs = Math.min(1800, 1050 + nextLevel * 45);
      timerRef.current = setTimeout(() => {
        setPhase("recall");
      }, flashMs);
    },
    [clearTimers]
  );

  const startGame = (overrideMode?: PlayMode) => {
    if (overrideMode) setMode(overrideMode);
    setResult(null);
    setLives(3);
    setupLevel(1);
  };

  const finishRun = useCallback(
    (highestClearedLevel: number) => {
      const effectiveMode: PlayMode =
        mode === "official" && !hasPlayedOfficialToday("visual-memory")
          ? "official"
          : "practice";
      const summary = recordAttempt(
        "visual-memory",
        highestClearedLevel,
        effectiveMode
      );
      setResult(summary);
      setPhase("result");
      if (effectiveMode === "official") {
        setMode("practice");
      }
    },
    [mode, hasPlayedOfficialToday, recordAttempt]
  );

  const handleTileClick = (index: number) => {
    if (phase !== "recall") return;
    if (foundTiles.has(index) || wrongTiles.has(index)) return;

    if (targets.has(index)) {
      const nextFound = new Set(foundTiles);
      nextFound.add(index);
      setFoundTiles(nextFound);

      if (nextFound.size === targets.size) {
        setPhase("level_up");
        timerRef.current = setTimeout(() => {
          setupLevel(level + 1);
        }, 560);
      }
    } else {
      const nextWrong = new Set(wrongTiles);
      nextWrong.add(index);
      setWrongTiles(nextWrong);

      const remainingLives = lives - 1;
      setLives(remainingLives);

      if (remainingLives <= 0) {
        setPhase("reveal_fail");
        const highestCleared = Math.max(0, level - 1);
        timerRef.current = setTimeout(() => {
          finishRun(highestCleared);
        }, 880);
      }
    }
  };

  const { gridSize, targetCount } = getLevelSpec(level);
  const totalCells = gridSize * gridSize;

  return (
    <div className="mx-auto max-w-4xl px-4 pb-12 pt-6 sm:px-6 sm:pt-8">
      <GameModeHeader
        gameId="visual-memory"
        activeMode={mode}
        onSelectMode={(next) => {
          setMode(next);
          if (phase === "result") setPhase("intro");
        }}
        isPlaying={
          phase === "preview" ||
          phase === "recall" ||
          phase === "level_up" ||
          phase === "reveal_fail"
        }
      />

      <AnimatePresence mode="wait">
        {phase === "result" && result ? (
          <GameResultCard
            key="result"
            gameId="visual-memory"
            result={result}
            onPlayAgainPractice={() => startGame("practice")}
            onPlayOfficialNow={
              !hasPlayedOfficialToday("visual-memory")
                ? () => startGame("official")
                : undefined
            }
          />
        ) : phase === "intro" ? (
          <motion.div
            key="intro"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex min-h-[420px] flex-col items-center justify-between rounded-3xl border border-white/15 bg-gradient-to-b from-indigo-electric/90 via-onyx-surface to-onyx p-8 text-center text-white shadow-indigo"
          >
            <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-mint">
              {mode === "official" && !hasPlayedOfficialToday("visual-memory")
                ? "OFFICIAL DAILY RUN // 1 OF 1"
                : "UNLIMITED PRACTICE CHAMBER"}
            </span>

            <div>
              <h2 className="font-display text-5xl uppercase tracking-wide text-white sm:text-6xl">
                SPATIAL{" "}
                <span className="font-serif lowercase italic tracking-normal text-mint">
                  constellations.
                </span>
              </h2>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-chalk/85 sm:text-base">
                Mint tiles illuminate briefly across a 3×3 matrix. Reconstruct
                every tile as the field expands to{" "}
                <strong className="text-mint">4×4, 5×5, 6×6</strong> and
                beyond. Three hearts per run.
              </p>
            </div>

            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => startGame()}
              className="inline-flex items-center gap-2.5 rounded-full bg-mint px-8 py-4 text-xs font-bold uppercase tracking-[0.18em] text-onyx shadow-mint"
            >
              <span>Start Level 01</span>
              <ArrowRight className="h-4 w-4" />
            </motion.button>
          </motion.div>
        ) : (
          <motion.div
            key="board"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center rounded-3xl border border-white/15 bg-onyx-surface p-6 shadow-panel sm:p-7"
          >
            {/* Top HUD */}
            <div className="flex w-full max-w-md items-center justify-between font-mono text-xs">
              <div className="flex items-center gap-2.5">
                <span className="rounded-full bg-indigo-electric px-3.5 py-1 font-bold uppercase tracking-wider text-white">
                  LVL {String(level).padStart(2, "0")}
                </span>
                <span className="text-chalk-muted">
                  {gridSize}×{gridSize} MATRIX
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {[0, 1, 2].map((idx) => {
                  const active = idx < lives;
                  return (
                    <motion.div
                      key={idx}
                      animate={
                        active ? { scale: 1 } : { scale: 0.8, opacity: 0.25 }
                      }
                    >
                      <Heart
                        className={cn(
                          "h-4 w-4 transition-colors",
                          active
                            ? "fill-mint text-mint"
                            : "text-white/25"
                        )}
                      />
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Prompt */}
            <div className="mt-4 font-mono text-xs uppercase tracking-[0.18em] text-chalk-muted">
              {phase === "preview" && (
                <span className="text-mint">
                  OBSERVE {targetCount} ILLUMINATED TILES...
                </span>
              )}
              {phase === "recall" && (
                <span>
                  RECALL PATTERN // {foundTiles.size} OF {targetCount}
                </span>
              )}
              {phase === "level_up" && (
                <span className="text-mint">
                  LEVEL {level} CLEARED — EXPANDING...
                </span>
              )}
              {phase === "reveal_fail" && (
                <span className="text-signal-crimson">
                  OUT OF HEARTS — REVEALING MATRIX
                </span>
              )}
            </div>

            {/* Dynamic NxN Matrix */}
            <div
              className="mt-5 grid aspect-square w-full max-w-[336px] gap-2 rounded-2xl border border-white/10 bg-onyx p-3 sm:gap-2.5 sm:p-3.5"
              style={{
                gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
              }}
            >
              {Array.from({ length: totalCells }, (_, idx) => {
                const isTarget = targets.has(idx);
                const isFound = foundTiles.has(idx);
                const isWrong = wrongTiles.has(idx);
                const showLit =
                  (phase === "preview" && isTarget) ||
                  isFound ||
                  (phase === "level_up" && isTarget) ||
                  (phase === "reveal_fail" && isTarget);

                return (
                  <motion.button
                    key={`${level}-${idx}`}
                    type="button"
                    disabled={phase !== "recall"}
                    onPointerDown={() => handleTileClick(idx)}
                    animate={
                      isWrong
                        ? { x: [-6, 6, -4, 4, 0], scale: 0.94 }
                        : showLit
                          ? { scale: [0.92, 1.05, 1] }
                          : { scale: 1 }
                    }
                    whileHover={
                      phase === "recall" && !isFound && !isWrong
                        ? { scale: 1.04 }
                        : undefined
                    }
                    whileTap={phase === "recall" ? { scale: 0.92 } : undefined}
                    transition={{ duration: 0.18 }}
                    className={cn(
                      "rounded-xl transition-colors duration-150",
                      showLit
                        ? "bg-mint shadow-[0_0_22px_rgba(136,249,192,0.5)]"
                        : isWrong
                          ? "bg-signal-crimson/85"
                          : "border border-white/[0.08] bg-onyx-elevated hover:border-indigo-electric/70 hover:bg-indigo-electric/20"
                    )}
                  />
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
