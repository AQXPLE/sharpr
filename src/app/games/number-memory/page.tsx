"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Delete } from "lucide-react";
import { GameModeHeader } from "@/components/games/GameModeHeader";
import { GameResultCard } from "@/components/games/GameResultCard";
import { useSharpR } from "@/context/SharpRContext";
import { PlayMode } from "@/lib/monetization";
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
    <div className="mx-auto max-w-lg rounded-2xl border border-white/10 bg-onyx p-4 text-center">
      <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-chalk-subtle">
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
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.16 }}
          >
            {phase === "intro" && (
              <div className="flex min-h-[420px] flex-col items-center justify-between rounded-3xl border border-indigo-electric/50 bg-indigo-electric p-8 text-center text-white shadow-indigo">
                <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-mint">
                  {mode === "official" &&
                  !hasPlayedOfficialToday("number-memory")
                    ? "OFFICIAL DAILY RUN // 1 OF 1"
                    : "UNLIMITED PRACTICE CHAMBER"}
                </span>

                <div>
                  <h2 className="font-display text-5xl uppercase tracking-wide text-white sm:text-6xl">
                    1-SECOND{" "}
                    <span className="font-serif lowercase italic tracking-normal text-mint">
                      digit flash.
                    </span>
                  </h2>
                  <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-white/85 sm:text-base">
                    A string flashes for one second, then disappears. Type it
                    back from raw working memory—every cleared round adds{" "}
                    <strong className="text-mint">one more digit</strong>.
                  </p>
                </div>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => startGame()}
                  className="inline-flex items-center gap-2.5 rounded-full bg-mint px-8 py-4 text-xs font-bold uppercase tracking-[0.18em] text-onyx shadow-mint"
                >
                  <span>Start Round 01</span>
                  <ArrowRight className="h-4 w-4" />
                </motion.button>
              </div>
            )}

            {phase === "memorize" && (
              <div className="flex min-h-[420px] select-none flex-col items-center justify-between rounded-3xl border border-white/15 bg-onyx-surface p-8 text-center shadow-panel">
                <div className="font-mono text-[11px] uppercase tracking-[0.24em] text-mint">
                  ROUND {String(round).padStart(2, "0")} // {round}{" "}
                  {round === 1 ? "DIGIT" : "DIGITS"}
                </div>

                <motion.div
                  key={targetNumber}
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 420, damping: 24 }}
                  className="pointer-events-none my-8 select-none break-all font-mono text-6xl font-bold tracking-[0.18em] text-white sm:text-7xl"
                >
                  {targetNumber}
                </motion.div>

                <div className="w-full max-w-md">
                  <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.24em] text-chalk-subtle">
                    LOCK INTO MEMORY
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
              <form
                onSubmit={handleSubmitGuess}
                className="flex min-h-[420px] flex-col items-center justify-center rounded-3xl border border-white/15 bg-onyx-surface p-6 text-center shadow-panel sm:p-8"
              >
                <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-mint">
                  ROUND {String(round).padStart(2, "0")} // RECALL {round}{" "}
                  {round === 1 ? "DIGIT" : "DIGITS"}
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
                  placeholder="Enter digits..."
                  className="mt-6 w-full max-w-md rounded-2xl border border-white/20 bg-onyx px-5 py-4 text-center font-mono text-3xl font-bold tracking-[0.22em] text-white outline-none transition placeholder:text-chalk-subtle focus:border-mint sm:text-4xl"
                />

                {/* Minimal dark tactile keypad */}
                <div className="mt-5 grid w-full max-w-xs grid-cols-5 gap-2">
                  {["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"].map(
                    (d) => (
                      <motion.button
                        key={d}
                        type="button"
                        whileTap={{ scale: 0.9 }}
                        onClick={() => appendKeypadDigit(d)}
                        className="rounded-xl border border-white/12 bg-onyx py-2.5 font-mono text-lg font-bold text-chalk transition hover:border-mint/50 hover:text-mint"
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
                    className="flex items-center justify-center rounded-full border border-white/15 bg-onyx px-4 py-3.5 text-chalk-muted transition hover:border-white/35 hover:text-chalk"
                  >
                    <Delete className="h-4 w-4" />
                  </button>

                  <motion.button
                    type="submit"
                    disabled={userInput.length === 0}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    className="flex flex-1 items-center justify-center gap-2 rounded-full bg-mint px-6 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-onyx shadow-mint disabled:opacity-40"
                  >
                    <span>Submit</span>
                    <ArrowRight className="h-4 w-4" />
                  </motion.button>
                </div>
              </form>
            )}

            {phase === "round_clear" && (
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex min-h-[420px] flex-col items-center justify-center rounded-3xl bg-mint p-8 text-center text-onyx shadow-mint"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-onyx text-mint">
                  <Check className="h-7 w-7 stroke-[2.5]" />
                </div>
                <div className="mt-4 font-display text-5xl uppercase tracking-wide">
                  {round} {round === 1 ? "DIGIT" : "DIGITS"} LOCKED
                </div>
                <p className="mt-2 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-onyx/75">
                  Preparing {round + 1} digits...
                </p>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
