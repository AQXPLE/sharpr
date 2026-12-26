"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Palette } from "lucide-react";
import { GameResultCard } from "@/components/games/GameResultCard";
import { GameSeoSection } from "@/components/games/GameSeoSection";
import { HandUnderline } from "@/components/editorial/Doodles";
import { useSharpR } from "@/context/SharpRContext";
import { PlayMode } from "@/lib/types";
import { formatRawScore } from "@/lib/scoring";
import { RecordAttemptResult } from "@/lib/storage";
import { cn } from "@/lib/utils";

type ColorKey = "green" | "purple" | "red" | "yellow" | "orange" | "blue";
type DurationOpt = 30 | 60;

// Functional Stroop test ink colors calibrated for high contrast against Space Black (#0B0B0D)
const COLOR_OPTIONS: Array<{
  key: ColorKey;
  label: string;
  hex: string;
  keyHint: string;
  dotClass: string;
  hoverRing: string;
}> = [
  {
    key: "green",
    label: "Green",
    hex: "#34D399",
    keyHint: "1",
    dotClass: "bg-[#34D399]",
    hoverRing: "hover:border-[#34D399]",
  },
  {
    key: "purple",
    label: "Purple",
    hex: "#A78BFA",
    keyHint: "2",
    dotClass: "bg-[#A78BFA]",
    hoverRing: "hover:border-[#A78BFA]",
  },
  {
    key: "red",
    label: "Red",
    hex: "#FF3B30",
    keyHint: "3",
    dotClass: "bg-[#FF3B30]",
    hoverRing: "hover:border-[#FF3B30]",
  },
  {
    key: "yellow",
    label: "Yellow",
    hex: "#FACC15",
    keyHint: "4",
    dotClass: "bg-[#FACC15]",
    hoverRing: "hover:border-[#FACC15]",
  },
  {
    key: "orange",
    label: "Orange",
    hex: "#FB923C",
    keyHint: "5",
    dotClass: "bg-[#FB923C]",
    hoverRing: "hover:border-[#FB923C]",
  },
  {
    key: "blue",
    label: "Blue",
    hex: "#60A5FA",
    keyHint: "6",
    dotClass: "bg-[#60A5FA]",
    hoverRing: "hover:border-[#60A5FA]",
  },
];

// Visually similar pairs introduced occasionally at 6-color difficulty
const SIMILAR_PAIRS: Partial<Record<ColorKey, ColorKey>> = {
  red: "orange",
  orange: "red",
  blue: "purple",
  purple: "blue",
};

interface StroopPrompt {
  wordLabel: string;
  inkKey: ColorKey;
  inkHex: string;
  id: number;
}

const INITIAL_PROMPT: StroopPrompt = {
  wordLabel: "RED",
  inkKey: "green",
  inkHex: "#34D399",
  id: 0,
};

function getActiveColorCount(elapsedSec: number): 4 | 5 | 6 {
  if (elapsedSec >= 20) return 6;
  if (elapsedSec >= 10) return 5;
  return 4;
}

function nextStroopPrompt(
  prevId: number,
  activeCount: 4 | 5 | 6,
  prevInk?: ColorKey
): StroopPrompt {
  const pool = COLOR_OPTIONS.slice(0, activeCount);
  const inkPool = prevInk ? pool.filter((c) => c.key !== prevInk) : pool;
  const ink = inkPool[Math.floor(Math.random() * inkPool.length)];

  if (activeCount === 6 && Math.random() < 0.35) {
    const similarKey = SIMILAR_PAIRS[ink.key];
    const similarWord = similarKey
      ? pool.find((c) => c.key === similarKey)
      : undefined;
    if (similarWord) {
      return {
        wordLabel: similarWord.label.toUpperCase(),
        inkKey: ink.key,
        inkHex: ink.hex,
        id: prevId + 1,
      };
    }
  }

  const incongruent = Math.random() < 0.8;
  const wordCandidates = incongruent
    ? pool.filter((c) => c.key !== ink.key)
    : [ink];
  const word =
    wordCandidates[Math.floor(Math.random() * wordCandidates.length)];

  return {
    wordLabel: word.label.toUpperCase(),
    inkKey: ink.key,
    inkHex: ink.hex,
    id: prevId + 1,
  };
}

