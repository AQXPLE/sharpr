"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  Delete,
  Hash,
  Play,
  Send,
  Trophy,
} from "lucide-react";
import { GameModeHeader } from "@/components/games/GameModeHeader";
import { GameResultCard } from "@/components/games/GameResultCard";
import { useSharpR } from "@/context/SharpRContext";
import { PlayMode } from "@/lib/monetization";
import { RecordAttemptResult } from "@/lib/storage";
import { cn } from "@/lib/utils";

type Phase = "intro" | "memorize" | "recall" | "round_clear" | "result";

function generateRandomDigits(length: number): string {
  // First digit 1-9 so there's never confusion over leading zeroes
  const first = Math.floor(Math.random() * 9) + 1;
  let out = String(first);
  for (let i = 1; i < length; i++) {
    out += String(Math.floor(Math.random() * 10));
  }
  return out;
}

export default function NumberMemoryPage() {
  const { isHydrated, hasPlayedOfficialToday, recordAttempt } = useSharpR();

  const [mode, setMode] = useState<PlayMode>("official");
  const [phase, setPhase] = useState<Phase>("intro");
  const [round, setRound] = useState<number>(1);
  const [targetNumber, setTargetNumber] = useState<string>("");
  const [userInput, setUserInput] = useState<string>("");
  const [flashDurationMs, setFlashDurationMs] = useState<number>(1000);
  const [result, setResult] = useState<RecordAttemptResult | null>(null);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isHydrated && hasPlayedOfficialToday("number-memory")) {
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

  const launchRound = useCallback(
    (nextRound: number) => {
      clearTimers();
      const digits = generateRandomDigits(nextRound);
      // 1.0s flash on rounds 1-3, slight perceptual scaling for long strings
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

  useEffect(() => {
    if (phase === "recall") {
      const id = setTimeout(() => inputRef.current?.focus(), 40);
      return () => clearTimeout(id);
    }
  }, [phase]);

  const startGame = (overrideMode?: PlayMode) => {
    if (overrideMode) setMode(overrideMode);
    setResult(null);
    launchRound(1);
  };

  const handleSubmitGuess = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (phase !== "recall") return;

    const cleaned = userInput.trim();
    if (!cleaned) return;

    if (cleaned === targetNumber) {
      setPhase("round_clear");
      timerRef.current = setTimeout(() => {
        launchRound(round + 1);
      }, 680);
    } else {
      // Score is highest digit count successfully recalled (round - 1)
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
      if (effectiveMode === "official") {
        setMode("practice");
      }
    }
  };

  const appendKeypadDigit = (d: string) => {
    setUserInput((prev) => (prev.length < 24 ? prev + d : prev));
    inputRef.current?.focus();
  };

  const backspaceKeypad = () => {
    setUserInput((prev) => prev.slice(0, -1));
    inputRef.current?.focus();
  };

  const digitComparisonDetail = (
    <div className="mx-auto max-w-lg rounded-2xl border border-purple-100 bg-purple-50/50 p-4 text-center">
      <div className="text-[11px] font-extrabold uppercase tracking-wider text-ink-subtle">
        Round {round} Sequence Check ({round}{" "}
        {round === 1 ? "digit" : "digits"})
      </div>
      <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
        <div className="rounded-xl bg-white p-2.5 shadow-sm">
          <div className="text-[10px] font-bold uppercase text-ink-subtle">
            Target Number
          </div>
          <div className="mt-1 flex flex-wrap justify-center gap-1 font-display text-lg font-bold tracking-wider text-ink">
            {targetNumber.split("").map((ch, i) => (
              <span
                key={i}
                className="rounded bg-emerald-50 px-1.5 py-0.5 text-emerald-700"
              >
                {ch}
              </span>
            ))}
          </div>
        </div>
        <div className="rounded-xl bg-white p-2.5 shadow-sm">
          <div className="text-[10px] font-bold uppercase text-ink-subtle">
            Your Answer
          </div>
          <div className="mt-1 flex flex-wrap justify-center gap-1 font-display text-lg font-bold tracking-wider">
            {userInput.split("").map((ch, i) => {
              const matches = targetNumber[i] === ch;
              return (
                <span
                  key={i}
                  className={cn(
                    "rounded px-1.5 py-0.5",
                    matches
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-rose-100 text-rose-700 line-through"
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
    <div className="mx-auto max-w-4xl px-4 pb-12 pt-6 sm:px-6 sm:pt-8">
      <GameModeHeader
        gameId="number-memory"
        activeMode={mode}
        onSelectMode={(next) => {
          setMode(next);
          if (phase === "result") setPhase("intro");
        }}
        isPlaying={
          phase === "memorize" || phase === "recall" || phase === "round_clear"
        }
      />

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
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.18 }}
          >
            {phase === "intro" && (
              <div className="flex min-h-[430px] flex-col items-center justify-center rounded-3xl bg-gradient-to-br from-violet-600 via-purple-600 to-fuchsia-500 p-8 text-center text-white shadow-glow">
                <motion.div
                  animate={{ rotate: [0, -6, 6, 0], scale: [1, 1.07, 1] }}
                  transition={{ duration: 3, repeat: Infinity }}
                  className="flex h-20 w-20 items-center justify-center rounded-3xl bg-white/20 shadow-lg backdrop-blur-md"
                >
                  <Hash className="h-10 w-10 text-white" />
                </motion.div>

                <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider backdrop-blur-sm">
                  {mode === "official" &&
                  !hasPlayedOfficialToday("number-memory") ? (
                    <>
                      <Trophy className="h-3.5 w-3.5 text-amber-300" />
                      Official Daily Attempt Ready
                    </>
                  ) : (
                    <span>Unlimited Free Practice Mode</span>
                  )}
                </div>

                <h2 className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-5xl">
                  1-Second Number Flash
                </h2>
                <p className="mt-3 max-w-md text-base font-medium text-white/90">
                  A number flashes for 1 second, then vanishes. Type it back
                  from memory — every round adds{" "}
                  <strong className="underline decoration-amber-300 decoration-2">
                    one more digit
                  </strong>
                  !
                </p>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => startGame()}
                  className="mt-7 inline-flex items-center gap-2.5 rounded-2xl bg-white px-8 py-4 font-display text-base font-bold text-ink shadow-xl"
                >
                  <Play className="h-4 w-4 fill-electric-purple text-electric-purple" />
                  Start Round 1
                </motion.button>
              </div>
            )}

            {phase === "memorize" && (
              <div className="flex min-h-[430px] select-none flex-col items-center justify-between rounded-3xl border border-white/90 bg-white/90 p-8 text-center shadow-card-hover backdrop-blur-xl">
                <div className="inline-flex items-center gap-2 rounded-full bg-purple-100 px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-electric-purple">
                  Round {round} · {round} {round === 1 ? "Digit" : "Digits"}
                </div>

                <motion.div
                  key={targetNumber}
                  initial={{ scale: 0.75, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 420, damping: 24 }}
                  className="pointer-events-none my-8 select-none break-all bg-gradient-to-r from-violet-600 via-fuchsia-500 to-orange-500 bg-clip-text font-display text-6xl font-bold tracking-widest text-transparent sm:text-7xl"
                >
                  {targetNumber}
                </motion.div>

                {/* Smooth 1s depleting timer bar */}
                <div className="w-full max-w-md">
                  <div className="mb-1.5 text-xs font-bold uppercase tracking-wider text-ink-subtle">
                    Memorize fast...
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-purple-100">
                    <motion.div
                      key={`bar-${round}-${targetNumber}`}
                      initial={{ width: "100%" }}
                      animate={{ width: "0%" }}
                      transition={{
                        duration: flashDurationMs / 1000,
                        ease: "linear",
                      }}
                      className="h-full rounded-full bg-gradient-to-r from-electric-purple via-electric-pink to-electric-orange"
                    />
                  </div>
                </div>
              </div>
            )}

            {phase === "recall" && (
              <form
                onSubmit={handleSubmitGuess}
                className="flex min-h-[430px] flex-col items-center justify-center rounded-3xl border border-white/90 bg-white/95 p-6 text-center shadow-card-hover backdrop-blur-xl sm:p-8"
              >
                <div className="inline-flex items-center gap-2 rounded-full bg-purple-100 px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-electric-purple">
                  Round {round} · What was the {round}-digit number?
                </div>

                <input
                  ref={inputRef}
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  value={userInput}
                  onChange={(e) =>
                    setUserInput(e.target.value.replace(/[^0-9]/g, ""))
                  }
                  placeholder="Type digits..."
                  className="mt-6 w-full max-w-md rounded-2xl border-2 border-purple-200 bg-purple-50/40 px-5 py-4 text-center font-display text-3xl font-bold tracking-widest text-ink shadow-inner outline-none transition focus:border-electric-purple focus:bg-white sm:text-4xl"
                />

                {/* Quick touch/click numeric pad */}
                <div className="mt-5 grid w-full max-w-xs grid-cols-5 gap-2">
                  {["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"].map(
                    (d) => (
                      <motion.button
                        key={d}
                        type="button"
                        whileTap={{ scale: 0.9 }}
                        onClick={() => appendKeypadDigit(d)}
                        className="rounded-xl border border-purple-100 bg-white py-2.5 font-display text-lg font-bold text-ink shadow-sm transition hover:border-purple-300 hover:bg-purple-50"
                      >
                        {d}
                      </motion.button>
                    )
                  )}
                </div>

                <div className="mt-5 flex w-full max-w-xs items-center gap-2.5">
                  <button
                    type="button"
                    onClick={backspaceKeypad}
                    aria-label="Backspace"
                    className="flex items-center justify-center rounded-2xl border border-purple-200 bg-white px-4 py-3.5 text-ink-muted transition hover:bg-purple-50 hover:text-ink"
                  >
                    <Delete className="h-5 w-5" />
                  </button>

                  <motion.button
                    type="submit"
                    disabled={userInput.length === 0}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-electric-purple via-electric-pink to-electric-orange px-6 py-3.5 font-display text-base font-bold text-white shadow-glow disabled:opacity-45"
                  >
                    <span>Submit</span>
                    <Send className="h-4 w-4" />
                  </motion.button>
                </div>
              </form>
            )}

            {phase === "round_clear" && (
              <motion.div
                initial={{ scale: 0.92, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex min-h-[430px] flex-col items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-400 via-green-500 to-teal-500 p-8 text-center text-white shadow-xl"
              >
                <CheckCircle2 className="h-16 w-16 text-white" />
                <div className="mt-3 font-display text-4xl font-bold">
                  {round} {round === 1 ? "Digit" : "Digits"} Locked!
                </div>
                <p className="mt-2 font-display text-lg font-semibold text-white/90">
                  Get ready for {round + 1} digits...
                </p>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
