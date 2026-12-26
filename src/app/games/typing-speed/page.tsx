"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Keyboard, RotateCcw } from "lucide-react";
import { GameResultCard } from "@/components/games/GameResultCard";
import { GameSeoSection } from "@/components/games/GameSeoSection";
import { DoodleScribbleLoop } from "@/components/editorial/Doodles";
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

function buildRandomWords(count: number, includeAdvanced = false): string[] {
  const out: string[] = [];
  let prev = "";
  const punctuation = [".", ",", "?"];
  for (let i = 0; i < count; i++) {
    let pick = WORD_BANK[Math.floor(Math.random() * WORD_BANK.length)];
    while (pick === prev) {
      pick = WORD_BANK[Math.floor(Math.random() * WORD_BANK.length)];
    }
    prev = pick;

    if (includeAdvanced) {
      const roll = Math.random();
      if (roll < 0.12) {
        pick = pick.charAt(0).toUpperCase() + pick.slice(1);
      } else if (roll < 0.22) {
        pick =
          pick + punctuation[Math.floor(Math.random() * punctuation.length)];
      }
    }

    out.push(pick);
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
  const wpm =
    totalChars > 0 ? Math.max(0, Math.round(correctChars / 5 / minutes)) : 0;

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
  const [status, setStatus] = useState<"ready" | "running" | "finished">(
    "ready"
  );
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

  const completedRef = useRef<CompletedWord[]>([]);
  const currentInputRef = useRef<string>("");
  const wordIndexRef = useRef<number>(0);
  const wordsRef = useRef<string[]>(INITIAL_WORDS);

  const officialDone = isHydrated && hasPlayedOfficialToday("typing-speed");
  const officialAttempt = isHydrated
    ? getTodaysOfficialAttempt("typing-speed")
    : undefined;
  const personalBest = isHydrated ? state.personalBests["typing-speed"] : null;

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

      const fresh = buildRandomWords(dur >= 60 ? 260 : 160, dur >= 60);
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

  const applyInputUpdate = useCallback(
    (rawValue: string) => {
      if (finishedRef.current) return;

      if (status === "ready" && rawValue.length > 0) {
        startTimeRef.current = Date.now();
        setStatus("running");
      }

      if (rawValue.endsWith(" ")) {
        const trimmed = rawValue.trim();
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

        if (nextIdx >= wordsRef.current.length - 30) {
          const more = [
            ...wordsRef.current,
            ...buildRandomWords(80, duration >= 60),
          ];
          wordsRef.current = more;
          setWords(more);
        }
        return;
      }

      const cleaned = rawValue.replace(/\s+/g, "").slice(0, 24);
      currentInputRef.current = cleaned;
      setCurrentInput(cleaned);
    },
    [status, duration]
  );

  const stepBackToPreviousWord = useCallback(() => {
    if (finishedRef.current) return;
    if (currentInputRef.current.length > 0) return;
    if (wordIndexRef.current <= 0) return;

    const prevIndex = wordIndexRef.current - 1;
    const prevCompleted = completedRef.current[prevIndex];
    if (!prevCompleted) return;
    if (prevCompleted.typed === prevCompleted.expected) return;

    const nextCompleted = completedRef.current.slice(0, prevIndex);
    completedRef.current = nextCompleted;
    setCompleted(nextCompleted);

    wordIndexRef.current = prevIndex;
    setWordIndex(prevIndex);

    currentInputRef.current = prevCompleted.typed;
    setCurrentInput(prevCompleted.typed);
  }, []);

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
      <div className="mb-6 flex flex-col gap-3 border-b border-mellow/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center justify-between sm:justify-start sm:gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-mid transition hover:text-signal"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>All Drills</span>
          </Link>

          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-signal">
            <Keyboard className="h-3.5 w-3.5" />
            <span>Motor Fluency</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
          <div className="inline-flex rounded-full border border-mellow/12 bg-space-elevated p-1 text-xs shadow-sm">
            <button
              type="button"
              disabled={officialDone || status === "running"}
              onClick={() => {
                if (!officialDone) resetRun(30, "official");
              }}
              className={cn(
                "rounded-full px-3 py-1.5 font-semibold transition",
                officialDone
                  ? "cursor-not-allowed text-signal/70"
                  : mode === "official"
                    ? "bg-mellow text-space"
                    : "text-mid hover:text-mellow"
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
                "rounded-full px-3 py-1.5 font-semibold transition",
                mode === "practice" || officialDone
                  ? "bg-signal text-mellow"
                  : "text-mid hover:text-mellow"
              )}
            >
              Practice
            </button>
          </div>

          <div className="flex items-center gap-3 font-mono text-xs text-mid">
            {personalBest && (
              <span>
                PB{" "}
                <strong className="text-mellow">
                  {formatRawScore("typing-speed", personalBest.rawValue)}
                </strong>
              </span>
            )}
            {officialDone && officialAttempt && (
              <span className="font-semibold text-signal">
                Today {formatRawScore("typing-speed", officialAttempt.rawValue)}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Headline + Multi-Duration Selector */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="font-archivo text-3xl tracking-tight text-mellow sm:text-4xl">
              Typing Speed Test
            </h1>
            <DoodleScribbleLoop
              color="#FF3B30"
              className="hidden h-7 w-12 sm:block"
            />
          </div>
          <p className="mt-1 text-xs text-mid sm:text-sm">
            {mode === "official" && !officialDone
              ? "Type the words below and press Space after each word. 30s is today's official benchmark."
              : "Pick 15s, 30s, 60s, or 120s and start typing. 60s/120s include punctuation & capitals."}
          </p>
        </div>

        {/* 15s / 30s / 60s / 120s Duration Options */}
        <div className="inline-flex self-start rounded-full border border-mellow/12 bg-space-elevated p-1 font-mono text-xs shadow-sm sm:self-auto">
          {DURATIONS.map((d) => {
            const active = duration === d;
            return (
              <button
                key={d}
                type="button"
                disabled={status === "running"}
                onClick={() => selectDuration(d)}
                className={cn(
                  "rounded-full px-3 py-1.5 font-bold transition",
                  active
                    ? "bg-mellow text-space"
                    : "text-mid hover:text-mellow disabled:opacity-50"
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
              <div className="rounded-xl border border-mellow/10 bg-space p-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-mid">
                  Duration
                </div>
                <div className="mt-1 font-mono text-lg font-bold text-mellow">
                  {finalStats.durationSec}s
                </div>
              </div>
              <div className="rounded-xl border border-mellow/10 bg-space p-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-mid">
                  Accuracy
                </div>
                <div className="mt-1 font-mono text-lg font-bold text-signal">
                  {finalStats.accuracy}%
                </div>
              </div>
              <div className="rounded-xl border border-mellow/10 bg-space p-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-mid">
                  Errors
                </div>
                <div className="mt-1 font-mono text-lg font-bold text-mellow">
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
            "relative cursor-text rounded-[28px] border bg-space-elevated p-5 shadow-card transition-colors sm:p-8",
            isFocused ? "border-signal/55" : "border-mellow/12"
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
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4 font-mono">
            <div className="flex items-center gap-6">
              <div>
                <div className="text-[10px] uppercase tracking-widest text-mid">
                  Time
                </div>
                <div className="font-archivo text-2xl tabular-nums text-signal sm:text-3xl">
                  {timeLeft}s
                </div>
              </div>

              <div>
                <div className="text-[10px] uppercase tracking-widest text-mid">
                  WPM
                </div>
                <div className="font-archivo text-2xl tabular-nums text-mellow sm:text-3xl">
                  {liveMetrics.wpm}
                </div>
              </div>

              <div>
                <div className="text-[10px] uppercase tracking-widest text-mid">
                  Accuracy
                </div>
                <div className="font-archivo text-2xl tabular-nums text-mellow sm:text-3xl">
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
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-mellow/15 bg-space px-4 py-1.5 text-xs font-semibold text-mellow transition hover:border-signal hover:text-signal"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Restart</span>
            </button>
          </div>

          {/* Space Black High-Contrast Typing Stream */}
          <div className="flex min-h-[165px] select-none flex-wrap content-start gap-x-3 gap-y-2.5 rounded-2xl border border-mellow/10 bg-space p-5 font-mono text-lg leading-relaxed sm:min-h-[185px] sm:gap-x-3.5 sm:p-7 sm:text-2xl">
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
                    pastHasError &&
                      "underline decoration-signal/80 underline-offset-4"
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
                          isCaret && "border-l-2 border-signal text-mid",
                          hasTyped && isMatch && "text-mellow",
                          hasTyped && !isMatch && "text-signal",
                          !hasTyped && !isCaret && "text-mid/65"
                        )}
                      >
                        {char}
                      </span>
                    );
                  })}

                  {extraChars.split("").map((ch, eIdx) => (
                    <span key={`extra-${eIdx}`} className="text-signal/85">
                      {ch}
                    </span>
                  ))}

                  {isCurrent && typedForWord.length >= word.length && (
                    <span className="inline-block w-[2px] animate-pulse bg-signal" />
                  )}
                </span>
              );
            })}
          </div>

          <div className="mt-5 flex items-center justify-between pt-2 text-xs text-mid">
            <span>
              {status === "ready"
                ? "Start typing anywhere (or tap here on mobile). Press Space after each word."
                : "Press Space to advance to the next word."}
            </span>
            <span className="font-mono text-[11px] uppercase">
              {duration}s{" "}
              {mode === "official" && !officialDone ? "Official" : "Practice"}
            </span>
          </div>
        </div>
      )}

      <GameSeoSection gameId="typing-speed" />
    </div>
  );
}
