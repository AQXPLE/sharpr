"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, RotateCcw, Zap } from "lucide-react";
import { GameResultCard } from "@/components/games/GameResultCard";
import { useSharpR } from "@/context/SharpRContext";
import { PlayMode } from "@/lib/types";
import { formatRawScore } from "@/lib/scoring";
import { RecordAttemptResult } from "@/lib/storage";
import { cn } from "@/lib/utils";

type Phase = "intro" | "waiting" | "ready" | "early" | "result";

export default function ReactionTimePage() {
  const {
    isHydrated,
    hasPlayedOfficialToday,
    getTodaysOfficialAttempt,
    recordAttempt,
    state,
  } = useSharpR();

  const [mode, setMode] = useState<PlayMode>("official");
  const [phase, setPhase] = useState<Phase>("intro");
  const [result, setResult] = useState<RecordAttemptResult | null>(null);

  const phaseRef = useRef<Phase>("intro");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef = useRef<number | null>(null);
  const readyTimeRef = useRef<number>(0);

  const officialDone = isHydrated && hasPlayedOfficialToday("reaction-time");
  const officialAttempt = isHydrated
    ? getTodaysOfficialAttempt("reaction-time")
    : undefined;
  const personalBest = isHydrated ? state.personalBests["reaction-time"] : null;

  useEffect(() => {
    if (officialDone) setMode("practice");
  }, [officialDone]);

  const clearTimers = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const beginTrial = useCallback(
    (overrideMode?: PlayMode) => {
      clearTimers();
      if (overrideMode) setMode(overrideMode);
      setResult(null);
      phaseRef.current = "waiting";
      setPhase("waiting");

      const randomDelay = 1500 + Math.random() * 2600;
      timerRef.current = setTimeout(() => {
        phaseRef.current = "ready";
        readyTimeRef.current = performance.now();
        setPhase("ready");
        rafRef.current = requestAnimationFrame(() => {
          if (phaseRef.current === "ready") {
            readyTimeRef.current = performance.now();
          }
        });
      }, randomDelay);
    },
    [clearTimers]
  );

  const handleActionTrigger = useCallback(() => {
    const current = phaseRef.current;

    if (current === "intro" || current === "early") {
      beginTrial();
      return;
    }

    if (current === "waiting") {
      clearTimers();
      phaseRef.current = "early";
      setPhase("early");
      return;
    }

    if (current === "ready") {
      const now = performance.now();
      clearTimers();
      const elapsedMs = Math.max(85, Math.round(now - readyTimeRef.current));
      const effectiveMode: PlayMode =
        mode === "official" && !hasPlayedOfficialToday("reaction-time")
          ? "official"
          : "practice";

      phaseRef.current = "result";
      const summary = recordAttempt("reaction-time", elapsedMs, effectiveMode);
      setResult(summary);
      setPhase("result");
      if (effectiveMode === "official") setMode("practice");
    }
  }, [beginTrial, clearTimers, mode, hasPlayedOfficialToday, recordAttempt]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" && phaseRef.current !== "result") {
        e.preventDefault();
        handleActionTrigger();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleActionTrigger]);

  const isPlaying = phase === "waiting" || phase === "ready";

  return (
    <div className="mx-auto max-w-5xl px-4 pb-14 pt-5 sm:px-6 sm:pt-8">
      {/* Compact Utility Strip — responsive stacking on mobile */}
      <div className="mb-6 flex flex-col gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center justify-between sm:justify-start sm:gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-chalk-muted transition hover:text-mint"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>All Drills</span>
          </Link>

          <div className="flex items-center gap-3 font-mono text-xs text-chalk-muted sm:hidden">
            {personalBest && (
              <span>
                PB{" "}
                <strong className="text-chalk">
                  {formatRawScore("reaction-time", personalBest.rawValue)}
                </strong>
              </span>
            )}
          </div>
        </div>

        {/* Inline Mode Switch */}
        <div className="grid grid-cols-2 rounded-xl border border-white/15 bg-onyx-surface p-1 text-xs sm:inline-flex">
          <button
            type="button"
            disabled={officialDone || isPlaying}
            onClick={() => !officialDone && setMode("official")}
            className={cn(
              "rounded-lg px-3.5 py-2 font-semibold transition sm:py-1.5",
              officialDone
                ? "cursor-not-allowed text-mint/70"
                : mode === "official"
                  ? "bg-mint text-onyx"
                  : "text-chalk-muted hover:text-chalk"
            )}
          >
            {officialDone ? (
              <span className="inline-flex items-center justify-center gap-1">
                <Check className="h-3.5 w-3.5" />
                Official Done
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
              "rounded-lg px-3.5 py-2 font-semibold transition sm:py-1.5",
              mode === "practice" || officialDone
                ? "bg-indigo-electric text-white"
                : "text-chalk-muted hover:text-chalk"
            )}
          >
            Free Practice
          </button>
        </div>

        <div className="hidden items-center gap-3 font-mono text-xs text-chalk-muted sm:flex">
          {personalBest && (
            <span>
              PB{" "}
              <strong className="text-chalk">
                {formatRawScore("reaction-time", personalBest.rawValue)}
              </strong>
            </span>
          )}
          {officialDone && officialAttempt && (
            <span className="text-mint">
              Today {formatRawScore("reaction-time", officialAttempt.rawValue)}
            </span>
          )}
        </div>
      </div>

      {phase === "result" && result ? (
        <GameResultCard
          gameId="reaction-time"
          result={result}
          onPlayAgainPractice={() => beginTrial("practice")}
          onPlayOfficialNow={
            !hasPlayedOfficialToday("reaction-time")
              ? () => beginTrial("official")
              : undefined
          }
        />
      ) : phase === "intro" ? (
        <div className="grid items-center gap-7 rounded-3xl border border-white/15 bg-onyx-surface p-6 sm:p-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-mint">
              <Zap className="h-3.5 w-3.5" />
              <span>Visuomotor Speed</span>
            </div>

            <h1 className="mt-3 font-display text-5xl uppercase leading-[0.95] tracking-wide text-white sm:text-6xl">
              TAP ON MINT
            </h1>

            <p className="mt-4 max-w-md text-sm leading-relaxed text-chalk-muted sm:text-base">
              The field arms in crimson for a random delay. Strike the instant
              it flips to tropical mint—captured on pointer-down for raw
              millisecond precision.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onPointerDown={(e) => {
                  e.preventDefault();
                  handleActionTrigger();
                }}
                className="inline-flex w-full touch-manipulation items-center justify-center gap-2.5 rounded-xl bg-mint px-6 py-4 text-sm font-bold text-onyx transition hover:bg-mint-bright sm:w-auto sm:py-3.5"
              >
                <span>Start Reflex Check</span>
                <ArrowRight className="h-4 w-4" />
              </motion.button>

              <span className="hidden font-mono text-xs text-chalk-subtle sm:inline">
                or press{" "}
                <kbd className="rounded border border-white/20 bg-onyx px-2 py-0.5 text-chalk">
                  Space
                </kbd>
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-onyx p-5 lg:col-span-5">
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-chalk-subtle">
              Signal Sequence
            </div>
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between rounded-xl border border-signal-crimson/40 bg-signal-crimson/15 px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-signal-crimson" />
                  <span className="text-xs font-semibold text-white">
                    Hold on Crimson
                  </span>
                </div>
                <span className="font-mono text-[11px] text-chalk-muted">
                  1.5–4.1s
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-mint/45 bg-mint/15 px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-mint" />
                  <span className="text-xs font-semibold text-mint">
                    Strike on Mint
                  </span>
                </div>
                <span className="font-mono text-[11px] text-mint">~215 ms</span>
              </div>
            </div>
            <p className="mt-4 text-[11px] leading-relaxed text-chalk-subtle">
              {mode === "official" && !officialDone
                ? "Official daily attempt selected — feeds today's Brain Score."
                : "Free practice selected — warm up as many times as you like."}
            </p>
          </div>
        </div>
      ) : (
        /* Single persistent zero-lag tap arena for waiting / ready / early */
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            handleActionTrigger();
          }}
          className={cn(
            "relative flex min-h-[340px] w-full cursor-pointer touch-manipulation select-none flex-col items-center justify-center overflow-hidden rounded-3xl p-8 text-center sm:min-h-[420px]",
            phase === "waiting" && "bg-[#D91E48] text-white",
            phase === "ready" && "bg-mint text-onyx",
            phase === "early" &&
              "border border-signal-crimson/60 bg-onyx-surface text-chalk"
          )}
        >
          {phase === "waiting" && (
            <>
              <span className="font-mono text-xs uppercase tracking-[0.22em] text-white/80">
                Hold Steady
              </span>
              <h2 className="mt-3 font-display text-5xl uppercase tracking-wide sm:text-7xl">
                WAIT FOR MINT
              </h2>
            </>
          )}

          {phase === "ready" && (
            <>
              <span className="font-mono text-xs font-bold uppercase tracking-[0.24em] text-onyx/75">
                Signal Live
              </span>
              <h2 className="mt-2 font-display text-6xl uppercase tracking-wide sm:text-8xl">
                TAP NOW!
              </h2>
            </>
          )}

          {phase === "early" && (
            <>
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-signal-crimson">
                False Start · No Penalty
              </span>
              <h2 className="mt-3 font-display text-5xl uppercase tracking-wide text-white">
                TOO EARLY
              </h2>
              <p className="mt-2 max-w-sm text-sm text-chalk-muted">
                Your official attempt wasn&apos;t spent. Wait until the screen
                flips to mint.
              </p>
              <span className="mt-6 inline-flex items-center gap-2 rounded-xl bg-mint px-5 py-3 text-xs font-bold text-onyx">
                <RotateCcw className="h-3.5 w-3.5" />
                Tap to Re-Arm
              </span>
            </>
          )}
        </button>
      )}
    </div>
  );
}
