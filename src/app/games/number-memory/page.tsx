"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Delete, Hash } from "lucide-react";
import { GameResultCard } from "@/components/games/GameResultCard";
import { GameSeoSection } from "@/components/games/GameSeoSection";
import { HandUnderline } from "@/components/editorial/Doodles";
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
      // Rounds 1-9 stay approachable (1.0s); at 10+ digits, flash tightens gradually toward 0.8s
      const duration =
        nextRound < 10
          ? 1000
          : Math.max(800, 1000 - Math.floor((nextRound - 8) / 2) * 50);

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
    <div className="mx-auto max-w-lg rounded-2xl border border-mellow/10 bg-space p-4 text-center">
      <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-mid">
        Round {round} Sequence Check ({round}{" "}
        {round === 1 ? "digit" : "digits"})
      </div>
      <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
        <div className="rounded-xl border border-mellow/10 bg-space-elevated p-3">
          <div className="font-mono text-[10px] uppercase tracking-wider text-mid">
            Target
          </div>
          <div className="mt-1.5 flex flex-wrap justify-center gap-1 font-mono text-lg font-bold tracking-wider">
            {targetNumber.split("").map((ch, i) => (
              <span
                key={i}
                className="rounded bg-mellow/12 px-1.5 py-0.5 text-mellow"
              >
                {ch}
              </span>
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-mellow/10 bg-space-elevated p-3">
          <div className="font-mono text-[10px] uppercase tracking-wider text-mid">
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
                      : "bg-signal/20 text-signal line-through"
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
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-mid hover:text-signal"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back</span>
        </Link>
        <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-signal">
          <Hash className="h-3.5 w-3.5" />
          <span>Number Memory</span>
        </div>
      </div>

      {/* 2-Column Split on Desktop; Terminal-First on Mobile */}
      <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Briefing Sidebar */}
        <aside className="order-2 space-y-5 lg:order-1 lg:col-span-4 lg:space-y-6">
          <Link
            href="/"
            className="hidden items-center gap-1.5 text-xs font-semibold text-mid transition hover:text-signal lg:inline-flex"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Index</span>
          </Link>

          <div>
            <div className="hidden items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-signal lg:inline-flex">
              <Hash className="h-3.5 w-3.5" />
              <span>Working Memory</span>
            </div>

            <h1 className="mt-1 font-archivo text-2xl leading-tight tracking-tight text-mellow lg:mt-3 lg:text-3xl">
              <span className="relative inline-block">
                Number Memory
                <HandUnderline
                  color="#FF3B30"
                  className="absolute -bottom-1.5 left-0 h-3 w-full"
                />
              </span>{" "}
              Test{" "}
              <span className="block font-sans text-sm font-normal text-mid lg:mt-2 lg:text-base">
                Hold the sequence for one second, then type it back.
              </span>
            </h1>
          </div>

          {/* Stacked Mode Selector */}
          <div className="grid grid-cols-2 gap-2 rounded-2xl border border-mellow/12 bg-space-elevated p-2.5 shadow-sm lg:block lg:space-y-2 lg:p-3">
            <button
              type="button"
              disabled={officialDone || isPlaying}
              onClick={() => !officialDone && setMode("official")}
              className={cn(
                "flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition",
                officialDone
                  ? "cursor-not-allowed bg-signal-soft text-signal"
                  : mode === "official"
                    ? "bg-mellow text-space"
                    : "text-mid hover:bg-space hover:text-mellow"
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
                  ? "bg-signal text-mellow"
                  : "text-mid hover:bg-space hover:text-mellow"
              )}
            >
              <span>Free Practice</span>
              <span className="font-mono text-[10px]">OPEN</span>
            </button>
          </div>

          {/* Telemetry Readout */}
          <div className="divide-y divide-mellow/10 border-y border-mellow/10 text-xs">
            <div className="flex items-center justify-between py-3">
              <span className="text-mid">Personal Best</span>
              <span className="font-mono font-bold text-mellow">
                {personalBest
                  ? formatRawScore("number-memory", personalBest.rawValue)
                  : "--"}
              </span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-mid">Today&apos;s Official</span>
              <span className="font-mono font-bold text-signal">
                {officialDone && officialAttempt
                  ? formatRawScore("number-memory", officialAttempt.rawValue)
                  : "Not played"}
              </span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-mid">Progression</span>
              <span className="font-mono text-mid">+1 digit / round</span>
            </div>
          </div>
        </aside>

        {/* Focus Terminal */}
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
                  <div className="flex min-h-[360px] flex-col justify-between rounded-[28px] border border-mellow/12 bg-space-elevated p-6 shadow-card sm:min-h-[420px] sm:p-10">
                    <div className="flex items-center justify-between font-mono text-[11px] text-mid">
                      <span>ROUND 01 · 1 DIGIT</span>
                      <span className="font-bold text-signal">1.0s FLASH</span>
                    </div>

                    <div className="my-8 flex flex-col items-center sm:my-10">
                      <div className="flex items-center gap-2">
                        {PREVIEW_SAMPLES[sampleIdx]
                          .split("")
                          .map((digit, i) => (
                            <motion.span
                              key={`${sampleIdx}-${i}`}
                              initial={{ opacity: 0, y: 5 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: i * 0.04 }}
                              className={cn(
                                "chunky-icon flex h-14 w-11 items-center justify-center rounded-2xl border font-mono text-2xl font-bold sm:h-20 sm:w-14 sm:text-4xl",
                                i === PREVIEW_SAMPLES[sampleIdx].length - 1
                                  ? "border-signal/60 text-signal"
                                  : "border-mellow/12 text-mellow"
                              )}
                            >
                              {digit}
                            </motion.span>
                          ))}
                      </div>
                      <span className="mt-4 text-center font-mono text-[11px] text-mid">
                        Numbers grow by one digit after every correct recall
                      </span>
                    </div>

                    <div className="flex flex-col items-stretch justify-between gap-3 border-t border-mellow/10 pt-5 sm:flex-row sm:items-center">
                      <span className="text-xs text-mid">
                        Type on your keyboard or tap the built-in pad.
                      </span>
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => startGame()}
                        className="inline-flex min-h-[46px] touch-manipulation items-center justify-center gap-2 rounded-full bg-signal px-7 py-3 text-sm font-semibold text-mellow transition hover:bg-signal-hover"
                      >
                        <span>Begin Round 1</span>
                        <ArrowRight className="h-4 w-4" />
                      </motion.button>
                    </div>
                  </div>
                )}

                {phase === "memorize" && (
                  <div className="flex min-h-[360px] select-none flex-col items-center justify-between rounded-[28px] border border-mellow/12 bg-space p-6 text-center shadow-card sm:min-h-[420px] sm:p-8">
                    <div className="font-mono text-xs uppercase tracking-[0.18em] text-signal">
                      Round {round} · {round}{" "}
                      {round === 1 ? "Digit" : "Digits"}
                    </div>

                    <motion.div
                      key={targetNumber}
                      initial={{ scale: 0.88, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 24,
                      }}
                      className="pointer-events-none my-8 select-none break-all font-mono text-5xl font-bold tracking-[0.16em] text-mellow sm:text-7xl"
                    >
                      {targetNumber}
                    </motion.div>

                    <div className="w-full max-w-md">
                      <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-mid">
                        Memorize sequence
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-mellow/12">
                        <motion.div
                          key={`bar-${round}-${targetNumber}`}
                          initial={{ width: "100%" }}
                          animate={{ width: "0%" }}
                          transition={{
                            duration: flashDurationMs / 1000,
                            ease: "linear",
                          }}
                          className="h-full rounded-full bg-signal"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {phase === "recall" && (
                  <div className="flex min-h-[380px] flex-col items-center justify-center rounded-[28px] border border-mellow/12 bg-space-elevated p-5 text-center shadow-card sm:min-h-[420px] sm:p-8">
                    <div className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-signal">
                      Round {round} · Recall {round}{" "}
                      {round === 1 ? "digit" : "digits"}
                    </div>

                    {/* Visual display box (NOT a native <input>, so mobile soft keyboard never pops up) */}
                    <div
                      role="textbox"
                      aria-readonly="true"
                      aria-label="Entered digits"
                      className="mt-5 flex min-h-[68px] w-full max-w-md items-center justify-center rounded-2xl border border-mellow/15 bg-space px-4 py-3 font-mono text-3xl font-bold tracking-[0.22em] text-mellow sm:min-h-[76px] sm:text-4xl"
                    >
                      {userInput ? (
                        <span className="break-all">{userInput}</span>
                      ) : (
                        <span className="text-lg font-normal tracking-normal text-mid/70 sm:text-xl">
                          Type or tap digits...
                        </span>
                      )}
                      <span className="ml-1 inline-block h-7 w-[2px] animate-pulse bg-signal" />
                    </div>

                    {/* Chunky Embossed Dark Keypad */}
                    <div className="mt-5 grid w-full max-w-[300px] grid-cols-3 gap-2.5">
                      {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
                        <motion.button
                          key={d}
                          type="button"
                          whileTap={{ y: 2, scale: 0.96 }}
                          onPointerDown={(e) => {
                            e.preventDefault();
                            appendKeypadDigit(d);
                          }}
                          className="chunky-icon flex h-14 touch-manipulation select-none items-center justify-center rounded-2xl border border-mellow/12 font-mono text-xl font-bold text-mellow transition hover:border-signal/60 hover:text-signal"
                        >
                          {d}
                        </motion.button>
                      ))}

                      <motion.button
                        type="button"
                        aria-label="Backspace"
                        whileTap={{ y: 2, scale: 0.96 }}
                        onPointerDown={(e) => {
                          e.preventDefault();
                          backspaceKeypad();
                        }}
                        className="flex h-14 touch-manipulation select-none items-center justify-center rounded-2xl border border-mellow/10 bg-space text-mid transition hover:border-mellow/30 hover:text-mellow"
                      >
                        <Delete className="h-5 w-5" />
                      </motion.button>

                      <motion.button
                        type="button"
                        whileTap={{ y: 2, scale: 0.96 }}
                        onPointerDown={(e) => {
                          e.preventDefault();
                          appendKeypadDigit("0");
                        }}
                        className="chunky-icon flex h-14 touch-manipulation select-none items-center justify-center rounded-2xl border border-mellow/12 font-mono text-xl font-bold text-mellow transition hover:border-signal/60 hover:text-signal"
                      >
                        0
                      </motion.button>

                      <motion.button
                        type="button"
                        disabled={userInput.length === 0}
                        whileTap={{ y: 2, scale: 0.96 }}
                        onPointerDown={(e) => {
                          e.preventDefault();
                          handleSubmitGuess();
                        }}
                        className="flex h-14 touch-manipulation select-none items-center justify-center gap-1 rounded-2xl bg-signal font-sans text-xs font-bold uppercase tracking-wider text-mellow transition hover:bg-signal-hover disabled:opacity-35"
                      >
                        <span>Go</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </motion.button>
                    </div>

                    <p className="mt-4 hidden font-mono text-[11px] text-mid sm:block">
                      Tip: Type numbers directly on your keyboard &amp; press
                      Enter
                    </p>
                  </div>
                )}

                {phase === "round_clear" && (
                  <motion.div
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="flex min-h-[360px] flex-col items-center justify-center rounded-[28px] bg-signal p-8 text-center text-mellow shadow-card sm:min-h-[420px]"
                  >
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-mellow text-signal">
                      <Check className="h-7 w-7 stroke-[2.5]" />
                    </div>
                    <div className="mt-4 font-archivo text-3xl tracking-tight">
                      {round} {round === 1 ? "digit" : "digits"} locked
                    </div>
                    <p className="mt-1.5 font-mono text-xs text-mellow/80">
                      Preparing {round + 1} digits...
                    </p>
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <GameSeoSection gameId="number-memory" />
    </div>
  );
}
