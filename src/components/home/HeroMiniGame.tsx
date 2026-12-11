"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, RotateCcw } from "lucide-react";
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
      {/* Subtle Electric Indigo studio aura behind instrument */}
      <div className="pointer-events-none absolute -inset-4 -z-10 rounded-[2rem] bg-indigo-electric/30 blur-3xl" />

      <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-onyx-surface/90 p-3 shadow-panel backdrop-blur-xl sm:p-4">
        {/* Instrument Telemetry Header */}
        <div className="mb-3 flex items-center justify-between px-2 pt-0.5 font-mono text-[10px] uppercase tracking-[0.2em] text-chalk-muted">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-mint opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-mint" />
            </span>
            <span>CHRONO // 01 — LIVE PAD</span>
          </div>

          <div>
            {sessionBest !== null ? (
              <span className="text-mint">BEST {sessionBest} MS</span>
            ) : (
              <span>PLAYABLE DEMO</span>
            )}
          </div>
        </div>

        {/* Interactive Reflex Chamber */}
        <AnimatePresence mode="wait">
          {phase === "idle" && (
            <motion.button
              key="idle"
              type="button"
              onPointerDown={handlePadPointerDown}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              whileHover={{ scale: 1.006 }}
              whileTap={{ scale: 0.99 }}
              className="group relative flex h-[310px] w-full cursor-pointer select-none flex-col items-center justify-between overflow-hidden rounded-2xl border border-indigo-electric/45 bg-gradient-to-b from-indigo-electric/90 via-indigo-deep/90 to-onyx p-6 text-center text-white sm:h-[340px]"
            >
              {/* Registration crosshairs */}
              <span className="pointer-events-none absolute left-4 top-3 font-mono text-xs text-white/30">
                +
              </span>
              <span className="pointer-events-none absolute right-4 top-3 font-mono text-xs text-white/30">
                +
              </span>
              <span className="pointer-events-none absolute bottom-3 left-4 font-mono text-xs text-white/30">
                +
              </span>
              <span className="pointer-events-none absolute bottom-3 right-4 font-mono text-xs text-white/30">
                +
              </span>

              <div className="font-mono text-[10px] uppercase tracking-[0.24em] text-mint">
                VISUOMOTOR LATENCY CHECK
              </div>

              <div>
                <div className="font-display text-4xl uppercase leading-none tracking-wide text-white sm:text-5xl">
                  TEST YOUR{" "}
                  <span className="font-serif lowercase italic tracking-normal text-mint">
                    reflex.
                  </span>
                </div>
                <p className="mx-auto mt-3 max-w-[250px] text-xs leading-relaxed text-chalk/80">
                  Tap to arm. Hold through crimson—strike the instant the field
                  snaps to{" "}
                  <span className="font-semibold text-mint">tropical mint</span>.
                </p>
              </div>

              <span className="inline-flex items-center gap-2 rounded-full bg-mint px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.18em] text-onyx shadow-mint transition group-hover:bg-mint-bright">
                <span>Tap to Arm Sensor</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </motion.button>
          )}

          {phase === "waiting" && (
            <motion.button
              key="waiting"
              type="button"
              onPointerDown={handlePadPointerDown}
              initial={{ opacity: 0.9 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative flex h-[310px] w-full cursor-pointer select-none flex-col items-center justify-center overflow-hidden rounded-2xl bg-[#D91E48] p-6 text-center text-white sm:h-[340px]"
            >
              <motion.div
                animate={{ scale: [1, 1.75], opacity: [0.4, 0] }}
                transition={{ duration: 1.25, repeat: Infinity }}
                className="absolute h-28 w-28 rounded-full border border-white"
              />
              <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-white/80">
                ARMED // HOLD STEADY
              </span>
              <div className="mt-3 font-display text-5xl uppercase tracking-wide sm:text-6xl">
                WAIT FOR MINT
              </div>
              <p className="mt-2 font-mono text-[11px] text-white/75">
                Do not flinch early
              </p>
            </motion.button>
          )}

          {phase === "ready" && (
            <motion.button
              key="ready"
              type="button"
              onPointerDown={handlePadPointerDown}
              initial={{ scale: 0.99 }}
              animate={{ scale: 1 }}
              className="flex h-[310px] w-full cursor-pointer select-none flex-col items-center justify-center rounded-2xl bg-mint p-6 text-center text-onyx shadow-mint sm:h-[340px]"
            >
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.28em] text-onyx/75">
                SIGNAL LIVE
              </span>
              <div className="mt-2 font-display text-6xl uppercase tracking-wide sm:text-7xl">
                TAP NOW!
              </div>
            </motion.button>
          )}

          {phase === "early" && (
            <motion.button
              key="early"
              type="button"
              onPointerDown={handlePadPointerDown}
              initial={{ x: -10 }}
              animate={{ x: [-10, 10, -7, 7, -3, 0] }}
              transition={{ duration: 0.34 }}
              className="flex h-[310px] w-full cursor-pointer select-none flex-col items-center justify-center rounded-2xl border border-signal-crimson/60 bg-onyx-elevated p-6 text-center text-chalk sm:h-[340px]"
            >
              <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-signal-crimson">
                FALSE START
              </span>
              <div className="mt-2 font-display text-4xl uppercase tracking-wide text-white">
                TOO EARLY.
              </div>
              <p className="mt-2 text-xs text-chalk-muted">
                Wait until the crimson field flips to mint.
              </p>
              <span className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-white/25 px-5 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-chalk">
                <RotateCcw className="h-3.5 w-3.5" />
                Tap to Re-Arm
              </span>
            </motion.button>
          )}

          {phase === "result" && (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
              className="flex h-[310px] w-full flex-col items-center justify-between rounded-2xl border border-mint/30 bg-onyx p-6 text-center text-chalk sm:h-[340px]"
            >
              <div className="flex w-full items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-chalk-muted">
                <span className="text-mint">
                  {reactionMs < 210
                    ? "RAZOR SHARP"
                    : reactionMs < 265
                      ? "DIALED IN"
                      : "CALIBRATED"}
                </span>
                <span>RUN #{String(tries).padStart(2, "0")}</span>
              </div>

              <div>
                <div className="flex items-baseline justify-center gap-2">
                  <span className="font-display text-7xl tracking-wide text-mint sm:text-8xl">
                    <AnimatedNumber value={reactionMs} duration={0.5} />
                  </span>
                  <span className="font-mono text-xl text-chalk-muted">ms</span>
                </div>
                <p className="mt-2 font-mono text-xs text-chalk-muted">
                  Faster than{" "}
                  <span className="font-bold text-chalk">{percentile}%</span> of
                  attempts today
                </p>
              </div>

              <div className="flex w-full gap-2.5">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={startRound}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-white/20 px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.15em] text-chalk transition hover:border-white/40"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Again
                </motion.button>

                <Link href="/games/reaction-time" className="flex-1">
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex h-full items-center justify-center gap-1.5 rounded-full bg-mint px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.15em] text-onyx shadow-mint"
                  >
                    <span>Official Run</span>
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
