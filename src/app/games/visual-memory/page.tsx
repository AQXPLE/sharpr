"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Grid3X3, Heart, Play, Sparkles, Trophy } from "lucide-react";
import { GameModeHeader } from "@/components/games/GameModeHeader";
import { GameResultCard } from "@/components/games/GameResultCard";
import { useSharpR } from "@/context/SharpRContext";
import { PlayMode } from "@/lib/monetization";
import { RecordAttemptResult } from "@/lib/storage";
import { cn } from "@/lib/utils";

type Phase = "intro" | "preview" | "recall" | "level_up" | "reveal_fail" | "result";

function getLevelSpec(level: number): { gridSize: number; targetCount: number } {
  // Grid grows smoothly: 3x3 -> 4x4 -> 5x5 -> 6x6 -> 7x7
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
        }, 580);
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
        }, 900);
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
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex min-h-[430px] flex-col items-center justify-center rounded-3xl bg-gradient-to-br from-fuchsia-500 via-pink-500 to-orange-400 p-8 text-center text-white shadow-glow-pink"
          >
            <motion.div
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ duration: 2.8, repeat: Infinity }}
              className="flex h-20 w-20 items-center justify-center rounded-3xl bg-white/20 shadow-lg backdrop-blur-md"
            >
              <Grid3X3 className="h-10 w-10 text-white" />
            </motion.div>

            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider backdrop-blur-sm">
              {mode === "official" && !hasPlayedOfficialToday("visual-memory") ? (
                <>
                  <Trophy className="h-3.5 w-3.5 text-amber-200" />
                  Official Daily Attempt Ready
                </>
              ) : (
                <span>Unlimited Free Practice Mode</span>
              )}
            </div>

            <h2 className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-5xl">
              Expanding Pattern Grid
            </h2>
            <p className="mt-3 max-w-md text-base font-medium text-white/90">
              Glowing tiles flash briefly on a 3×3 board. Tap every tile that
              lit up! Clear rounds to expand the grid to{" "}
              <strong className="underline decoration-amber-200 decoration-2">
                4×4, 5×5, 6×6
              </strong>{" "}
              and beyond. You have 3 hearts.
            </p>

            <motion.button
              type="button"
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => startGame()}
              className="mt-7 inline-flex items-center gap-2.5 rounded-2xl bg-white px-8 py-4 font-display text-base font-bold text-ink shadow-xl"
            >
              <Play className="h-4 w-4 fill-electric-pink text-electric-pink" />
              Start Level 1
            </motion.button>
          </motion.div>
        ) : (
          <motion.div
            key="board"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center rounded-3xl border border-white/90 bg-white/90 p-6 shadow-card-hover backdrop-blur-xl sm:p-8"
          >
            {/* Top HUD */}
            <div className="flex w-full max-w-md items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="rounded-xl bg-gradient-to-r from-electric-purple to-electric-pink px-3.5 py-1.5 font-display text-sm font-bold text-white shadow-sm">
                  Level {level}
                </span>
                <span className="rounded-xl bg-purple-100/80 px-2.5 py-1 text-xs font-bold text-ink-muted">
                  {gridSize}×{gridSize} Grid
                </span>
              </div>

              {/* Lives */}
              <div className="flex items-center gap-1.5">
                {[0, 1, 2].map((idx) => {
                  const active = idx < lives;
                  return (
                    <motion.div
                      key={idx}
                      animate={active ? { scale: 1 } : { scale: 0.82, opacity: 0.3 }}
                    >
                      <Heart
                        className={cn(
                          "h-5 w-5 transition-colors",
                          active
                            ? "fill-rose-500 text-rose-500"
                            : "text-purple-200"
                        )}
                      />
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Status prompt */}
            <div className="mt-4 text-center text-sm font-bold text-ink-muted">
              {phase === "preview" && (
                <span className="inline-flex items-center gap-1.5 text-electric-pink">
                  <Sparkles className="h-4 w-4" />
                  Watch the {targetCount} glowing tiles...
                </span>
              )}
              {phase === "recall" && (
                <span>
                  Tap the tiles that flashed ({foundTiles.size} / {targetCount})
                </span>
              )}
              {phase === "level_up" && (
                <span className="text-emerald-600">
                  Pattern nailed! Advancing to Level {level + 1}...
                </span>
              )}
              {phase === "reveal_fail" && (
                <span className="text-rose-600">
                  Out of hearts! Revealing full constellation...
                </span>
              )}
            </div>

            {/* Dynamic NxN Tile Grid */}
            <div
              className="mt-4 grid aspect-square w-full max-w-[336px] gap-2 rounded-3xl bg-purple-950/[0.06] p-3 sm:gap-2.5 sm:p-3.5"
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
                          ? { scale: [0.9, 1.05, 1] }
                          : { scale: 1 }
                    }
                    whileHover={
                      phase === "recall" && !isFound && !isWrong
                        ? { scale: 1.04 }
                        : undefined
                    }
                    whileTap={phase === "recall" ? { scale: 0.92 } : undefined}
                    transition={{ duration: 0.2 }}
                    className={cn(
                      "rounded-xl transition-colors duration-150 sm:rounded-2xl",
                      showLit
                        ? "bg-gradient-to-br from-electric-purple via-electric-pink to-electric-orange shadow-md ring-2 ring-white"
                        : isWrong
                          ? "bg-rose-500/85 text-white shadow-inner"
                          : "bg-white/95 shadow-sm hover:bg-purple-50"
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
