"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Keyboard, RotateCcw } from "lucide-react";
import { GameResultCard } from "@/components/games/GameResultCard";
import { useSharpR } from "@/context/SharpRContext";
import { PlayMode } from "@/lib/types";
import { formatRawScore } from "@/lib/scoring";
import { RecordAttemptResult } from "@/lib/storage";
import { cn } from "@/lib/utils";

type DurationOption = 15 | 30 | 60 | 120;
const DURATIONS: DurationOption[] = [15, 30, 60, 120];

const WORD_BANK = [
  "focus", "signal", "sharp", "habit", "speed", "clear", "tempo", "drift",
  "pulse", "frame", "logic", "light", "scale", "craft", "track", "spark",
  "rapid", "quiet", "index", "field", "depth", "trace", "shift", "delta",
  "order", "prime", "clean", "range", "fresh", "solid", "phase", "align",
  "motion", "sprint", "rhythm", "memory", "recall", "steady", "metric", "vector",
  "reflex", "bright", "smooth", "stream", "anchor", "target", "finish", "direct",
  "simple", "active", "energy", "growth", "future", "moment", "vision", "detail",
  "mirror", "planet", "bridge", "silver", "forest", "winter", "summer", "garden",
  "market", "letter", "shadow", "window", "coffee", "pocket", "camera", "street",
  "river", "ocean", "mountain", "fabric", "canvas", "studio", "design", "system",
  "method", "answer", "result", "before", "beyond", "within", "always", "never",
  "ground", "circle", "center", "margin", "border", "column", "layout", "screen",
  "button", "cursor", "switch", "toggle", "output", "buffer", "engine", "render",
  "branch", "commit", "deploy", "launch", "create", "refine", "polish", "better",
  "faster", "strong", "stable", "nimble", "driven", "honest", "native", "modern",
];

// Deterministic initial word list so SSR and client hydration always match 100%
const INITIAL_WORDS = WORD_BANK.slice(0, 140);

function buildRandomWords(count: number): string[] {
  const out: string[] = [];
  let prev = "";
  for (let i = 0; i < count; i++) {
    let pick = WORD_BANK[Math.floor(Math.random() * WORD_BANK.length)];
    while (pick === prev) {
      pick = WORD_BANK[Math.floor(Math.random() * WORD_BANK.length)];
    }
    out.push(pick);
    prev = pick;
  }
  return out;
}

interface CompletedWord {
  expected: string;
  typed: string;
}

function computeStats(
  completed: CompletedWord[],
  currentExpected: string,
  currentInput: string,
  elapsedSec: number
) {
  let correctChars = 0;
  let totalChars = 0;
  let errorChars = 0;

  for (const item of completed) {
    const maxLen = Math.max(item.expected.length, item.typed.length);
    for (let i = 0; i < maxLen; i++) {
      totalChars++;
      if (item.typed[i] === item.expected[i]) {
        correctChars++;
      } else {
        errorChars++;
      }
    }
    // Count the separating space as a correct keystroke if word wasn't completely empty
    if (item.typed.length > 0) {
      totalChars++;
      correctChars++;
    }
  }

  for (let i = 0; i < currentInput.length; i++) {
    totalChars++;
    if (currentInput[i] === currentExpected[i]) {
      correctChars++;
    } else {
      errorChars++;
    }
  }

  const accuracy =
    totalChars > 0 ? Math.round((correctChars / totalChars) * 100) : 100;
  const minutes = Math.max(0.02, elapsedSec / 60);
  const wpm = totalChars > 0 ? Math.max(0, Math.round(correctChars / 5 / minutes)) : 0;

  return { wpm, accuracy, correctChars, errorChars };
}

