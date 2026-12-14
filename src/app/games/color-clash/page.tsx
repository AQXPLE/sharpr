"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Palette } from "lucide-react";
import { GameResultCard } from "@/components/games/GameResultCard";
import { useSharpR } from "@/context/SharpRContext";
import { PlayMode } from "@/lib/types";
import { formatRawScore } from "@/lib/scoring";
import { RecordAttemptResult } from "@/lib/storage";
import { cn } from "@/lib/utils";

type ColorKey = "green" | "purple" | "red" | "yellow";
type DurationOpt = 30 | 60;

const COLOR_OPTIONS: Array<{
  key: ColorKey;
  label: string;
  hex: string;
  keyHint: string;
  dotClass: string;
  buttonStyle: string;
}> = [
  {
    key: "green",
    label: "Green",
    hex: "#88F9C0",
    keyHint: "1",
    dotClass: "bg-mint",
    buttonStyle:
      "border-mint/40 bg-mint/10 text-mint hover:bg-mint hover:text-onyx",
  },
  {
    key: "purple",
    label: "Purple",
    hex: "#8B5CF6",
    keyHint: "2",
    dotClass: "bg-[#8B5CF6]",
    buttonStyle:
      "border-indigo-electric/55 bg-indigo-electric/15 text-[#C4B5FD] hover:bg-indigo-electric hover:text-white",
  },
  {
    key: "red",
    label: "Red",
    hex: "#F43F5E",
    keyHint: "3",
    dotClass: "bg-signal-crimson",
    buttonStyle:
      "border-signal-crimson/45 bg-signal-crimson/15 text-[#FDA4AF] hover:bg-signal-crimson hover:text-white",
  },
  {
    key: "yellow",
    label: "Yellow",
    hex: "#FACC15",
    keyHint: "4",
    dotClass: "bg-[#FACC15]",
    buttonStyle:
      "border-amber-400/45 bg-amber-400/15 text-amber-200 hover:bg-amber-400 hover:text-onyx",
  },
];

interface StroopPrompt {
  wordLabel: string;
  inkKey: ColorKey;
  inkHex: string;
  id: number;
}

const INITIAL_PROMPT: StroopPrompt = {
  wordLabel: "RED",
  inkKey: "green",
  inkHex: "#88F9C0",
  id: 0,
};

