"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, RotateCcw, Zap } from "lucide-react";
import { GameResultCard } from "@/components/games/GameResultCard";
import { GameSeoSection } from "@/components/games/GameSeoSection";
import { DoodleAsterisk } from "@/components/editorial/Doodles";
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
  const [falseStartMode, setFalseStartMode] = useState<boolean>(false);
  const [decoyFlash, setDecoyFlash] = useState<boolean>(false);
  const [phase, setPhase] = useState<Phase>("intro");
  const [result, setResult] = useState<RecordAttemptResult | null>(null);

  const phaseRef = useRef<Phase>("intro");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const decoyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const decoyOffRef = useRef<ReturnType<typeof setTimeout> | null>(null);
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
    if (decoyTimerRef.current) {
      clearTimeout(decoyTimerRef.current);
      decoyTimerRef.current = null;
    }
    if (decoyOffRef.current) {
      clearTimeout(decoyOffRef.current);
      decoyOffRef.current = null;
    }
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setDecoyFlash(false);
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const beginTrial = useCallback(
    (overrideMode?: PlayMode) => {
      clearTimers();
      const activeMode = overrideMode ?? mode;
      if (overrideMode) setMode(overrideMode);
      setResult(null);
      phaseRef.current = "waiting";
      setPhase("waiting");

      const randomDelay = 1500 + Math.random() * 2600;

      // Optional Practice-only False Start Mode: occasional decoy near-crimson flash before green
      const isPracticeRun =
        activeMode === "practice" || hasPlayedOfficialToday("reaction-time");
      if (isPracticeRun && falseStartMode && Math.random() < 0.65) {
        const decoyAt = 650 + Math.random() * Math.max(300, randomDelay - 1150);
        decoyTimerRef.current = setTimeout(() => {
          if (phaseRef.current === "waiting") {
            setDecoyFlash(true);
            decoyOffRef.current = setTimeout(() => {
              setDecoyFlash(false);
            }, 220);
          }
        }, decoyAt);
      }

      timerRef.current = setTimeout(() => {
        setDecoyFlash(false);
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
    [clearTimers, falseStartMode, hasPlayedOfficialToday, mode]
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
      {/* Compact Utility Strip */}
      <div className="mb-6 flex flex-col gap-3 border-b border-mellow/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center justify-between sm:justify-start sm:gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-mid transition hover:text-signal"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>All Drills</span>
          </Link>

          <div className="flex items-center gap-3 font-mono text-xs text-mid sm:hidden">
            {personalBest && (
              <span>
                PB{" "}
                <strong className="text-mellow">
                  {formatRawScore("reaction-time", personalBest.rawValue)}
                </strong>
              </span>
            )}
          </div>
        </div>

        {/* Inline Mode Switch */}
        <div className="grid grid-cols-2 rounded-full border border-mellow/12 bg-space-elevated p-1 text-xs shadow-sm sm:inline-flex">
          <button
            type="button"
            disabled={officialDone || isPlaying}
            onClick={() => !officialDone && setMode("official")}
            className={cn(
              "rounded-full px-3.5 py-2 font-semibold transition sm:py-1.5",
              officialDone
                ? "cursor-not-allowed text-signal/70"
                : mode === "official"
                  ? "bg-mellow text-space"
                  : "text-mid hover:text-mellow"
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
              "rounded-full px-3.5 py-2 font-semibold transition sm:py-1.5",
              mode === "practice" || officialDone
                ? "bg-signal text-mellow"
                : "text-mid hover:text-mellow"
            )}
          >
            Free Practice
          </button>
        </div>

        <div className="hidden items-center gap-3 font-mono text-xs text-mid sm:flex">
          {personalBest && (
            <span>
              PB{" "}
              <strong className="text-mellow">
                {formatRawScore("reaction-time", personalBest.rawValue)}
              </strong>
            </span>
          )}
          {officialDone && officialAttempt && (
            <span className="font-semibold text-signal">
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
        <div className="grid items-center gap-7 rounded-[28px] border border-mellow/12 bg-space-elevated p-6 shadow-card sm:p-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-signal">
              <Zap className="h-3.5 w-3.5" />
              <span>Visuomotor Speed</span>
            </div>

            <div className="mt-3 flex items-start gap-2.5">
              <h1 className="font-archivo text-4xl leading-[1.02] tracking-tight text-mellow sm:text-5xl">
                Reaction Time Test
              </h1>
              <DoodleAsterisk
                color="#FF3B30"
                className="mt-1 h-7 w-7 shrink-0"
              />
            </div>

            <p className="mt-4 max-w-md text-sm leading-relaxed text-mid sm:text-base">
              The field arms in crimson for a random delay. Strike the instant
              it flips to green, captured on pointer-down for raw millisecond
              precision.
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
                className="inline-flex min-h-[48px] w-full touch-manipulation items-center justify-center gap-2.5 rounded-full bg-signal px-7 py-3.5 text-sm font-semibold text-mellow transition hover:bg-signal-hover sm:w-auto"
              >
                <span>Start Reflex Check</span>
                <ArrowRight className="h-4 w-4" />
              </motion.button>

              <span className="hidden font-mono text-xs text-mid sm:inline">
                or press{" "}
                <kbd className="rounded-md border border-mellow/15 bg-space px-2 py-0.5 text-mellow">
                  Space
                </kbd>
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-mellow/10 bg-space p-5 lg:col-span-5">
            <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-mid">
              Signal Sequence
            </div>
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between rounded-xl border border-signal/35 bg-signal/12 px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-signal" />
                  <span className="text-xs font-semibold text-mellow">
                    Hold on Red
                  </span>
                </div>
                <span className="font-mono text-[11px] text-mid">1.5–4.1s</span>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-mint/35 bg-mint/10 px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-mint" />
                  <span className="text-xs font-semibold text-mint">
                    Strike on Green
                  </span>
                </div>
                <span className="font-mono text-[11px] font-semibold text-mint">
                  ~215 ms
                </span>
              </div>
            </div>
            <p className="mt-4 text-[11px] leading-relaxed text-mid">
              {mode === "official" && !officialDone
                ? "Official daily attempt selected. Feeds today's Brain Score."
                : "Free practice selected. Warm up as many times as you like."}
            </p>

            {/* Optional Practice-only False Start Mode toggle */}
            {(mode === "practice" || officialDone) && (
              <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-mellow/10 bg-space-elevated px-3.5 py-2.5">
                <div>
                  <div className="text-xs font-bold text-mellow">
                    False Start Mode{" "}
                    <span className="font-mono text-[10px] font-semibold text-signal">
                      PRACTICE
                    </span>
                  </div>
                  <div className="text-[11px] text-mid">
                    Occasional decoy flashes before green
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={falseStartMode}
                  onClick={() => setFalseStartMode((v) => !v)}
                  className={cn(
                    "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors",
                    falseStartMode ? "bg-signal" : "bg-mellow/15"
                  )}
                >
                  <span
                    className={cn(
                      "inline-block h-4 w-4 rounded-full bg-mellow shadow-sm transition-transform",
                      falseStartMode ? "translate-x-6" : "translate-x-1"
                    )}
                  />
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Persistent zero-lag tap arena (functional Red -> Green reaction mechanic intact) */
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            handleActionTrigger();
          }}
          className={cn(
            "relative flex min-h-[340px] w-full cursor-pointer touch-manipulation select-none flex-col items-center justify-center overflow-hidden rounded-3xl p-8 text-center sm:min-h-[420px]",
            phase === "waiting" &&
              (decoyFlash
                ? "bg-[#9A2D12] text-mellow"
                : "bg-[#D91E48] text-mellow"),
            phase === "ready" && "bg-mint text-space",
            phase === "early" &&
              "border border-signal/60 bg-space-elevated text-mellow"
          )}
        >
          {phase === "waiting" && (
            <>
              <span className="font-mono text-xs uppercase tracking-[0.22em] text-mellow/80">
                Hold Steady
              </span>
              <div className="mt-3 font-display text-5xl uppercase tracking-wide sm:text-7xl">
                WAIT FOR GREEN
              </div>
            </>
          )}

          {phase === "ready" && (
            <>
              <span className="font-mono text-xs font-bold uppercase tracking-[0.24em] text-space/75">
                Signal Live
              </span>
              <div className="mt-2 font-display text-6xl uppercase tracking-wide sm:text-8xl">
                TAP NOW!
              </div>
            </>
          )}

          {phase === "early" && (
            <>
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-signal">
                False Start · No Penalty
              </span>
              <div className="mt-3 font-display text-5xl uppercase tracking-wide text-mellow">
                TOO EARLY
              </div>
              <p className="mt-2 max-w-sm text-sm text-mid">
                Your official attempt wasn&apos;t spent. Wait until the screen
                flips to green.
              </p>
              <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-signal px-6 py-3 text-xs font-bold text-mellow">
                <RotateCcw className="h-3.5 w-3.5" />
                Tap to Re-Arm
              </span>
            </>
          )}
        </button>
      )}

      <GameSeoSection gameId="reaction-time" />
    </div>
  );
}
