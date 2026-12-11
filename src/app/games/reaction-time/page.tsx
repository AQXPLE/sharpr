"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, RotateCcw } from "lucide-react";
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
  }, [
    phase,
    beginTrial,
    clearWaitTimer,
    mode,
    hasPlayedOfficialToday,
    recordAttempt,
  ]);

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
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
          >
            {phase === "intro" && (
              <motion.button
                type="button"
                onPointerDown={handleActionTrigger}
                whileHover={{ scale: 1.005 }}
                whileTap={{ scale: 0.992 }}
                className="group relative flex min-h-[420px] w-full cursor-pointer select-none flex-col items-center justify-between overflow-hidden rounded-3xl border border-indigo-electric/50 bg-gradient-to-b from-indigo-electric via-indigo-deep to-onyx p-8 text-center text-white shadow-indigo"
              >
                <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-mint">
                  {mode === "official" &&
                  !hasPlayedOfficialToday("reaction-time")
                    ? "OFFICIAL DAILY RUN // 1 OF 1"
                    : "UNLIMITED PRACTICE CHAMBER"}
                </span>

                <div>
                  <h2 className="font-display text-5xl uppercase tracking-wide text-white sm:text-6xl">
                    TAP ANYWHERE{" "}
                    <span className="font-serif lowercase italic tracking-normal text-mint">
                      to arm.
                    </span>
                  </h2>
                  <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-chalk/85 sm:text-base">
                    Hold steady on crimson. Strike the instant the chamber flips
                    to <strong className="text-mint">tropical mint</strong>—by
                    click, tap, or Spacebar.
                  </p>
                </div>

                <span className="inline-flex items-center gap-2.5 rounded-full bg-mint px-7 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-onyx shadow-mint transition group-hover:bg-mint-bright">
                  <span>Click or Press Space</span>
                  <ArrowRight className="h-4 w-4" />
                </span>
              </motion.button>
            )}

            {phase === "waiting" && (
              <button
                type="button"
                onPointerDown={handleActionTrigger}
                className="relative flex min-h-[420px] w-full cursor-pointer select-none flex-col items-center justify-center overflow-hidden rounded-3xl bg-[#D91E48] p-8 text-center text-white shadow-2xl"
              >
                <motion.div
                  animate={{ scale: [1, 1.9], opacity: [0.4, 0] }}
                  transition={{ duration: 1.3, repeat: Infinity }}
                  className="absolute h-36 w-36 rounded-full border-2 border-white"
                />
                <span className="font-mono text-xs uppercase tracking-[0.26em] text-white/80">
                  HOLD STEADY
                </span>
                <h2 className="mt-3 font-display text-6xl uppercase tracking-wide sm:text-7xl">
                  WAIT FOR MINT...
                </h2>
              </button>
            )}

            {phase === "ready" && (
              <button
                type="button"
                onPointerDown={handleActionTrigger}
                className="flex min-h-[420px] w-full cursor-pointer select-none flex-col items-center justify-center rounded-3xl bg-mint p-8 text-center text-onyx shadow-mint"
              >
                <span className="font-mono text-xs font-bold uppercase tracking-[0.28em] text-onyx/75">
                  SIGNAL LIVE
                </span>
                <h2 className="mt-2 font-display text-7xl uppercase tracking-wide sm:text-8xl">
                  TAP NOW!
                </h2>
              </button>
            )}

            {phase === "early" && (
              <motion.button
                type="button"
                onPointerDown={handleActionTrigger}
                initial={{ x: -12 }}
                animate={{ x: [-12, 12, -8, 8, -4, 0] }}
                transition={{ duration: 0.34 }}
                className="flex min-h-[420px] w-full cursor-pointer select-none flex-col items-center justify-center rounded-3xl border border-signal-crimson/60 bg-onyx-surface p-8 text-center text-chalk"
              >
                <span className="font-mono text-xs uppercase tracking-[0.24em] text-signal-crimson">
                  FALSE START // NO PENALTY
                </span>
                <h2 className="mt-3 font-display text-5xl uppercase tracking-wide text-white sm:text-6xl">
                  TOO EARLY.
                </h2>
                <p className="mt-2 max-w-sm text-sm text-chalk-muted">
                  Your official attempt wasn&apos;t spent. Wait for the mint
                  signal before firing.
                </p>
                <span className="mt-7 inline-flex items-center gap-2 rounded-full bg-mint px-6 py-3 text-xs font-bold uppercase tracking-[0.18em] text-onyx">
                  <RotateCcw className="h-3.5 w-3.5" />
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