function nextStroopPrompt(prevId: number, prevInk?: ColorKey): StroopPrompt {
  const inkPool = prevInk
    ? COLOR_OPTIONS.filter((c) => c.key !== prevInk)
    : COLOR_OPTIONS;
  const ink = inkPool[Math.floor(Math.random() * inkPool.length)];
  // 80% incongruent (conflicting word vs ink) for authentic Stroop challenge
  const incongruent = Math.random() < 0.8;
  const wordCandidates = incongruent
    ? COLOR_OPTIONS.filter((c) => c.key !== ink.key)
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
      setPrompt(nextStroopPrompt(0));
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

      setPrompt((p) => nextStroopPrompt(p.id, p.inkKey));
    },
    [phase, prompt.inkKey]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase !== "playing") return;
      const found = COLOR_OPTIONS.find((c) => c.keyHint === e.key);
      if (found) {
        e.preventDefault();
        handleChoice(found.key);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, handleChoice]);

  const totalAnswers = score + mistakes;
  const accuracy =
    totalAnswers > 0 ? Math.round((score / totalAnswers) * 100) : 100;

  return (
    <div className="mx-auto max-w-3xl px-4 pb-14 pt-5 sm:px-6 sm:pt-8">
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
            <Palette className="h-3.5 w-3.5" />
            <span>Cognitive Control</span>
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
          gameId="color-clash"
          result={result}
          extraDetail={
            <div className="mx-auto grid max-w-lg grid-cols-3 gap-2.5 text-center">
              <div className="rounded-xl border border-white/10 bg-onyx p-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-chalk-subtle">
                  Matches
                </div>
                <div className="mt-1 font-mono text-lg font-bold text-chalk">
                  {score}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-onyx p-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-chalk-subtle">
                  Accuracy
                </div>
                <div className="mt-1 font-mono text-lg font-bold text-mint">
                  {accuracy}%
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-onyx p-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-chalk-subtle">
                  Best Streak
                </div>
                <div className="mt-1 font-mono text-lg font-bold text-chalk">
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
        <div className="rounded-3xl border border-white/15 bg-onyx-surface p-6 sm:p-9">
          {/* Clear Title & How-to-Play Description */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="font-sans text-3xl font-bold tracking-tight text-white">
                Color Clash
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-chalk-muted">
                A color name flashes in a{" "}
                <strong className="text-chalk">different ink color</strong>.
                Ignore what the word says—tap the button matching the{" "}
                <strong className="text-mint">color of the letters</strong> as
                fast as you can for {duration} seconds.
              </p>
            </div>

            <div className="flex items-center gap-3 font-mono text-xs text-chalk-muted">
              {personalBest && (
                <span>
                  PB {formatRawScore("color-clash", personalBest.rawValue)}
                </span>
              )}
              {officialDone && officialAttempt && (
                <span className="text-mint">
                  Today{" "}
                  {formatRawScore("color-clash", officialAttempt.rawValue)}
                </span>
              )}
            </div>
          </div>

          {/* Crystal-Clear Visual Example */}
          <div className="my-7 rounded-2xl border border-white/10 bg-onyx p-5 sm:p-6">
            <div className="text-center font-mono text-[10px] uppercase tracking-[0.18em] text-chalk-subtle">
              Quick Example
            </div>

            <div className="mt-4 flex flex-col items-center justify-center gap-5 sm:flex-row sm:gap-8">
              <div className="text-center">
                <div
                  className="font-display text-6xl tracking-wide"
                  style={{ color: "#88F9C0" }}
                >
                  RED
                </div>
                <div className="mt-1 text-xs text-chalk-muted">
                  Word says <span className="text-chalk">RED</span>, ink is{" "}
                  <span className="font-semibold text-mint">GREEN</span>
                </div>
              </div>

              <ArrowRight className="hidden h-5 w-5 text-chalk-subtle sm:block" />

              <div className="inline-flex items-center gap-2.5 rounded-2xl border-2 border-mint bg-mint/15 px-5 py-3 text-sm font-bold text-mint">
                <span className="h-3.5 w-3.5 rounded-full bg-mint" />
                <span>Tap Green</span>
                <Check className="h-4 w-4" />
              </div>
            </div>
          </div>

          <div className="flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
            <span className="text-xs text-chalk-muted">
              Tap the 4 color buttons or press keys{" "}
              <kbd className="rounded border border-white/15 bg-onyx px-1.5 py-0.5 font-mono text-chalk">
                1–4
              </kbd>
              .
            </span>

            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => startSprint()}
              className="inline-flex touch-manipulation items-center justify-center gap-2 rounded-xl bg-mint px-6 py-3.5 text-sm font-bold text-onyx transition hover:bg-mint-bright"
            >
              <span>Start {duration}s Sprint</span>
              <ArrowRight className="h-4 w-4" />
            </motion.button>
          </div>
        </div>
      ) : (
        <div className="rounded-3xl border border-white/15 bg-onyx-surface p-5 sm:p-8">
          {/* HUD */}
          <div className="flex items-center justify-between font-mono">
            <div>
              <div className="text-[10px] uppercase tracking-widest text-chalk-subtle">
                Time
              </div>
              <div className="text-2xl font-bold tabular-nums text-mint sm:text-3xl">
                {timeLeft}s
              </div>
            </div>
            <div className="text-center">
              <div className="text-[10px] uppercase tracking-widest text-chalk-subtle">
                Streak
              </div>
              <div className="text-2xl font-bold tabular-nums text-chalk sm:text-3xl">
                {combo}×
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] uppercase tracking-widest text-chalk-subtle">
                Score
              </div>
              <div className="text-2xl font-bold tabular-nums text-white sm:text-3xl">
                {score}
              </div>
            </div>
          </div>

          {/* Word Stage */}
          <motion.div
            key={prompt.id}
            initial={{ scale: 0.94, opacity: 0.7 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.1 }}
            className={cn(
              "my-6 flex min-h-[155px] flex-col items-center justify-center rounded-2xl border bg-onyx p-6 text-center transition-colors sm:min-h-[185px]",
              feedback === "miss"
                ? "border-signal-crimson/70"
                : feedback === "hit"
                  ? "border-mint/45"
                  : "border-white/10"
            )}
          >
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-chalk-subtle">
              Match the ink color (ignore the word)
            </span>
            <div
              className="mt-2 select-none font-display text-6xl tracking-wide sm:text-7xl"
              style={{ color: prompt.inkHex }}
            >
              {prompt.wordLabel}
            </div>
          </motion.div>

          {/* 2x2 Tactile Color Pads with solid color swatches */}
          <div className="grid grid-cols-2 gap-3">
            {COLOR_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  handleChoice(opt.key);
                }}
                className={cn(
                  "flex min-h-[64px] touch-manipulation select-none items-center justify-between rounded-2xl border px-4 py-4 text-base font-bold transition active:scale-[0.97] sm:min-h-[72px] sm:px-5",
                  opt.buttonStyle
                )}
              >
                <span className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      "h-3.5 w-3.5 shrink-0 rounded-full",
                      opt.dotClass
                    )}
                  />
                  <span>{opt.label}</span>
                </span>
                <span className="hidden font-mono text-xs opacity-60 sm:inline">
                  [{opt.keyHint}]
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
