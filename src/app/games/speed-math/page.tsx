"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  Check,
  Delete,
  SkipForward,
} from "lucide-react";
import { GameResultCard } from "@/components/games/GameResultCard";
import { useSharpR } from "@/context/SharpRContext";
import { PlayMode } from "@/lib/types";
import { formatRawScore } from "@/lib/scoring";
import { RecordAttemptResult } from "@/lib/storage";
import { cn } from "@/lib/utils";

type DurationOpt = 30 | 60 | 90;

interface MathQuestion {
  expression: string;
  answer: string;
  id: number;
}

function generateQuestion(solvedCount: number, prevId: number): MathQuestion {
  const ops = solvedCount < 4 ? ["+", "-", "×"] : ["+", "-", "×", "÷"];
  const op = ops[Math.floor(Math.random() * ops.length)];

  if (op === "+") {
    const a = 6 + Math.floor(Math.random() * (24 + solvedCount * 2));
    const b = 4 + Math.floor(Math.random() * (22 + solvedCount * 2));
    return { expression: `${a} + ${b}`, answer: String(a + b), id: prevId + 1 };
  }

  if (op === "-") {
    const b = 4 + Math.floor(Math.random() * 26);
    const diff = 3 + Math.floor(Math.random() * 28);
    const a = b + diff;
    return { expression: `${a} − ${b}`, answer: String(diff), id: prevId + 1 };
  }

  if (op === "×") {
    const a = 2 + Math.floor(Math.random() * 11);
    const b = 3 + Math.floor(Math.random() * 11);
    return { expression: `${a} × ${b}`, answer: String(a * b), id: prevId + 1 };
  }

  // Clean integer division
  const divisor = 2 + Math.floor(Math.random() * 10);
  const quotient = 2 + Math.floor(Math.random() * 11);
  const dividend = divisor * quotient;
  return {
    expression: `${dividend} ÷ ${divisor}`,
    answer: String(quotient),
    id: prevId + 1,
  };
}

