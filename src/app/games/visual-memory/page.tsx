"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Grid3X3, Heart } from "lucide-react";
import { GameResultCard } from "@/components/games/GameResultCard";
import { GameSeoSection } from "@/components/games/GameSeoSection";
import { DoodleTicks } from "@/components/editorial/Doodles";
import { useSharpR } from "@/context/SharpRContext";
import { PlayMode } from "@/lib/types";
import { formatRawScore } from "@/lib/scoring";
import { RecordAttemptResult } from "@/lib/storage";
import { cn } from "@/lib/utils";

type Phase =
  | "intro"
  | "preview"
  | "preview_pause"
  | "preview_b"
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

const DEMO_PATTERNS = [
  new Set([0, 4, 8]),
  new Set([1, 3, 5, 7]),
  new Set([2, 4, 6]),
];

export default function VisualMemoryPage() {
  const {
    isHydrated,
    hasPlayedOfficialToday,
    getTodaysOfficialAttempt,
    recordAttempt,
    state,
  } = useSharpR();

  const [mode, setMode] = useState<PlayMode>("official");
  const [phase, setPhase] = useState<Phase>("intro");
  const [level, setLevel] = useState<number>(1);
  const [lives, setLives] = useState<number>(3);
  const [targets, setTargets] = useState<Set<number>>(new Set());
  const [flashGroupA, setFlashGroupA] = useState<Set<number>>(new Set());
  const [flashGroupB, setFlashGroupB] = useState<Set<number>>(new Set());
  const [isDualFlash, setIsDualFlash] = useState<boolean>(false);
  const [foundTiles, setFoundTiles] = useState<Set<number>>(new Set());
  const [wrongTiles, setWrongTiles] = useState<Set<number>>(new Set());
  const [result, setResult] = useState<RecordAttemptResult | null>(null);
  const [demoStep, setDemoStep] = useState<number>(0);

  const timersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);

  const officialDone = isHydrated && hasPlayedOfficialToday("visual-memory");
  const officialAttempt = isHydrated
    ? getTodaysOfficialAttempt("visual-memory")
    : undefined;
  const personalBest = isHydrated ? state.personalBests["visual-memory"] : null;

  useEffect(() => {
    if (officialDone) setMode("practice");
  }, [officialDone]);

  // Animate demo 3x3 board preview on intro
  useEffect(() => {
    if (phase !== "intro") return;
    const id = setInterval(() => {
      setDemoStep((s) => (s + 1) % DEMO_PATTERNS.length);
    }, 1600);
    return () => clearInterval(id);
  }, [phase]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      clearTimeout(id);
    }
    timersRef.current = [];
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

      // 5x5+ grids split tiles into two brief sequential flashes (Pattern A -> pause -> Pattern B)
      if (gridSize >= 5) {
        const arr = Array.from(chosen);
        const half = Math.ceil(arr.length / 2);
        setFlashGroupA(new Set(arr.slice(0, half)));
        setFlashGroupB(new Set(arr.slice(half)));
        setIsDualFlash(true);
        setPhase("preview");

        const t1 = setTimeout(() => {
          setPhase("preview_pause");
        }, 900);
        const t2 = setTimeout(() => {
          setPhase("preview_b");
        }, 1220);
        const t3 = setTimeout(() => {
          setPhase("recall");
        }, 2120);
        timersRef.current.push(t1, t2, t3);
      } else {
        setFlashGroupA(chosen);
        setFlashGroupB(new Set());
        setIsDualFlash(false);
        setPhase("preview");

        const flashMs = Math.min(1600, 1050 + nextLevel * 45);
        timersRef.current.push(
          setTimeout(() => {
            setPhase("recall");
          }, flashMs)
        );
      }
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
      if (effectiveMode === "official") setMode("practice");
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
        timersRef.current.push(
          setTimeout(() => {
            setupLevel(level + 1);
          }, 560)
        );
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
        timersRef.current.push(
          setTimeout(() => {
            finishRun(highestCleared);
          }, 880)
        );
      }
    }
  };

  const isPlaying =
    phase === "preview" ||
    phase === "preview_pause" ||
    phase === "preview_b" ||
    phase === "recall" ||
    phase === "level_up" ||
    phase === "reveal_fail";

  const { gridSize, targetCount } = getLevelSpec(level);
  const totalCells = gridSize * gridSize;

  return (
    <div className="mx-auto max-w-3xl px-4 pb-14 pt-6 sm:px-6 sm:pt-8">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-mid transition hover:text-signal"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Index</span>
          </Link>

          <div className="mt-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-signal">
            <Grid3X3 className="h-3.5 w-3.5" />
            <span>Spatial Recall</span>
          </div>
          <h1 className="mt-1 font-archivo text-3xl tracking-tight text-mellow">
            Visual Memory Test
          </h1>
        </div>

        <div className="flex flex-col items-start gap-2 sm:items-end">
          <div className="inline-flex rounded-full border border-mellow/12 bg-space-elevated p-1 text-xs shadow-sm">
            <button
              type="button"
              disabled={officialDone || isPlaying}
              onClick={() => !officialDone && setMode("official")}
              className={cn(
                "rounded-full px-3 py-1.5 font-semibold transition",
                officialDone
                  ? "cursor-not-allowed text-signal/70"
                  : mode === "official"
                    ? "bg-mellow text-space"
                    : "text-mid hover:text-mellow"
              )}
            >
              {officialDone ? (
                <span className="inline-flex items-center gap-1">
                  <Check className="h-3.5 w-3.5" />
                  Daily Done
                </span>
              ) : (
                "Official (1/Day)"
              )}
            </button>
            <button
              type="button"
              disabled={isPlaying}
              onClick={() => setMode("practice")}
              className={cn(
                "rounded-full px-3 py-1.5 font-semibold transition",
                mode === "practice" || officialDone
                  ? "bg-signal text-mellow"
                  : "text-mid hover:text-mellow"
              )}
            >
              Practice
            </button>
          </div>

          <div className="flex items-center gap-2 font-mono text-[11px] text-mid">
            <DoodleTicks color="#FF3B30" className="h-5 w-6" />
            {personalBest && (
              <span>
                PB {formatRawScore("visual-memory", personalBest.rawValue)}
              </span>
            )}
            {officialDone && officialAttempt && (
              <span className="font-semibold text-signal">
                Today{" "}
                {formatRawScore("visual-memory", officialAttempt.rawValue)}
              </span>
            )}
          </div>
        </div>
      </div>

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
            className="rounded-[28px] border border-mellow/12 bg-space-elevated p-6 shadow-card sm:p-8"
          >
            <div className="flex flex-col items-center">
              <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-mid">
                Live 3×3 Preview · Expands up to 7×7
              </div>

              <div className="mt-5 grid aspect-square w-full max-w-[270px] grid-cols-3 gap-2.5 rounded-2xl border border-mellow/10 bg-space p-3.5">
                {Array.from({ length: 9 }, (_, idx) => {
                  const lit = DEMO_PATTERNS[demoStep].has(idx);
                  return (
                    <motion.div
                      key={idx}
                      animate={{
                        scale: lit ? [1, 1.05, 1] : 1,
                      }}
                      transition={{ duration: 0.25 }}
                      className={cn(
                        "rounded-xl transition-colors duration-200",
                        lit
                          ? "bg-mellow shadow-sm"
                          : "border border-mellow/10 bg-space-subtle"
                      )}
                    />
                  );
                })}
              </div>
            </div>

            <div className="mt-7 flex flex-col items-start justify-between gap-4 border-t border-mellow/10 pt-5 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-semibold text-mellow">
                  Memorize the illuminated tiles, then tap them back.
                </p>
                <p className="mt-0.5 font-mono text-xs text-mid">
                  3 hearts per run ·{" "}
                  {mode === "official" && !officialDone
                    ? "Official daily attempt armed"
                    : "Unlimited free practice"}
                </p>
              </div>

              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => startGame()}
                className="inline-flex min-h-[46px] shrink-0 items-center gap-2 rounded-full bg-signal px-7 py-3 text-sm font-semibold text-mellow transition hover:bg-signal-hover"
              >
                <span>Start Level 1</span>
                <ArrowRight className="h-4 w-4" />
              </motion.button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="board"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center rounded-[28px] border border-mellow/12 bg-space-elevated p-6 shadow-card sm:p-7"
          >
            {/* Top HUD */}
            <div className="flex w-full max-w-md items-center justify-between font-mono text-xs">
              <div className="flex items-center gap-2.5">
                <span className="rounded-full bg-mellow px-3 py-1 font-bold uppercase tracking-wider text-space">
                  LVL {String(level).padStart(2, "0")}
                </span>
                <span className="text-mid">
                  {gridSize}×{gridSize} Grid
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
                          active ? "fill-signal text-signal" : "text-mellow/20"
                        )}
                      />
                    </motion.div>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 font-mono text-xs uppercase tracking-[0.16em] text-mid">
              {phase === "preview" && (
                <span className="font-bold text-mellow">
                  {isDualFlash
                    ? "Flash 1 of 2 · Memorize pattern A..."
                    : `Observe ${targetCount} illuminated tiles...`}
                </span>
              )}
              {phase === "preview_pause" && (
                <span className="text-mid">Get ready for Flash 2...</span>
              )}
              {phase === "preview_b" && (
                <span className="font-bold text-signal">
                  Flash 2 of 2 · Memorize pattern B...
                </span>
              )}
              {phase === "recall" && (
                <span>
                  {isDualFlash ? "Recall both patterns" : "Recall pattern"} ·{" "}
                  <strong className="text-mellow">{foundTiles.size}</strong> of{" "}
                  {targetCount}
                </span>
              )}
              {phase === "level_up" && (
                <span className="font-bold text-mellow">
                  Level {level} cleared. Expanding...
                </span>
              )}
              {phase === "reveal_fail" && (
                <span className="font-bold text-signal">
                  Out of hearts. Revealing pattern.
                </span>
              )}
            </div>

            {/* Dynamic NxN Matrix — Dark recessed tiles + Mellow White flash + Signal Red error */}
            <div
              className="mt-5 grid aspect-square w-full max-w-[min(88vw,340px)] gap-2 rounded-2xl border border-mellow/10 bg-space p-3 sm:gap-2.5 sm:p-3.5"
              style={{
                gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
              }}
            >
              {Array.from({ length: totalCells }, (_, idx) => {
                const isTarget = targets.has(idx);
                const isFound = foundTiles.has(idx);
                const isWrong = wrongTiles.has(idx);
                const isFlashB = phase === "preview_b" && flashGroupB.has(idx);
                const showLit =
                  (phase === "preview" && flashGroupA.has(idx)) ||
                  isFlashB ||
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
                          ? { scale: [1, 1.05, 1] }
                          : { scale: 1 }
                    }
                    whileHover={
                      phase === "recall" && !isFound && !isWrong
                        ? { scale: 1.03 }
                        : undefined
                    }
                    whileTap={phase === "recall" ? { scale: 0.94 } : undefined}
                    transition={{ duration: 0.22 }}
                    className={cn(
                      "touch-manipulation select-none rounded-xl transition-colors duration-150",
                      showLit
                        ? isFlashB
                          ? "bg-mellow ring-2 ring-signal"
                          : "bg-mellow shadow-sm"
                        : isWrong
                          ? "bg-signal"
                          : "border border-mellow/12 bg-space-subtle hover:border-mellow/35 hover:bg-[#24242A]"
                    )}
                  />
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <GameSeoSection gameId="visual-memory" />
    </div>
  );
}
