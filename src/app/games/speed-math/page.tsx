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
import { GameSeoSection } from "@/components/games/GameSeoSection";
import { DoodleAsterisk } from "@/components/editorial/Doodles";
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
  // Tier 3 (16+ solved): introduce two-step order-of-operations problems (~45% of prompts)
  if (solvedCount >= 16 && Math.random() < 0.45) {
    const a = 2 + Math.floor(Math.random() * 8);
    const b = 2 + Math.floor(Math.random() * 8);
    const c = 2 + Math.floor(Math.random() * 9);
    if (Math.random() < 0.65) {
      return {
        expression: `${c} + ${a} × ${b}`,
        answer: String(c + a * b),
        id: prevId + 1,
      };
    }
    const base = a * b + 3 + Math.floor(Math.random() * 14);
    return {
      expression: `${base} − ${a} × ${b}`,
      answer: String(base - a * b),
      id: prevId + 1,
    };
  }

  // Tier 1 (0–7 solved): addition & subtraction only for fast approachable entry
  // Tier 2 (8–15 solved): add multiplication
  const ops = solvedCount < 8 ? ["+", "-"] : ["+", "-", "×"];
  const op = ops[Math.floor(Math.random() * ops.length)];

  if (op === "+") {
    const a =
      5 + Math.floor(Math.random() * (20 + Math.min(solvedCount, 16) * 2));
    const b =
      3 + Math.floor(Math.random() * (18 + Math.min(solvedCount, 16) * 2));
    return {
      expression: `${a} + ${b}`,
      answer: String(a + b),
      id: prevId + 1,
    };
  }

  if (op === "-") {
    const b = 3 + Math.floor(Math.random() * 22);
    const diff = 3 + Math.floor(Math.random() * 26);
    const a = b + diff;
    return { expression: `${a} − ${b}`, answer: String(diff), id: prevId + 1 };
  }

  const a = 2 + Math.floor(Math.random() * 11);
  const b = 3 + Math.floor(Math.random() * 11);
  return { expression: `${a} × ${b}`, answer: String(a * b), id: prevId + 1 };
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
            <Calculator className="h-3.5 w-3.5" />
            <span>Arithmetic Speed</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 sm:justify-end">
          <div className="inline-flex rounded-full border border-mellow/12 bg-space-elevated p-1 text-xs shadow-sm">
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
              disabled={phase === "playing"}
              onClick={() => setMode("practice")}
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

          <div className="inline-flex rounded-full border border-mellow/12 bg-space-elevated p-1 font-mono text-xs shadow-sm">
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
                  "rounded-full px-2.5 py-1.5 font-bold transition",
                  duration === d
                    ? "bg-mellow text-space"
                    : "text-mid hover:text-mellow"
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
              <div className="rounded-xl border border-mellow/10 bg-space p-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-mid">
                  Total Solved
                </div>
                <div className="mt-1 font-mono text-lg font-bold text-mellow">
                  {solved}
                </div>
              </div>
              <div className="rounded-xl border border-mellow/10 bg-space p-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-mid">
                  Avg Pace
                </div>
                <div className="mt-1 font-mono text-lg font-bold text-signal">
                  {pace}s / q
                </div>
              </div>
              <div className="rounded-xl border border-mellow/10 bg-space p-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-mid">
                  Skipped
                </div>
                <div className="mt-1 font-mono text-lg font-bold text-mellow">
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
        <div className="grid items-center gap-6 rounded-[28px] border border-mellow/12 bg-space-elevated p-6 shadow-card sm:p-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="font-mono text-xs font-semibold text-signal">
              {duration}s ARITHMETIC SPRINT · AUTO-ADVANCE
            </div>
            <div className="mt-2 flex items-center gap-2.5">
              <h1 className="font-archivo text-3xl tracking-tight text-mellow sm:text-4xl">
                Speed Math Test
              </h1>
              <DoodleAsterisk color="#FF3B30" className="h-6 w-6 shrink-0" />
            </div>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-mid">
              Addition, subtraction, multiplication, and two-step equations. The
              moment your answer matches, it locks in and advances
              automatically, with no Enter key needed.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => startRun()}
                className="inline-flex min-h-[48px] w-full touch-manipulation items-center justify-center gap-2 rounded-full bg-signal px-7 py-3 text-sm font-semibold text-mellow transition hover:bg-signal-hover sm:w-auto"
              >
                <span>Start {duration}s Sprint</span>
                <ArrowRight className="h-4 w-4" />
              </motion.button>

              <div className="flex items-center gap-3 font-mono text-xs text-mid">
                {personalBest && (
                  <span>
                    PB {formatRawScore("speed-math", personalBest.rawValue)}
                  </span>
                )}
                {officialDone && officialAttempt && (
                  <span className="font-semibold text-signal">
                    Today{" "}
                    {formatRawScore("speed-math", officialAttempt.rawValue)}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-mellow/10 bg-space p-6 text-center lg:col-span-5">
            <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-mid">
              Escalating Tiers · +/− → × → Two-Step
            </div>
            <div className="mt-3 font-mono text-4xl font-bold text-mellow">
              14 + 27
            </div>
            <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-signal/35 bg-signal-soft px-3.5 py-1 font-mono text-sm font-bold text-signal">
              <span>= 41</span>
              <Check className="h-3.5 w-3.5" />
            </div>
          </div>
        </div>
      ) : (
        <div className="grid items-center gap-6 rounded-[28px] border border-mellow/12 bg-space-elevated p-5 shadow-card sm:p-8 lg:grid-cols-12">
          {/* Left Equation Stage */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div className="flex items-center justify-between font-mono">
              <div>
                <div className="text-[10px] uppercase tracking-widest text-mid">
                  Time
                </div>
                <div className="font-archivo text-2xl tabular-nums text-signal sm:text-3xl">
                  {timeLeft}s
                </div>
              </div>
              <div className="text-right">
                <div className="text-[10px] uppercase tracking-widest text-mid">
                  Solved
                </div>
                <div className="font-archivo text-2xl tabular-nums text-mellow sm:text-3xl">
                  {solved}
                </div>
              </div>
            </div>

            <div className="my-6 rounded-2xl border border-mellow/10 bg-space px-6 py-8 text-center">
              <div className="mb-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-signal">
                {solved >= 16
                  ? "Tier 3 · Two-Step"
                  : solved >= 8
                    ? "Tier 2 · Multiplication"
                    : "Tier 1 · Add & Subtract"}
              </div>
              <div className="select-none font-mono text-4xl font-bold tracking-tight text-mellow sm:text-5xl">
                {question.expression}
              </div>

              <div
                role="textbox"
                aria-readonly="true"
                aria-label="Current answer"
                className={cn(
                  "mx-auto mt-6 flex h-16 max-w-[200px] items-center justify-center rounded-2xl border font-mono text-3xl font-bold tracking-widest transition-colors",
                  justSolved
                    ? "border-signal bg-signal-soft text-signal"
                    : "border-mellow/15 bg-space-elevated text-mellow"
                )}
              >
                {entry || <span className="text-mid/50">?</span>}
              </div>
            </div>

            <p className="hidden font-mono text-[11px] text-mid lg:block">
              Type digits directly on keyboard · Space to skip
            </p>
          </div>

          {/* Right Chunky Embossed Dark Keypad */}
          <div className="mx-auto grid w-full max-w-[300px] grid-cols-3 gap-2.5 lg:col-span-5">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
              <motion.button
                key={d}
                type="button"
                whileTap={{ y: 2, scale: 0.96 }}
                onPointerDown={(e) => {
                  e.preventDefault();
                  appendDigit(d);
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
                backspace();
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
                appendDigit("0");
              }}
              className="chunky-icon flex h-14 touch-manipulation select-none items-center justify-center rounded-2xl border border-mellow/12 font-mono text-xl font-bold text-mellow transition hover:border-signal/60 hover:text-signal"
            >
              0
            </motion.button>

            <motion.button
              type="button"
              aria-label="Skip question"
              whileTap={{ y: 2, scale: 0.96 }}
              onPointerDown={(e) => {
                e.preventDefault();
                skipQuestion();
              }}
              className="flex h-14 touch-manipulation select-none items-center justify-center gap-1 rounded-2xl border border-mellow/10 bg-space text-xs font-semibold text-mid transition hover:border-signal/50 hover:text-signal"
            >
              <SkipForward className="h-4 w-4" />
              <span>Skip</span>
            </motion.button>
          </div>
        </div>
      )}

      <GameSeoSection gameId="speed-math" />
    </div>
  );
}
