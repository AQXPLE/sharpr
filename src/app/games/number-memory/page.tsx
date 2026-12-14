"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Delete, Hash } from "lucide-react";
import { GameResultCard } from "@/components/games/GameResultCard";
import { useSharpR } from "@/context/SharpRContext";
import { PlayMode } from "@/lib/types";
import { formatRawScore } from "@/lib/scoring";
import { RecordAttemptResult } from "@/lib/storage";
import { cn } from "@/lib/utils";

type Phase = "intro" | "memorize" | "recall" | "round_clear" | "result";

function generateRandomDigits(length: number): string {
  const first = Math.floor(Math.random() * 9) + 1;
  let out = String(first);
  for (let i = 1; i < length; i++) {
    out += String(Math.floor(Math.random() * 10));
  }
  return out;
}

const PREVIEW_SAMPLES = ["7", "48", "915", "6204", "83719"];

export default function NumberMemoryPage() {
  const {
    isHydrated,
    hasPlayedOfficialToday,
    getTodaysOfficialAttempt,
    recordAttempt,
    state,
  } = useSharpR();

  const [mode, setMode] = useState<PlayMode>("official");
  const [phase, setPhase] = useState<Phase>("intro");
  const [round, setRound] = useState<number>(1);
  const [targetNumber, setTargetNumber] = useState<string>("");
  const [userInput, setUserInput] = useState<string>("");
  const [flashDurationMs, setFlashDurationMs] = useState<number>(1000);
  const [result, setResult] = useState<RecordAttemptResult | null>(null);
  const [sampleIdx, setSampleIdx] = useState<number>(2);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const officialDone = isHydrated && hasPlayedOfficialToday("number-memory");
  const officialAttempt = isHydrated
    ? getTodaysOfficialAttempt("number-memory")
    : undefined;
  const personalBest = isHydrated ? state.personalBests["number-memory"] : null;

  useEffect(() => {
    if (officialDone) setMode("practice");
  }, [officialDone]);

  useEffect(() => {
    if (phase !== "intro") return;
    const id = setInterval(() => {
      setSampleIdx((i) => (i + 1) % PREVIEW_SAMPLES.length);
    }, 1500);
    return () => clearInterval(id);
  }, [phase]);

  const clearTimers = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const launchRound = useCallback(
    (nextRound: number) => {
      clearTimers();
      const digits = generateRandomDigits(nextRound);
      const duration = Math.min(2400, 1000 + Math.max(0, nextRound - 3) * 140);

      setRound(nextRound);
      setTargetNumber(digits);
      setUserInput("");
      setFlashDurationMs(duration);
      setPhase("memorize");

      timerRef.current = setTimeout(() => {
        setPhase("recall");
      }, duration);
    },
    [clearTimers]
  );

  const startGame = useCallback(
    (overrideMode?: PlayMode) => {
      if (overrideMode) setMode(overrideMode);
      setResult(null);
      launchRound(1);
    },
    [launchRound]
  );

  const handleSubmitGuess = useCallback(() => {
    if (phase !== "recall") return;
    const cleaned = userInput.trim();
    if (!cleaned) return;

    if (cleaned === targetNumber) {
      setPhase("round_clear");
      timerRef.current = setTimeout(() => {
        launchRound(round + 1);
      }, 650);
    } else {
      const digitsRemembered = Math.max(0, round - 1);
      const effectiveMode: PlayMode =
        mode === "official" && !hasPlayedOfficialToday("number-memory")
          ? "official"
          : "practice";

      const summary = recordAttempt(
        "number-memory",
        digitsRemembered,
        effectiveMode
      );
      setResult(summary);
      setPhase("result");
      if (effectiveMode === "official") setMode("practice");
    }
  }, [
    phase,
    userInput,
    targetNumber,
    launchRound,
    round,
    mode,
    hasPlayedOfficialToday,
    recordAttempt,
  ]);

  const appendKeypadDigit = useCallback((d: string) => {
    setUserInput((prev) => (prev.length < 24 ? prev + d : prev));
  }, []);

  const backspaceKeypad = useCallback(() => {
    setUserInput((prev) => prev.slice(0, -1));
  }, []);

  // Physical keyboard support (desktop/laptop) WITHOUT focusing any native <input>
  // so mobile OS soft keyboards NEVER pop up when tapping on-screen buttons!
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in a modal input
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      if (phase === "intro" && (e.key === "Enter" || e.code === "Space")) {
        e.preventDefault();
        startGame();
        return;
      }

      if (phase !== "recall") return;

      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        appendKeypadDigit(e.key);
      } else if (e.key === "Backspace") {
        e.preventDefault();
        backspaceKeypad();
      } else if (e.key === "Enter") {
        e.preventDefault();
        handleSubmitGuess();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    phase,
    startGame,
    appendKeypadDigit,
    backspaceKeypad,
    handleSubmitGuess,
  ]);

  const isPlaying =
    phase === "memorize" || phase === "recall" || phase === "round_clear";

  const digitComparisonDetail = (
    <div className="mx-auto max-w-lg rounded-2xl border border-white/10 bg-onyx p-4 text-center">
      <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-chalk-subtle">
        Round {round} Sequence Check ({round}{" "}
        {round === 1 ? "digit" : "digits"})
      </div>
      <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
        <div className="rounded-xl border border-white/10 bg-onyx-surface p-3">
          <div className="font-mono text-[10px] uppercase tracking-wider text-chalk-subtle">
            Target
          </div>
          <div className="mt-1.5 flex flex-wrap justify-center gap-1 font-mono text-lg font-bold tracking-wider">
            {targetNumber.split("").map((ch, i) => (
              <span
                key={i}
                className="rounded bg-mint/15 px-1.5 py-0.5 text-mint"
              >
                {ch}
              </span>
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-white/10 bg-onyx-surface p-3">
          <div className="font-mono text-[10px] uppercase tracking-wider text-chalk-subtle">
            Your Entry
          </div>
          <div className="mt-1.5 flex flex-wrap justify-center gap-1 font-mono text-lg font-bold tracking-wider">
            {userInput.split("").map((ch, i) => {
              const matches = targetNumber[i] === ch;
              return (
                <span
                  key={i}
                  className={cn(
                    "rounded px-1.5 py-0.5",
                    matches
                      ? "bg-mint/15 text-mint"
                      : "bg-signal-crimson/20 text-signal-crimson line-through"
                  )}
                >
                  {ch}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-5xl px-4 pb-14 pt-5 sm:px-6 sm:pt-10">
      {/* Compact mobile back + title header */}
      <div className="mb-4 flex items-center justify-between lg:hidden">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-chalk-muted hover:text-mint"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back</span>
        </Link>
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-mint">
          <Hash className="h-3.5 w-3.5" />
          <span>Number Memory</span>
        </div>
      </div>

      {/* 2-Column Split on Desktop; Terminal-First on Mobile */}
      <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Briefing Sidebar (order-2 on mobile so players jump straight in, order-1 on desktop) */}
        <aside className="order-2 space-y-5 lg:order-1 lg:col-span-4 lg:space-y-6">
          <Link
            href="/"
            className="hidden items-center gap-1.5 text-xs font-medium text-chalk-muted transition hover:text-mint lg:inline-flex"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Index</span>
          </Link>

          <div className="hidden lg:block">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-mint">
              <Hash className="h-3.5 w-3.5" />
              <span>Working Memory</span>
            </div>

            <h1 className="mt-3 font-sans text-3xl font-bold leading-tight tracking-tight text-white">
              Hold the sequence{" "}
              <span className="font-normal text-chalk-muted">
                for one second, then type it back.
              </span>
            </h1>
          </div>

          {/* Stacked Mode Selector */}
          <div className="grid grid-cols-2 gap-2 rounded-2xl border border-white/10 bg-onyx-surface p-2.5 lg:block lg:space-y-2 lg:p-3">
            <button
              type="button"
              disabled={officialDone || isPlaying}
              onClick={() => !officialDone && setMode("official")}
              className={cn(
                "flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition",
                officialDone
                  ? "cursor-not-allowed bg-mint/10 text-mint"
                  : mode === "official"
                    ? "bg-mint text-onyx"
                    : "text-chalk-muted hover:bg-white/[0.04] hover:text-chalk"
              )}
            >
              <span>Official Daily</span>
              <span className="font-mono text-[10px]">
                {officialDone ? "DONE" : "1/DAY"}
              </span>
            </button>

            <button
              type="button"
              disabled={isPlaying}
              onClick={() => setMode("practice")}
              className={cn(
                "flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition",
                mode === "practice" || officialDone
                  ? "bg-indigo-electric text-white"
                  : "text-chalk-muted hover:bg-white/[0.04] hover:text-chalk"
              )}
            >
              <span>Free Practice</span>
              <span className="font-mono text-[10px]">OPEN</span>
            </button>
          </div>

          {/* Telemetry Readout */}
          <div className="divide-y divide-white/10 border-y border-white/10 text-xs">
            <div className="flex items-center justify-between py-3">
              <span className="text-chalk-muted">Personal Best</span>
              <span className="font-mono font-bold text-chalk">
                {personalBest
                  ? formatRawScore("number-memory", personalBest.rawValue)
                  : "—"}
              </span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-chalk-muted">Today&apos;s Official</span>
              <span className="font-mono font-bold text-mint">
                {officialDone && officialAttempt
                  ? formatRawScore("number-memory", officialAttempt.rawValue)
                  : "Not played"}
              </span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-chalk-muted">Progression</span>
              <span className="font-mono text-chalk-subtle">+1 digit / round</span>
            </div>
          </div>
        </aside>

        {/* Focus Terminal (order-1 on mobile so it's immediately above the fold!) */}
        <div className="order-1 lg:order-2 lg:col-span-8">
          <AnimatePresence mode="wait">
            {phase === "result" && result ? (
              <GameResultCard
                key="result"
                gameId="number-memory"
                result={result}
                extraDetail={digitComparisonDetail}
                onPlayAgainPractice={() => startGame("practice")}
                onPlayOfficialNow={
                  !hasPlayedOfficialToday("number-memory")
                    ? () => startGame("official")
                    : undefined
                }
              />
            ) : (
              <motion.div
                key={phase}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.14 }}
              >
                {phase === "intro" && (
                  <div className="flex min-h-[360px] flex-col justify-between rounded-3xl border border-white/15 bg-onyx-surface p-6 sm:min-h-[420px] sm:p-10">
                    <div className="flex items-center justify-between font-mono text-[11px] text-chalk-subtle">
                      <span>ROUND 01 · 1 DIGIT</span>
                      <span className="text-mint">1.0s FLASH</span>
                    </div>

                    <div className="my-8 flex flex-col items-center sm:my-10">
                      <div className="flex items-center gap-2">
                        {PREVIEW_SAMPLES[sampleIdx].split("").map((digit, i) => (
                          <motion.span
                            key={`${sampleIdx}-${i}`}
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.04 }}
                            className="flex h-14 w-11 items-center justify-center rounded-xl border border-white/15 bg-onyx font-mono text-2xl font-bold text-chalk sm:h-20 sm:w-14 sm:text-4xl"
                          >
                            {digit}
                          </motion.span>
                        ))}
                      </div>
                      <span className="mt-4 text-center font-mono text-[11px] text-chalk-subtle">
                        Numbers grow by one digit after every correct recall
                      </span>
                    </div>

                    <div className="flex flex-col items-stretch justify-between gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-center">
                      <span className="text-xs text-chalk-muted">
                        Type on your keyboard or tap the built-in pad.
                      </span>
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => startGame()}
                        className="inline-flex touch-manipulation items-center justify-center gap-2 rounded-xl bg-indigo-electric px-6 py-3.5 text-sm font-bold text-white transition hover:bg-indigo-glow"
                      >
                        <span>Begin Round 1</span>
                        <ArrowRight className="h-4 w-4" />
                      </motion.button>
                    </div>
                  </div>
                )}

                {phase === "memorize" && (
                  <div className="flex min-h-[360px] select-none flex-col items-center justify-between rounded-3xl border border-white/15 bg-onyx-surface p-6 text-center sm:min-h-[420px] sm:p-8">
                    <div className="font-mono text-xs uppercase tracking-[0.18em] text-mint">
                      Round {round} · {round}{" "}
                      {round === 1 ? "Digit" : "Digits"}
                    </div>

                    <motion.div
                      key={targetNumber}
                      initial={{ scale: 0.88, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: "spring", stiffness: 420, damping: 24 }}
                      className="pointer-events-none my-8 select-none break-all font-mono text-5xl font-bold tracking-[0.16em] text-white sm:text-7xl"
                    >
                      {targetNumber}
                    </motion.div>

                    <div className="w-full max-w-md">
                      <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-chalk-subtle">
                        Memorize sequence
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <motion.div
                          key={`bar-${round}-${targetNumber}`}
                          initial={{ width: "100%" }}
                          animate={{ width: "0%" }}
                          transition={{
                            duration: flashDurationMs / 1000,
                            ease: "linear",
                          }}
                          className="h-full rounded-full bg-mint"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {phase === "recall" && (
                  <div className="flex min-h-[380px] flex-col items-center justify-center rounded-3xl border border-white/15 bg-onyx-surface p-5 text-center sm:min-h-[420px] sm:p-8">
                    <div className="font-mono text-xs uppercase tracking-[0.18em] text-mint">
                      Round {round} · Recall {round}{" "}
                      {round === 1 ? "digit" : "digits"}
                    </div>

                    {/* Visual display box (NOT a native <input>, so mobile soft keyboard never pops up; desktop keyboard types directly via window keydown!) */}
                    <div
                      role="textbox"
                      aria-readonly="true"
                      aria-label="Entered digits"
                      className="mt-5 flex min-h-[68px] w-full max-w-md items-center justify-center rounded-2xl border border-white/20 bg-onyx px-4 py-3 font-mono text-3xl font-bold tracking-[0.22em] text-white sm:min-h-[76px] sm:text-4xl"
                    >
                      {userInput ? (
                        <span className="break-all">{userInput}</span>
                      ) : (
                        <span className="text-lg font-normal tracking-normal text-chalk-subtle sm:text-xl">
                          Type or tap digits...
                        </span>
                      )}
                      <span className="ml-1 inline-block h-7 w-[2px] animate-pulse bg-mint" />
                    </div>

                    {/* Ergonomic 3x4 Mobile-First Tactile Keypad (zero tap delay, zero soft-keyboard popup) */}
                    <div className="mt-5 grid w-full max-w-[290px] grid-cols-3 gap-2.5">
                      {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
                        <button
                          key={d}
                          type="button"
                          onPointerDown={(e) => {
                            e.preventDefault();
                            appendKeypadDigit(d);
                          }}
                          className="flex h-14 touch-manipulation select-none items-center justify-center rounded-xl border border-white/12 bg-onyx font-mono text-xl font-bold text-chalk transition hover:border-mint/50 hover:text-mint active:scale-95 active:bg-white/10"
                        >
                          {d}
                        </button>
                      ))}

                      <button
                        type="button"
                        aria-label="Backspace"
                        onPointerDown={(e) => {
                          e.preventDefault();
                          backspaceKeypad();
                        }}
                        className="flex h-14 touch-manipulation select-none items-center justify-center rounded-xl border border-white/12 bg-onyx text-chalk-muted transition hover:border-white/35 hover:text-chalk active:scale-95"
                      >
                        <Delete className="h-5 w-5" />
                      </button>

                      <button
                        type="button"
                        onPointerDown={(e) => {
                          e.preventDefault();
                          appendKeypadDigit("0");
                        }}
                        className="flex h-14 touch-manipulation select-none items-center justify-center rounded-xl border border-white/12 bg-onyx font-mono text-xl font-bold text-chalk transition hover:border-mint/50 hover:text-mint active:scale-95 active:bg-white/10"
                      >
                        0
                      </button>

                      <button
                        type="button"
                        disabled={userInput.length === 0}
                        onPointerDown={(e) => {
                          e.preventDefault();
                          handleSubmitGuess();
                        }}
                        className="flex h-14 touch-manipulation select-none items-center justify-center gap-1 rounded-xl bg-mint font-sans text-xs font-bold uppercase tracking-wider text-onyx transition hover:bg-mint-bright active:scale-95 disabled:opacity-35"
                      >
                        <span>Go</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <p className="mt-4 hidden font-mono text-[11px] text-chalk-subtle sm:block">
                      Tip: Type numbers directly on your keyboard &amp; press
                      Enter
                    </p>
                  </div>
                )}

                {phase === "round_clear" && (
                  <motion.div
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="flex min-h-[360px] flex-col items-center justify-center rounded-3xl bg-mint p-8 text-center text-onyx sm:min-h-[420px]"
                  >
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-onyx text-mint">
                      <Check className="h-7 w-7 stroke-[2.5]" />
                    </div>
                    <div className="mt-4 font-sans text-3xl font-bold tracking-tight">
                      {round} {round === 1 ? "digit" : "digits"} locked
                    </div>
                    <p className="mt-1.5 font-mono text-xs text-onyx/75">
                      Preparing {round + 1} digits...
                    </p>
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