export default function ColorClashPage() {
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
  const [activeColorCount, setActiveColorCount] = useState<4 | 5 | 6>(4);
  const [prompt, setPrompt] = useState<StroopPrompt>(INITIAL_PROMPT);
  const [score, setScore] = useState<number>(0);
  const [mistakes, setMistakes] = useState<number>(0);
  const [combo, setCombo] = useState<number>(0);
  const [maxCombo, setMaxCombo] = useState<number>(0);
  const [feedback, setFeedback] = useState<"none" | "hit" | "miss">("none");
  const [result, setResult] = useState<RecordAttemptResult | null>(null);

  const scoreRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);
  const finishedRef = useRef<boolean>(false);

  const officialDone = isHydrated && hasPlayedOfficialToday("color-clash");
  const officialAttempt = isHydrated
    ? getTodaysOfficialAttempt("color-clash")
    : undefined;
  const personalBest = isHydrated ? state.personalBests["color-clash"] : null;

  useEffect(() => {
    if (officialDone) setMode("practice");
  }, [officialDone]);

  const finishSprint = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setPhase("result");

    const effectiveScore =
      duration === 60 ? Math.round(scoreRef.current / 2) : scoreRef.current;

    const effectiveMode: PlayMode =
      mode === "official" &&
      duration === 30 &&
      !hasPlayedOfficialToday("color-clash")
        ? "official"
        : "practice";

    const summary = recordAttempt("color-clash", effectiveScore, effectiveMode);
    setResult(summary);
    if (effectiveMode === "official") setMode("practice");
  }, [duration, mode, hasPlayedOfficialToday, recordAttempt]);

  const startSprint = useCallback(
    (overrideDur?: DurationOpt, overrideMode?: PlayMode) => {
      const dur = overrideDur ?? duration;
      if (overrideDur) setDuration(overrideDur);
      if (overrideMode) setMode(overrideMode);
      finishedRef.current = false;
      scoreRef.current = 0;
      setScore(0);
      setMistakes(0);
      setCombo(0);
      setMaxCombo(0);
      setFeedback("none");
      setResult(null);
      setTimeLeft(dur);
      setActiveColorCount(4);
      setPrompt(nextStroopPrompt(0, 4));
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
      setActiveColorCount(getActiveColorCount(elapsed));
      if (elapsed >= duration) {
        clearInterval(interval);
        finishSprint();
      }
    }, 100);
    return () => clearInterval(interval);
  }, [phase, duration, finishSprint]);

  const handleChoice = useCallback(
    (chosen: ColorKey) => {
      if (phase !== "playing") return;

      if (chosen === prompt.inkKey) {
        scoreRef.current += 1;
        setScore(scoreRef.current);
        setCombo((c) => {
          const next = c + 1;
          setMaxCombo((m) => Math.max(m, next));
          return next;
        });
        setFeedback("hit");
      } else {
        setMistakes((m) => m + 1);
        setCombo(0);
        setFeedback("miss");
      }

      const elapsed = (Date.now() - startTimeRef.current) / 1000;
      const nextCount = getActiveColorCount(elapsed);
      setActiveColorCount(nextCount);
      setPrompt((p) => nextStroopPrompt(p.id, nextCount, p.inkKey));
    },
    [phase, prompt.inkKey]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase !== "playing") return;
      const visibleOptions = COLOR_OPTIONS.slice(0, activeColorCount);
      const found = visibleOptions.find((c) => c.keyHint === e.key);
      if (found) {
        e.preventDefault();
        handleChoice(found.key);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, activeColorCount, handleChoice]);

  const totalAnswers = score + mistakes;
  const accuracy =
    totalAnswers > 0 ? Math.round((score / totalAnswers) * 100) : 100;

  return (
    <div className="mx-auto max-w-3xl px-4 pb-14 pt-5 sm:px-6 sm:pt-8">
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
            <Palette className="h-3.5 w-3.5" />
            <span>Cognitive Control</span>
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
            {([30, 60] as const).map((d) => (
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
          gameId="color-clash"
          result={result}
          extraDetail={
            <div className="mx-auto grid max-w-lg grid-cols-3 gap-2.5 text-center">
              <div className="rounded-xl border border-mellow/10 bg-space p-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-mid">
                  Matches
                </div>
                <div className="mt-1 font-mono text-lg font-bold text-mellow">
                  {score}
                </div>
              </div>
              <div className="rounded-xl border border-mellow/10 bg-space p-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-mid">
                  Accuracy
                </div>
                <div className="mt-1 font-mono text-lg font-bold text-signal">
                  {accuracy}%
                </div>
              </div>
              <div className="rounded-xl border border-mellow/10 bg-space p-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-mid">
                  Best Streak
                </div>
                <div className="mt-1 font-mono text-lg font-bold text-mellow">
                  {maxCombo}×
                </div>
              </div>
            </div>
          }
          onPlayAgainPractice={() => startSprint(duration, "practice")}
          onPlayOfficialNow={
            !hasPlayedOfficialToday("color-clash")
              ? () => startSprint(30, "official")
              : undefined
          }
        />
      ) : phase === "intro" ? (
        <div className="rounded-[28px] border border-mellow/12 bg-space-elevated p-6 shadow-card sm:p-9">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="font-archivo text-3xl tracking-tight text-mellow sm:text-4xl">
                <span className="relative inline-block">
                  Stroop Test
                  <HandUnderline
                    color="#FF3B30"
                    className="absolute -bottom-1.5 left-0 h-3 w-full"
                  />
                </span>
                : Color Clash
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-mid">
                A color name flashes in a{" "}
                <strong className="text-mellow">different ink color</strong>.
                Ignore what the word says. Tap the button matching the{" "}
                <strong className="text-signal">color of the letters</strong> as
                fast as you can for {duration} seconds.
              </p>
            </div>

            <div className="flex items-center gap-3 font-mono text-xs text-mid">
              {personalBest && (
                <span>
                  PB {formatRawScore("color-clash", personalBest.rawValue)}
                </span>
              )}
              {officialDone && officialAttempt && (
                <span className="font-semibold text-signal">
                  Today{" "}
                  {formatRawScore("color-clash", officialAttempt.rawValue)}
                </span>
              )}
            </div>
          </div>

          {/* High-contrast dark Stroop example */}
          <div className="my-7 rounded-2xl border border-mellow/10 bg-space p-5 sm:p-6">
            <div className="text-center font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-mid">
              Quick Example · Starts at 4 colors, ramps to 6
            </div>

            <div className="mt-4 flex flex-col items-center justify-center gap-5 sm:flex-row sm:gap-8">
              <div className="text-center">
                <div
                  className="font-archivo text-5xl tracking-wide sm:text-6xl"
                  style={{ color: "#34D399" }}
                >
                  RED
                </div>
                <div className="mt-1.5 text-xs text-mid">
                  Word says{" "}
                  <span className="font-semibold text-mellow">RED</span>, ink is{" "}
                  <span className="font-bold text-[#34D399]">GREEN</span>
                </div>
              </div>

              <ArrowRight className="hidden h-5 w-5 text-mid sm:block" />

              <div className="inline-flex items-center gap-2.5 rounded-full border-2 border-[#34D399] bg-space-elevated px-5 py-3 text-sm font-bold text-[#34D399]">
                <span className="h-3.5 w-3.5 rounded-full bg-[#34D399]" />
                <span>Tap Green</span>
                <Check className="h-4 w-4" />
              </div>
            </div>
          </div>

          <div className="flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
            <span className="text-xs text-mid">
              Tap the color buttons or press keys{" "}
              <kbd className="rounded-md border border-mellow/15 bg-space px-1.5 py-0.5 font-mono text-mellow">
                1–6
              </kbd>
              .
            </span>

            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => startSprint()}
              className="inline-flex min-h-[48px] touch-manipulation items-center justify-center gap-2 rounded-full bg-signal px-7 py-3 text-sm font-semibold text-mellow transition hover:bg-signal-hover"
            >
              <span>Start {duration}s Sprint</span>
              <ArrowRight className="h-4 w-4" />
            </motion.button>
          </div>
        </div>
      ) : (
        <div className="rounded-[28px] border border-mellow/12 bg-space-elevated p-5 shadow-card sm:p-8">
          {/* HUD */}
          <div className="flex items-center justify-between font-mono">
            <div>
              <div className="text-[10px] uppercase tracking-widest text-mid">
                Time
              </div>
              <div className="font-archivo text-2xl tabular-nums text-signal sm:text-3xl">
                {timeLeft}s
              </div>
            </div>
            <div className="text-center">
              <div className="text-[10px] uppercase tracking-widest text-mid">
                Streak
              </div>
              <div className="font-archivo text-2xl tabular-nums text-mellow sm:text-3xl">
                {combo}×
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] uppercase tracking-widest text-mid">
                Score
              </div>
              <div className="font-archivo text-2xl tabular-nums text-mellow sm:text-3xl">
                {score}
              </div>
            </div>
          </div>

          {/* High-Contrast Dark Stroop Word Stage */}
          <motion.div
            key={prompt.id}
            initial={{ scale: 0.96, opacity: 0.7 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.1 }}
            className={cn(
              "my-6 flex min-h-[155px] flex-col items-center justify-center rounded-2xl border bg-space p-6 text-center transition-colors sm:min-h-[185px]",
              feedback === "miss"
                ? "border-signal"
                : feedback === "hit"
                  ? "border-mellow/30"
                  : "border-mellow/12"
            )}
          >
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-mid">
              Match the ink color · {activeColorCount} colors active
            </span>
            <div
              className="mt-2 select-none font-archivo text-5xl tracking-wide sm:text-7xl"
              style={{ color: prompt.inkHex }}
            >
              {prompt.wordLabel}
            </div>
          </motion.div>

          {/* Chunky Embossed Color Pads (4 -> 5 -> 6 functional Stroop colors) */}
          <div
            className={cn(
              "grid gap-3",
              activeColorCount > 4
                ? "grid-cols-2 sm:grid-cols-3"
                : "grid-cols-2"
            )}
          >
            {COLOR_OPTIONS.slice(0, activeColorCount).map((opt) => (
              <motion.button
                key={opt.key}
                type="button"
                whileTap={{ y: 2, scale: 0.98 }}
                onPointerDown={(e) => {
                  e.preventDefault();
                  handleChoice(opt.key);
                }}
                className={cn(
                  "chunky-icon flex min-h-[60px] touch-manipulation select-none items-center justify-between rounded-2xl border border-mellow/12 px-4 py-3.5 text-base font-bold text-mellow transition sm:min-h-[66px] sm:px-5",
                  opt.hoverRing
                )}
              >
                <span className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      "h-4 w-4 shrink-0 rounded-full",
                      opt.dotClass
                    )}
                  />
                  <span>{opt.label}</span>
                </span>
                <span className="hidden font-mono text-xs text-mid sm:inline">
                  [{opt.keyHint}]
                </span>
              </motion.button>
            ))}
          </div>
        </div>
      )}

      <GameSeoSection gameId="color-clash" />
    </div>
  );
}
