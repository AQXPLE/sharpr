"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, Keyboard, RotateCcw, Trophy, Zap } from "lucide-react";
import { GameModeHeader } from "@/components/games/GameModeHeader";
import { GameResultCard } from "@/components/games/GameResultCard";
import { useSharpR } from "@/context/SharpRContext";
import { PlayMode } from "@/lib/monetization";
import { RecordAttemptResult } from "@/lib/storage";

type Phase = "intro" | "waiting" | "ready" | "early" | "result";

export default function ReactionTimePage() {
  const { isHydrated, hasPlayedOfficialToday, recordAttempt } = useSharpR();

  const [mode, setMode] = useState<PlayMode>("official");
  const [phase, setPhase] = useState<Phase>("intro");
  const [result, setResult] = useState<RecordAttemptResult | null>(null);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const readyTimeRef = useRef<number>(0);

  // Sync mode if today's official was already played
  useEffect(() => {
    if (isHydrated && hasPlayedOfficialToday("reaction-time")) {
      setMode("practice");
    }
  }, [isHydrated, hasPlayedOfficialToday]);

  const clearWaitTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearWaitTimer();
  }, [clearWaitTimer]);

  const beginTrial = useCallback(
    (overrideMode?: PlayMode) => {
      clearWaitTimer();
      if (overrideMode) {
        setMode(overrideMode);
      }
      setResult(null);
      setPhase("waiting");

      const randomDelay = 1500 + Math.random() * 2700;
      timerRef.current = setTimeout(() => {
        readyTimeRef.current = performance.now();
        setPhase("ready");
      }, randomDelay);
    },
    [clearWaitTimer]
  );

  const handleActionTrigger = useCallback(() => {
    if (phase === "intro" || phase === "early") {
      beginTrial();
      return;
    }

    if (phase === "waiting") {
      clearWaitTimer();
      setPhase("early");
      return;
    }

    if (phase === "ready") {
      const elapsedMs = Math.max(
        90,
        Math.round(performance.now() - readyTimeRef.current)
      );
      const effectiveMode: PlayMode =
        mode === "official" && !hasPlayedOfficialToday("reaction-time")
          ? "official"
          : "practice";

      const summary = recordAttempt("reaction-time", elapsedMs, effectiveMode);
      setResult(summary);
      setPhase("result");
      if (effectiveMode === "official") {
        setMode("practice");
      }
    }
  }, [phase, beginTrial, clearWaitTimer, mode, hasPlayedOfficialToday, recordAttempt]);

  // Support Spacebar reflex trigger
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" && phase !== "result") {
        e.preventDefault();
        handleActionTrigger();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase, handleActionTrigger]);

  return (
    <div className="mx-auto max-w-4xl px-4 pb-12 pt-6 sm:px-6 sm:pt-8">
      <GameModeHeader
        gameId="reaction-time"
        activeMode={mode}
        onSelectMode={(next) => {
          setMode(next);
          if (phase === "result") {
            setPhase("intro");
          }
        }}
        isPlaying={phase === "waiting" || phase === "ready"}
      />

      <AnimatePresence mode="wait">
        {phase === "result" && result ? (
          <GameResultCard
            key="result"
            gameId="reaction-time"
            result={result}
            onPlayAgainPractice={() => beginTrial("practice")}
            onPlayOfficialNow={
              !hasPlayedOfficialToday("reaction-time")
                ? () => beginTrial("official")
                : undefined
            }
          />
        ) : (
          <motion.div
            key={phase}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.99 }}
            transition={{ duration: 0.16 }}
          >
            {phase === "intro" && (
              <motion.button
                type="button"
                onPointerDown={handleActionTrigger}
                whileHover={{ scale: 1.008 }}
                whileTap={{ scale: 0.99 }}
                className="group relative flex min-h-[430px] w-full cursor-pointer select-none flex-col items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br from-orange-500 via-pink-500 to-purple-600 p-8 text-center text-white shadow-glow-pink"
              >
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2.4, repeat: Infinity }}
                  className="flex h-20 w-20 items-center justify-center rounded-3xl bg-white/20 shadow-lg backdrop-blur-md"
                >
                  <Zap className="h-10 w-10 fill-white text-white" />
                </motion.div>

                <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider backdrop-blur-sm">
                  {mode === "official" && !hasPlayedOfficialToday("reaction-time") ? (
                    <>
                      <Trophy className="h-3.5 w-3.5 text-amber-300" />
                      Official Daily Attempt Ready
                    </>
                  ) : (
                    <span>Unlimited Free Practice Mode</span>
                  )}
                </div>

                <h2 className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-5xl">
                  Tap anywhere to begin
                </h2>
                <p className="mt-3 max-w-md text-base font-medium text-white/90">
                  The arena turns crimson first. The split-second it flips{" "}
                  <strong className="underline decoration-emerald-300 decoration-2">
                    electric green
                  </strong>
                  , tap or hit Spacebar!
                </p>

                <div className="mt-7 inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3 font-display text-sm font-bold text-ink shadow-lg transition group-hover:scale-105">
                  <span>Click or Press Space</span>
                  <Keyboard className="h-4 w-4 text-electric-purple" />
                </div>
              </motion.button>
            )}

            {phase === "waiting" && (
              <button
                type="button"
                onPointerDown={handleActionTrigger}
                className="relative flex min-h-[430px] w-full cursor-pointer select-none flex-col items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br from-rose-600 via-red-500 to-orange-600 p-8 text-center text-white shadow-2xl"
              >
                <motion.div
                  animate={{ scale: [1, 1.8], opacity: [0.45, 0] }}
                  transition={{ duration: 1.35, repeat: Infinity }}
                  className="absolute h-36 w-36 rounded-full border-4 border-white"
                />
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
                  <div className="h-5 w-5 animate-ping rounded-full bg-white" />
                </div>
                <h2 className="mt-6 font-display text-5xl font-bold tracking-tight sm:text-6xl">
                  Wait for green...
                </h2>
                <p className="mt-2 text-base font-semibold text-white/85">
                  Stay locked in — don&apos;t click yet!
                </p>
              </button>
            )}

            {phase === "ready" && (
              <button
                type="button"
                onPointerDown={handleActionTrigger}
                className="flex min-h-[430px] w-full cursor-pointer select-none flex-col items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-400 via-green-500 to-teal-500 p-8 text-center text-white shadow-2xl"
              >
                <Zap className="h-16 w-16 fill-white text-white drop-shadow" />
                <h2 className="mt-4 font-display text-6xl font-bold tracking-tight drop-shadow-sm sm:text-7xl">
                  TAP NOW!
                </h2>
                <p className="mt-2 text-base font-extrabold uppercase tracking-widest text-white/95">
                  Click or Spacebar!
                </p>
              </button>
            )}

            {phase === "early" && (
              <motion.button
                type="button"
                onPointerDown={handleActionTrigger}
                initial={{ x: -14 }}
                animate={{ x: [-14, 14, -10, 10, -5, 0] }}
                transition={{ duration: 0.36 }}
                className="flex min-h-[430px] w-full cursor-pointer select-none flex-col items-center justify-center rounded-3xl bg-gradient-to-br from-amber-500 via-orange-500 to-pink-500 p-8 text-center text-white shadow-xl"
              >
                <AlertCircle className="h-16 w-16 text-white" />
                <h2 className="mt-4 font-display text-4xl font-bold sm:text-5xl">
                  Too soon!
                </h2>
                <p className="mt-2 max-w-sm text-base font-medium text-white/90">
                  No penalty — your official attempt wasn&apos;t used. Wait until
                  the screen flashes green!
                </p>
                <span className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3 font-display text-sm font-bold text-ink shadow-md">
                  <RotateCcw className="h-4 w-4 text-orange-500" />
                  Tap to Re-Arm
                </span>
              </motion.button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