export default function SpeedMathPage() {
  const {
    isHydrated,
    hasPlayedOfficialToday,
    getTodaysOfficialAttempt,
    recordAttempt,
    state,
  } = useSharpR();

  const [mode, setMode] = useState<PlayMode>("official");
  const [duration, setDuration] = useState<DurationOpt>(30);
  const [phase, setPhase] = useState<"intro" | "playing" | "result">("intro");
  const [timeLeft, setTimeLeft] = useState<number>(30);
  const [question, setQuestion] = useState<MathQuestion>({
    expression: "14 + 27",
    answer: "41",
    id: 0,
  });
  const [entry, setEntry] = useState<string>("");
  const [solved, setSolved] = useState<number>(0);
  const [skipped, setSkipped] = useState<number>(0);
  const [justSolved, setJustSolved] = useState<boolean>(false);
  const [result, setResult] = useState<RecordAttemptResult | null>(null);

  const solvedRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);
  const finishedRef = useRef<boolean>(false);

  const officialDone = isHydrated && hasPlayedOfficialToday("speed-math");
  const officialAttempt = isHydrated
    ? getTodaysOfficialAttempt("speed-math")
    : undefined;
  const personalBest = isHydrated ? state.personalBests["speed-math"] : null;

  useEffect(() => {
    if (officialDone) setMode("practice");
  }, [officialDone]);

  const finishRun = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setPhase("result");

    // Normalize 60s/90s practice pace to 30s equivalent for Brain Score scale
    const scaledScore = Math.round((solvedRef.current * 30) / duration);
    const effectiveMode: PlayMode =
      mode === "official" &&
      duration === 30 &&
      !hasPlayedOfficialToday("speed-math")
        ? "official"
        : "practice";

    const summary = recordAttempt("speed-math", scaledScore, effectiveMode);
    setResult(summary);
    if (effectiveMode === "official") setMode("practice");
  }, [duration, mode, hasPlayedOfficialToday, recordAttempt]);

  const startRun = useCallback(
    (overrideDur?: DurationOpt, overrideMode?: PlayMode) => {
      const dur = overrideDur ?? duration;
      if (overrideDur) setDuration(overrideDur);
      if (overrideMode) setMode(overrideMode);
      finishedRef.current = false;
      solvedRef.current = 0;
      setSolved(0);
      setSkipped(0);
      setEntry("");
      setJustSolved(false);
      setResult(null);
      setTimeLeft(dur);
      setQuestion(generateQuestion(0, 0));
      startTimeRef.current = Date.now();
      setPhase("playing");
    },
    [duration]
  );

  useEffect(() => {
    if (phase !== "playing") return;
    const interval = setInterval(() => {
      const elapsed = (Date.now() - startTimeRef.current) / 1000;
      const rem = Math.max(0, Math.ceil(duration - elapsed));
      setTimeLeft(rem);
      if (elapsed >= duration) {
        clearInterval(interval);
        finishRun();
      }
    }, 100);
    return () => clearInterval(interval);
  }, [phase, duration, finishRun]);

  const appendDigit = useCallback(
    (digit: string) => {
      if (phase !== "playing") return;
      setEntry((prev) => {
        if (prev.length >= 4) return prev;
        const next = prev + digit;
        if (next === question.answer) {
          solvedRef.current += 1;
          setSolved(solvedRef.current);
          setJustSolved(true);
          setTimeout(() => {
            setJustSolved(false);
            setEntry("");
            setQuestion((q) => generateQuestion(solvedRef.current, q.id));
          }, 90);
        }
        return next;
      });
    },
    [phase, question.answer]
  );

  const backspace = useCallback(() => {
    setEntry((prev) => prev.slice(0, -1));
  }, []);

  const skipQuestion = useCallback(() => {
    if (phase !== "playing") return;
    setSkipped((s) => s + 1);
    setEntry("");
    setQuestion((q) => generateQuestion(solvedRef.current, q.id));
  }, [phase]);

  // Desktop keyboard typing without any native <input> (no mobile OS keyboard popup!)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      if (phase === "intro" && (e.key === "Enter" || e.code === "Space")) {
        e.preventDefault();
        startRun();
        return;
      }

      if (phase !== "playing") return;

      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        appendDigit(e.key);
      } else if (e.key === "Backspace") {
        e.preventDefault();
        backspace();
      } else if (e.key === " " || e.key === "Tab") {
        e.preventDefault();
        skipQuestion();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, startRun, appendDigit, backspace, skipQuestion]);

  const pace = solved > 0 ? (duration / solved).toFixed(1) : "—";

  return (
    <div className="mx-auto max-w-4xl px-4 pb-14 pt-5 sm:px-6 sm:pt-8">
      {/* Top Row */}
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
            <Calculator className="h-3.5 w-3.5" />
            <span>Arithmetic Speed</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 sm:justify-end">
          <div className="inline-flex rounded-xl border border-white/15 bg-onyx-surface p-1 text-xs">
            <button
              type="button"
              disabled={officialDone || phase === "playing"}
              onClick={() => {
                if (!officialDone) {
                  setDuration(30);
                  setMode("official");
                }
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
              disabled={phase === "playing"}
              onClick={() => setMode("practice")}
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

          <div className="inline-flex rounded-xl border border-white/15 bg-onyx-surface p-1 font-mono text-xs">
            {([30, 60, 90] as const).map((d) => (
              <button
                key={d}
                type="button"
                disabled={phase === "playing"}
                onClick={() => {
                  setDuration(d);
                  if (d !== 30) setMode("practice");
                }}
                className={cn(
                  "rounded-lg px-2.5 py-1.5 font-bold transition",
                  duration === d
                    ? "bg-white/15 text-mint"
                    : "text-chalk-muted hover:text-chalk"
                )}
              >
                {d}s
              </button>
            ))}
          </div>
        </div>
      </div>

      {phase === "result" && result ? (
        <GameResultCard
          gameId="speed-math"
          result={result}
          extraDetail={
            <div className="mx-auto grid max-w-lg grid-cols-3 gap-2.5 text-center">
              <div className="rounded-xl border border-white/10 bg-onyx p-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-chalk-subtle">
                  Total Solved
                </div>
                <div className="mt-1 font-mono text-lg font-bold text-chalk">
                  {solved}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-onyx p-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-chalk-subtle">
                  Avg Pace
                </div>
                <div className="mt-1 font-mono text-lg font-bold text-mint">
                  {pace}s / q
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-onyx p-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-chalk-subtle">
                  Skipped
                </div>
                <div className="mt-1 font-mono text-lg font-bold text-chalk">
                  {skipped}
                </div>
              </div>
            </div>
          }
          onPlayAgainPractice={() => startRun(duration, "practice")}
          onPlayOfficialNow={
            !hasPlayedOfficialToday("speed-math")
              ? () => startRun(30, "official")
              : undefined
          }
        />
      ) : phase === "intro" ? (
        <div className="grid items-center gap-6 rounded-3xl border border-white/15 bg-onyx-surface p-6 sm:p-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="font-mono text-xs text-chalk-muted">
              {duration}s ARITHMETIC SPRINT · AUTO-ADVANCE
            </div>
            <h1 className="mt-2 font-sans text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Speed Math
            </h1>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-chalk-muted">
              Addition, subtraction, multiplication, and clean division. The
              moment your answer matches, it locks in and advances
              automatically—no Enter key needed.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => startRun()}
                className="inline-flex w-full touch-manipulation items-center justify-center gap-2 rounded-xl bg-indigo-electric px-6 py-3.5 text-sm font-bold text-white transition hover:bg-indigo-glow sm:w-auto"
              >
                <span>Start {duration}s Sprint</span>
                <ArrowRight className="h-4 w-4" />
              </motion.button>

              <div className="flex items-center gap-3 font-mono text-xs text-chalk-muted">
                {personalBest && (
                  <span>
                    PB {formatRawScore("speed-math", personalBest.rawValue)}
                  </span>
                )}
                {officialDone && officialAttempt && (
                  <span className="text-mint">
                    Today{" "}
                    {formatRawScore("speed-math", officialAttempt.rawValue)}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-onyx p-6 text-center lg:col-span-5">
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-chalk-subtle">
              Sample Prompt
            </div>
            <div className="mt-3 font-mono text-4xl font-bold text-white">
              14 + 27
            </div>
            <div className="mt-3 inline-flex items-center gap-2 rounded-lg bg-mint/15 px-3 py-1 font-mono text-sm font-bold text-mint">
              <span>= 41</span>
              <Check className="h-3.5 w-3.5" />
            </div>
          </div>
        </div>
      ) : (
        <div className="grid items-center gap-6 rounded-3xl border border-white/15 bg-onyx-surface p-5 sm:p-8 lg:grid-cols-12">
          {/* Left Equation Stage */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div className="flex items-center justify-between font-mono">
              <div>
                <div className="text-[10px] uppercase tracking-widest text-chalk-subtle">
                  Time
                </div>
                <div className="text-2xl font-bold tabular-nums text-mint sm:text-3xl">
                  {timeLeft}s
                </div>
              </div>
              <div className="text-right">
                <div className="text-[10px] uppercase tracking-widest text-chalk-subtle">
                  Solved
                </div>
                <div className="text-2xl font-bold tabular-nums text-white sm:text-3xl">
                  {solved}
                </div>
              </div>
            </div>

            <div className="my-6 rounded-2xl border border-white/10 bg-onyx px-6 py-8 text-center">
              <div className="select-none font-mono text-5xl font-bold tracking-tight text-white sm:text-6xl">
                {question.expression}
              </div>

              <div
                role="textbox"
                aria-readonly="true"
                aria-label="Current answer"
                className={cn(
                  "mx-auto mt-6 flex h-16 max-w-[200px] items-center justify-center rounded-xl border font-mono text-3xl font-bold tracking-widest transition-colors",
                  justSolved
                    ? "border-mint bg-mint/20 text-mint"
                    : "border-white/15 bg-onyx-surface text-white"
                )}
              >
                {entry || <span className="text-chalk-subtle">?</span>}
              </div>
            </div>

            <p className="hidden font-mono text-[11px] text-chalk-subtle lg:block">
              Type digits directly on keyboard · Space to skip
            </p>
          </div>

          {/* Right Ergonomic 3x4 Thumb Keypad (no native mobile keyboard popup) */}
          <div className="mx-auto grid w-full max-w-[290px] grid-cols-3 gap-2.5 lg:col-span-5">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
              <button
                key={d}
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  appendDigit(d);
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
                backspace();
              }}
              className="flex h-14 touch-manipulation select-none items-center justify-center rounded-xl border border-white/12 bg-onyx text-chalk-muted transition hover:border-white/35 hover:text-chalk active:scale-95"
            >
              <Delete className="h-5 w-5" />
            </button>

            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                appendDigit("0");
              }}
              className="flex h-14 touch-manipulation select-none items-center justify-center rounded-xl border border-white/12 bg-onyx font-mono text-xl font-bold text-chalk transition hover:border-mint/50 hover:text-mint active:scale-95 active:bg-white/10"
            >
              0
            </button>

            <button
              type="button"
              aria-label="Skip question"
              onPointerDown={(e) => {
                e.preventDefault();
                skipQuestion();
              }}
              className="flex h-14 touch-manipulation select-none items-center justify-center gap-1 rounded-xl border border-white/12 bg-onyx text-xs font-semibold text-chalk-muted transition hover:border-white/35 hover:text-chalk active:scale-95"
            >
              <SkipForward className="h-4 w-4" />
              <span>Skip</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
