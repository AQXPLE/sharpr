"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  RotateCcw,
  Sparkles,
  Trophy,
  Zap,
  AlertCircle,
} from "lucide-react";
import { calculateDailyPercentile } from "@/lib/scoring";
import { fireMicroCelebration } from "@/lib/celebrate";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";

type MiniPhase = "idle" | "waiting" | "ready" | "early" | "result";

export function HeroMiniGame() {
  const [phase, setPhase] = useState<MiniPhase>("idle");
  const [reactionMs, setReactionMs] = useState<number>(0);
  const [sessionBest, setSessionBest] = useState<number | null>(null);
  const [tries, setTries] = useState<number>(0);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const greenTimestampRef = useRef<number>(0);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearTimer();
  }, [clearTimer]);

  const startRound = useCallback(() => {
    clearTimer();
    setPhase("waiting");
    const delay = 1350 + Math.random() * 2200;
    timerRef.current = setTimeout(() => {
      greenTimestampRef.current = performance.now();
      setPhase("ready");
    }, delay);
  }, [clearTimer]);

  const handlePadPointerDown = () => {
    if (phase === "idle" || phase === "early") {
      startRound();
      return;
    }

    if (phase === "waiting") {
      clearTimer();
      setPhase("early");
      return;
    }

    if (phase === "ready") {
      const elapsed = Math.max(
        95,
        Math.round(performance.now() - greenTimestampRef.current)
      );
      setReactionMs(elapsed);
      setTries((t) => t + 1);
      setPhase("result");

      if (sessionBest === null || elapsed < sessionBest) {
        setSessionBest(elapsed);
        if (elapsed <= 240 || sessionBest !== null) {
          fireMicroCelebration();
        }
      }
    }
  };

  const percentile =
    reactionMs > 0 ? calculateDailyPercentile("reaction-time", reactionMs) : 0;

  return (
    <div className="relative">
      {/* Decorative outer glow */}
      <div className="pointer-events-none absolute -inset-3 -z-10 rounded-[2rem] bg-gradient-to-tr from-electric-purple/30 via-electric-pink/30 to-electric-orange/35 blur-2xl" />

      <div className="overflow-hidden rounded-[2rem] border-2 border-white/90 bg-white/90 p-3 shadow-card-hover backdrop-blur-xl sm:p-4">
        {/* Top Widget Bar */}
        <div className="mb-3 flex items-center justify-between px-2 pt-1">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </span>
            <span className="text-xs font-extrabold uppercase tracking-wider text-ink">
              Live Mini-Game · Reflex Check
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs font-bold text-ink-muted">
            {sessionBest !== null ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100/90 px-2.5 py-0.5 text-amber-900">
                <Trophy className="h-3 w-3 text-amber-500" />
                Best: {sessionBest} ms
              </span>
            ) : (
              <span className="rounded-full bg-purple-100/80 px-2.5 py-0.5 text-electric-purple">
                Interactive Preview
              </span>
            )}
          </div>
        </div>

        {/* Interactive Arena Pad */}
        <AnimatePresence mode="wait">
          {phase === "idle" && (
            <motion.button
              key="idle"
              type="button"
              onPointerDown={handlePadPointerDown}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              className="group relative flex h-[300px] w-full cursor-pointer select-none flex-col items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br from-electric-purple via-electric-pink to-electric-orange p-6 text-center text-white shadow-lg sm:h-[330px]"
            >
              <motion.div
                animate={{ scale: [1, 1.12, 1], rotate: [0, 4, -4, 0] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
                className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 shadow-lg backdrop-blur-md"
              >
                <Zap className="h-8 w-8 fill-white text-white" />
              </motion.div>

              <h3 className="mt-4 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                How fast is your brain today?
              </h3>
              <p className="mt-1.5 max-w-xs text-sm font-medium text-white/90">
                Tap anywhere here. When red snaps to{" "}
                <span className="font-extrabold underline decoration-emerald-300 decoration-2">
                  electric green
                </span>
                , click as fast as you can!
              </p>

              <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 font-display text-sm font-bold text-ink shadow-lg transition group-hover:scale-105">
                <Sparkles className="h-4 w-4 text-electric-pink" />
                Tap to Play Right Now
              </span>
            </motion.button>
          )}

          {phase === "waiting" && (
            <motion.button
              key="waiting"
              type="button"
              onPointerDown={handlePadPointerDown}
              initial={{ opacity: 0.85 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative flex h-[300px] w-full cursor-pointer select-none flex-col items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br from-rose-600 via-red-500 to-orange-600 p-6 text-center text-white shadow-lg sm:h-[330px]"
            >
              <motion.div
                animate={{ scale: [1, 1.5], opacity: [0.45, 0] }}
                transition={{ duration: 1.2, repeat: Infinity }}
                className="absolute h-28 w-28 rounded-full border-4 border-white"
              />
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
                <span className="h-4 w-4 animate-pulse rounded-full bg-white" />
              </div>
              <div className="mt-5 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Wait for green...
              </div>
              <p className="mt-1 text-sm font-semibold text-white/85">
                Finger ready — don&apos;t flinch early!
              </p>
            </motion.button>
          )}

          {phase === "ready" && (
            <motion.button
              key="ready"
              type="button"
              onPointerDown={handlePadPointerDown}
              initial={{ scale: 0.98 }}
              animate={{ scale: 1 }}
              className="flex h-[300px] w-full cursor-pointer select-none flex-col items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-400 via-green-500 to-teal-500 p-6 text-center text-white shadow-xl sm:h-[330px]"
            >
              <Zap className="h-14 w-14 fill-white text-white drop-shadow" />
              <div className="mt-3 font-display text-5xl font-bold tracking-tight drop-shadow-sm">
                TAP NOW!
              </div>
              <p className="mt-1 text-sm font-bold uppercase tracking-widest text-white/95">
                Go Go Go!
              </p>
            </motion.button>
          )}

          {phase === "early" && (
            <motion.button
              key="early"
              type="button"
              onPointerDown={handlePadPointerDown}
              initial={{ x: -12 }}
              animate={{ x: [-12, 12, -8, 8, -4, 0] }}
              transition={{ duration: 0.35 }}
              className="flex h-[300px] w-full cursor-pointer select-none flex-col items-center justify-center rounded-3xl bg-gradient-to-br from-amber-500 via-orange-500 to-pink-500 p-6 text-center text-white shadow-lg sm:h-[330px]"
            >
              <AlertCircle className="h-12 w-12 text-white" />
              <div className="mt-3 font-display text-3xl font-bold">
                Whoa, too early!
              </div>
              <p className="mt-1 text-sm font-medium text-white/90">
                Wait until the pad flashes bright green.
              </p>
              <span className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2 font-display text-sm font-bold text-ink shadow">
                <RotateCcw className="h-3.5 w-3.5" />
                Tap to Try Again
              </span>
            </motion.button>
          )}

          {phase === "result" && (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 360, damping: 25 }}
              className="flex h-[300px] w-full flex-col items-center justify-between rounded-3xl bg-gradient-to-br from-purple-950 via-indigo-950 to-fuchsia-950 p-6 text-center text-white shadow-xl sm:h-[330px]"
            >
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-amber-300 backdrop-blur-sm">
                <Zap className="h-3.5 w-3.5 fill-amber-300" />
                {reactionMs < 200
                  ? "Lightning Reflexes!"
                  : reactionMs < 250
                    ? "Dialed In!"
                    : "Solid Baseline!"}
              </div>

              <div>
                <div className="bg-gradient-to-r from-amber-300 via-pink-300 to-orange-300 bg-clip-text font-display text-6xl font-bold tracking-tight text-transparent sm:text-7xl">
                  <AnimatedNumber value={reactionMs} duration={0.55} />
                  <span className="ml-1.5 text-3xl text-white/80">ms</span>
                </div>
                <p className="mt-1.5 text-xs font-semibold text-purple-200 sm:text-sm">
                  Better than{" "}
                  <strong className="text-white">{percentile}%</strong> of
                  attempts today · Run #{tries}
                </p>
              </div>

              <div className="flex w-full flex-col gap-2 sm:flex-row">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={startRound}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-white/15 px-4 py-2.5 font-display text-xs font-bold text-white backdrop-blur-sm transition hover:bg-white/25 sm:text-sm"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Try Again
                </motion.button>

                <Link href="/games/reaction-time" className="flex-1">
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    className="flex h-full items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-electric-pink to-electric-orange px-4 py-2.5 font-display text-xs font-bold text-white shadow-md sm:text-sm"
                  >
                    <span>Official Daily Run</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </motion.div>
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