export default function TypingSpeedPage() {
  const {
    isHydrated,
    hasPlayedOfficialToday,
    getTodaysOfficialAttempt,
    recordAttempt,
    state,
  } = useSharpR();

  const [mode, setMode] = useState<PlayMode>("official");
  const [duration, setDuration] = useState<DurationOption>(30);
  const [words, setWords] = useState<string[]>(INITIAL_WORDS);
  const [wordIndex, setWordIndex] = useState<number>(0);
  const [currentInput, setCurrentInput] = useState<string>("");
  const [completed, setCompleted] = useState<CompletedWord[]>([]);
  const [status, setStatus] = useState<"ready" | "running" | "finished">("ready");
  const [timeLeft, setTimeLeft] = useState<number>(30);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [isFocused, setIsFocused] = useState<boolean>(true);
  const [result, setResult] = useState<RecordAttemptResult | null>(null);
  const [finalStats, setFinalStats] = useState<{
    wpm: number;
    accuracy: number;
    correctChars: number;
    errorChars: number;
    durationSec: DurationOption;
  } | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const startTimeRef = useRef<number>(0);
  const finishedRef = useRef<boolean>(false);

  // Refs for accurate timer finish snapshot
  const completedRef = useRef<CompletedWord[]>([]);
  const currentInputRef = useRef<string>("");
  const wordIndexRef = useRef<number>(0);
  const wordsRef = useRef<string[]>(INITIAL_WORDS);

  const officialDone = isHydrated && hasPlayedOfficialToday("typing-speed");
  const officialAttempt = isHydrated
    ? getTodaysOfficialAttempt("typing-speed")
    : undefined;
  const personalBest = isHydrated ? state.personalBests["typing-speed"] : null;

  // Randomize words cleanly on client mount (no SSR hydration mismatch)
  useEffect(() => {
    const fresh = buildRandomWords(160);
    wordsRef.current = fresh;
    setWords(fresh);
  }, []);

  useEffect(() => {
    if (officialDone) setMode("practice");
  }, [officialDone]);

  const resetRun = useCallback(
    (nextDuration?: DurationOption, nextMode?: PlayMode) => {
      const dur = nextDuration ?? duration;
      if (nextDuration) setDuration(nextDuration);
      if (nextMode) setMode(nextMode);

      const fresh = buildRandomWords(dur >= 60 ? 260 : 160);
      finishedRef.current = false;
      wordsRef.current = fresh;
      completedRef.current = [];
      currentInputRef.current = "";
      wordIndexRef.current = 0;

      setWords(fresh);
      setCompleted([]);
      setCurrentInput("");
      setWordIndex(0);
      setTimeLeft(dur);
      setElapsedSec(0);
      setStatus("ready");
      setResult(null);
      setFinalStats(null);
      setTimeout(() => inputRef.current?.focus(), 20);
    },
    [duration]
  );

  const finishTest = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setStatus("finished");

    const stats = computeStats(
      completedRef.current,
      wordsRef.current[wordIndexRef.current] ?? "",
      currentInputRef.current,
      duration
    );

    const effectiveMode: PlayMode =
      mode === "official" &&
      duration === 30 &&
      !hasPlayedOfficialToday("typing-speed")
        ? "official"
        : "practice";

    setFinalStats({
      ...stats,
      durationSec: duration,
    });

    const summary = recordAttempt("typing-speed", stats.wpm, effectiveMode);
    setResult(summary);
    if (effectiveMode === "official") setMode("practice");
  }, [duration, mode, hasPlayedOfficialToday, recordAttempt]);

  // Accurate countdown timer
  useEffect(() => {
    if (status !== "running") return;

    const interval = setInterval(() => {
      const elapsed = (Date.now() - startTimeRef.current) / 1000;
      setElapsedSec(elapsed);
      const remaining = Math.max(0, Math.ceil(duration - elapsed));
      setTimeLeft(remaining);
      if (elapsed >= duration) {
        clearInterval(interval);
        finishTest();
      }
    }, 100);

    return () => clearInterval(interval);
  }, [status, duration, finishTest]);

  // Process typed text changes from the single controlled input (works on BOTH desktop & mobile)
  const applyInputUpdate = useCallback(
    (rawValue: string) => {
      if (finishedRef.current) return;

      // Start clock on very first character
      if (status === "ready" && rawValue.length > 0) {
        startTimeRef.current = Date.now();
        setStatus("running");
      }

      // If the user pressed Space, commit the current word and advance cleanly
      if (rawValue.endsWith(" ")) {
        const trimmed = rawValue.trim();
        // Ignore leading space on an empty word
        if (trimmed.length === 0) {
          currentInputRef.current = "";
          setCurrentInput("");
          return;
        }

        const expected = wordsRef.current[wordIndexRef.current] ?? "";
        const nextCompleted = [
          ...completedRef.current,
          { expected, typed: trimmed },
        ];
        completedRef.current = nextCompleted;
        setCompleted(nextCompleted);

        const nextIdx = wordIndexRef.current + 1;
        wordIndexRef.current = nextIdx;
        setWordIndex(nextIdx);

        currentInputRef.current = "";
        setCurrentInput("");

        // Extend passage automatically if player is blazing fast
        if (nextIdx >= wordsRef.current.length - 30) {
          const more = [...wordsRef.current, ...buildRandomWords(80)];
          wordsRef.current = more;
          setWords(more);
        }
        return;
      }

      // Cap overly long mistypes on a single word so layout stays clean
      const cleaned = rawValue.replace(/\s+/g, "").slice(0, 24);
      currentInputRef.current = cleaned;
      setCurrentInput(cleaned);
    },
    [status]
  );

  // Step back into the previous word when pressing Backspace on an empty word
  const stepBackToPreviousWord = useCallback(() => {
    if (finishedRef.current) return;
    if (currentInputRef.current.length > 0) return;
    if (wordIndexRef.current <= 0) return;

    const prevIndex = wordIndexRef.current - 1;
    const prevCompleted = completedRef.current[prevIndex];
    if (!prevCompleted) return;
    // Lock correctly typed words — only allow stepping back to fix a mistake
    if (prevCompleted.typed === prevCompleted.expected) return;

    const nextCompleted = completedRef.current.slice(0, prevIndex);
    completedRef.current = nextCompleted;
    setCompleted(nextCompleted);

    wordIndexRef.current = prevIndex;
    setWordIndex(prevIndex);

    currentInputRef.current = prevCompleted.typed;
    setCurrentInput(prevCompleted.typed);
  }, []);

  // Seamless desktop keyboard capture: even if user hasn't clicked the box yet,
  // typing any letter immediately focuses AND records that very first keystroke!
  useEffect(() => {
    const onGlobalKeyDown = (e: KeyboardEvent) => {
      if (status === "finished") return;
      const activeTag = (document.activeElement as HTMLElement | null)?.tagName;
      if (activeTag === "INPUT" && document.activeElement === inputRef.current) {
        return;
      }
      if (activeTag === "INPUT" || activeTag === "TEXTAREA") return;

      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === "Backspace") {
        e.preventDefault();
        if (currentInputRef.current.length === 0) {
          stepBackToPreviousWord();
        } else {
          applyInputUpdate(currentInputRef.current.slice(0, -1));
        }
        requestAnimationFrame(() => inputRef.current?.focus());
      } else if (e.key === " ") {
        e.preventDefault();
        applyInputUpdate(currentInputRef.current + " ");
        requestAnimationFrame(() => inputRef.current?.focus());
      } else if (e.key.length === 1) {
        e.preventDefault();
        applyInputUpdate(currentInputRef.current + e.key);
        requestAnimationFrame(() => inputRef.current?.focus());
      }
    };

    window.addEventListener("keydown", onGlobalKeyDown);
    return () => window.removeEventListener("keydown", onGlobalKeyDown);
  }, [status, applyInputUpdate, stepBackToPreviousWord]);

  const liveMetrics = useMemo(() => {
    if (status === "ready") return { wpm: 0, accuracy: 100 };
    return computeStats(
      completed,
      words[wordIndex] ?? "",
      currentInput,
      Math.max(1, elapsedSec)
    );
  }, [completed, words, wordIndex, currentInput, elapsedSec, status]);

  // Smooth word-aligned sliding window (shifts cleanly in chunks of 12 words, NEVER mid-word!)
  const windowStartWord = Math.floor(wordIndex / 12) * 12;
  const visibleWords = words.slice(windowStartWord, windowStartWord + 36);

  const selectDuration = (d: DurationOption) => {
    const nextMode: PlayMode =
      d !== 30 ? "practice" : officialDone ? "practice" : mode;
    resetRun(d, nextMode);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 pb-14 pt-5 sm:px-6 sm:pt-8">
      {/* Top Bar */}
      <div className="mb-6 flex flex-col gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center justify-between sm:justify-start sm:gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-chalk-muted transition hover:text-mint"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>All Drills</span>
          </Link>

          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-mint">
            <Keyboard className="h-3.5 w-3.5" />
            <span>Motor Fluency</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
          <div className="inline-flex rounded-xl border border-white/15 bg-onyx-surface p-1 text-xs">
            <button
              type="button"
              disabled={officialDone || status === "running"}
              onClick={() => {
                if (!officialDone) resetRun(30, "official");
              }}
              className={cn(
                "rounded-lg px-3 py-1.5 font-semibold transition",
                officialDone
                  ? "cursor-not-allowed text-mint/70"
                  : mode === "official"
                    ? "bg-mint text-onyx"
                    : "text-chalk-muted hover:text-chalk"
              )}
            >
              {officialDone ? (
                <span className="inline-flex items-center gap-1">
                  <Check className="h-3.5 w-3.5" />
                  Daily Done
                </span>
              ) : (
                "Official 30s"
              )}
            </button>
            <button
              type="button"
              disabled={status === "running"}
              onClick={() => resetRun(duration, "practice")}
              className={cn(
                "rounded-lg px-3 py-1.5 font-semibold transition",
                mode === "practice" || officialDone
                  ? "bg-indigo-electric text-white"
                  : "text-chalk-muted hover:text-chalk"
              )}
            >
              Practice
            </button>
          </div>

          <div className="flex items-center gap-3 font-mono text-xs text-chalk-muted">
            {personalBest && (
              <span>
                PB{" "}
                <strong className="text-chalk">
                  {formatRawScore("typing-speed", personalBest.rawValue)}
                </strong>
              </span>
            )}
            {officialDone && officialAttempt && (
              <span className="text-mint">
                Today {formatRawScore("typing-speed", officialAttempt.rawValue)}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Headline + Multi-Duration Selector */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-sans text-3xl font-bold tracking-tight text-white">
            Typing Speed
          </h1>
          <p className="mt-1 text-xs text-chalk-muted sm:text-sm">
            {mode === "official" && !officialDone
              ? "Type the words below—press Space after each word. 30s is today's official benchmark."
              : "Pick 15s, 30s, 60s, or 120s and start typing—the clock begins on your first keystroke."}
          </p>
        </div>

        {/* 15s / 30s / 60s / 120s Duration Options */}
        <div className="inline-flex self-start rounded-xl border border-white/15 bg-onyx-surface p-1 font-mono text-xs sm:self-auto">
          {DURATIONS.map((d) => {
            const active = duration === d;
            return (
              <button
                key={d}
                type="button"
                disabled={status === "running"}
                onClick={() => selectDuration(d)}
                className={cn(
                  "rounded-lg px-3 py-1.5 font-bold transition",
                  active
                    ? "bg-mint text-onyx"
                    : "text-chalk-muted hover:text-chalk disabled:opacity-50"
                )}
              >
                {d}s
              </button>
            );
          })}
        </div>
      </div>

      {status === "finished" && result && finalStats ? (
        <GameResultCard
          gameId="typing-speed"
          result={result}
          extraDetail={
            <div className="mx-auto grid max-w-lg grid-cols-3 gap-2.5 text-center">
              <div className="rounded-xl border border-white/10 bg-onyx p-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-chalk-subtle">
                  Duration
                </div>
                <div className="mt-1 font-mono text-lg font-bold text-chalk">
                  {finalStats.durationSec}s
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-onyx p-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-chalk-subtle">
                  Accuracy
                </div>
                <div className="mt-1 font-mono text-lg font-bold text-mint">
                  {finalStats.accuracy}%
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-onyx p-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-chalk-subtle">
                  Errors
                </div>
                <div className="mt-1 font-mono text-lg font-bold text-chalk">
                  {finalStats.errorChars}
                </div>
              </div>
            </div>
          }
          onPlayAgainPractice={() => resetRun(duration, "practice")}
          onPlayOfficialNow={
            !hasPlayedOfficialToday("typing-speed")
              ? () => resetRun(30, "official")
              : undefined
          }
        />
      ) : (
        <div
          onClick={() => inputRef.current?.focus()}
          className={cn(
            "relative cursor-text rounded-3xl border bg-onyx-surface p-5 transition-colors sm:p-9",
            isFocused ? "border-mint/35" : "border-white/15"
          )}
        >
          {/* Single controlled input for desktop + mobile keyboard typing */}
          <input
            ref={inputRef}
            type="text"
            value={currentInput}
            onChange={(e) => applyInputUpdate(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Backspace" && currentInputRef.current.length === 0) {
                e.preventDefault();
                stepBackToPreviousWord();
              }
            }}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            aria-label="Type the words displayed"
            className="pointer-events-none absolute left-0 top-0 h-1 w-1 opacity-0"
          />

          {/* Live HUD */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4 font-mono">
            <div className="flex items-center gap-6">
              <div>
                <div className="text-[10px] uppercase tracking-widest text-chalk-subtle">
                  Time
                </div>
                <div className="text-2xl font-bold tabular-nums text-mint sm:text-3xl">
                  {timeLeft}s
                </div>
              </div>

              <div>
                <div className="text-[10px] uppercase tracking-widest text-chalk-subtle">
                  WPM
                </div>
                <div className="text-2xl font-bold tabular-nums text-white sm:text-3xl">
                  {liveMetrics.wpm}
                </div>
              </div>

              <div>
                <div className="text-[10px] uppercase tracking-widest text-chalk-subtle">
                  Accuracy
                </div>
                <div className="text-2xl font-bold tabular-nums text-chalk-muted sm:text-3xl">
                  {liveMetrics.accuracy}%
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                resetRun();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-3.5 py-2 text-xs font-semibold text-chalk-muted transition hover:border-mint hover:text-mint"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Restart</span>
            </button>
          </div>

          {/* Word-by-word Stream (zero off-by-one drift!) */}
          <div className="flex min-h-[155px] select-none flex-wrap content-start gap-x-3 gap-y-2.5 font-mono text-lg leading-relaxed sm:min-h-[175px] sm:gap-x-3.5 sm:text-2xl">
            {visibleWords.map((word, offset) => {
              const absIdx = windowStartWord + offset;
              const isPast = absIdx < wordIndex;
              const isCurrent = absIdx === wordIndex;
              const pastRecord = isPast ? completed[absIdx] : null;
              const typedForWord = isCurrent
                ? currentInput
                : (pastRecord?.typed ?? "");
              const extraChars =
                typedForWord.length > word.length
                  ? typedForWord.slice(word.length)
                  : "";
              const pastHasError =
                isPast && pastRecord && pastRecord.typed !== pastRecord.expected;

              return (
                <span
                  key={absIdx}
                  className={cn(
                    "inline-flex rounded px-0.5",
                    pastHasError && "underline decoration-signal-crimson/70 underline-offset-4"
                  )}
                >
                  {word.split("").map((char, cIdx) => {
                    const hasTyped = cIdx < typedForWord.length;
                    const isCaret = isCurrent && cIdx === typedForWord.length;
                    const isMatch = hasTyped && typedForWord[cIdx] === char;

                    return (
                      <span
                        key={cIdx}
                        className={cn(
                          isCaret && "border-l-2 border-mint text-chalk-subtle",
                          hasTyped && isMatch && "text-chalk",
                          hasTyped && !isMatch && "text-signal-crimson",
                          !hasTyped && !isCaret && "text-chalk-subtle"
                        )}
                      >
                        {char}
                      </span>
                    );
                  })}

                  {/* Extra overflow characters typed beyond word length */}
                  {extraChars.split("").map((ch, eIdx) => (
                    <span
                      key={`extra-${eIdx}`}
                      className="text-signal-crimson/85"
                    >
                      {ch}
                    </span>
                  ))}

                  {/* Caret at end of current word waiting for Space */}
                  {isCurrent && typedForWord.length >= word.length && (
                    <span className="inline-block w-[2px] animate-pulse bg-mint" />
                  )}
                </span>
              );
            })}
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-chalk-subtle">
            <span>
              {status === "ready"
                ? "Start typing anywhere (or tap here on mobile) — press Space after each word."
                : "Press Space to advance to the next word."}
            </span>
            <span className="font-mono text-[11px] uppercase">
              {duration}s{" "}
              {mode === "official" && !officialDone ? "Official" : "Practice"}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
