"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Flame } from "lucide-react";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { DoodleAsterisk, HandUnderline } from "@/components/editorial/Doodles";
import { HeroCardStack } from "@/components/home/HeroCardStack";
import { GamesCarousel } from "@/components/home/GamesCarousel";
import { NeuralRenderSection } from "@/components/home/NeuralRenderSection";
import { TactileButton } from "@/components/lab/TactileButton";
import { useSharpR } from "@/context/SharpRContext";
import { GAMES } from "@/lib/scoring";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function HomePage() {
  const prefersReducedMotion = useReducedMotion();
  const {
    isHydrated,
    displayBrainScore,
    todaysOfficialCount,
    currentStreak,
    getNextUnplayedOfficialGameRoute,
  } = useSharpR();

  const totalGames = GAMES.length;
  const nextWorkoutRoute =
    getNextUnplayedOfficialGameRoute() ?? "/games/reaction-time";

  const ctaLabel =
    isHydrated && todaysOfficialCount === totalGames
      ? "Practice Any Test"
      : isHydrated && todaysOfficialCount > 0
        ? `Continue Session (${todaysOfficialCount}/${totalGames})`
        : "Start Today's Session";

  return (
    <div className="bg-space text-mellow">
      {/* FINORY-COMPOSED HERO IN SPACE BLACK / MELLOW WHITE / SIGNAL RED */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <section className="grid items-center gap-10 pb-14 pt-4 sm:pb-16 sm:pt-6 lg:grid-cols-12 lg:gap-10 lg:pb-20 lg:pt-7">
          <div className="relative z-20 lg:col-span-6">
            <DoodleAsterisk
              color="#FF3B30"
              className="mb-2 h-7 w-7 -rotate-12"
            />

            <h1 className="font-archivo text-[2.35rem] leading-[1.06] tracking-[-0.02em] text-mellow sm:text-5xl lg:text-[3.55rem] lg:leading-[1.04]">
              Measure your mind against{" "}
              <span className="relative inline-block">
                yesterday.
                <HandUnderline
                  color="#FF3B30"
                  className="absolute -bottom-2 left-0 h-4 w-full"
                />
              </span>
            </h1>

            <p className="mt-5 max-w-lg text-[17px] font-medium leading-snug text-mellow sm:text-[19px]">
              Free daily brain tests. Track your own progress, not
              strangers&apos; scores.
            </p>

            <p className="mt-3 max-w-lg text-[15px] leading-[1.68] text-mid sm:text-[16px]">
              Six two-minute drills for reaction time, memory, typing, focus,
              and mental math. One official run each day builds your Brain
              Score, with unlimited practice anytime.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <TactileButton
                href={nextWorkoutRoute}
                variant="signal"
                labelKey={ctaLabel}
              >
                {ctaLabel}
              </TactileButton>

              <TactileButton href="/dashboard" variant="outline">
                View Dashboard
              </TactileButton>
            </div>

            {/* Real personal readouts */}
            <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-mellow/12 pt-6 sm:gap-6">
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-mid">
                  Today
                </dt>
                <dd className="mt-1 font-archivo text-2xl tabular-nums text-mellow sm:text-3xl">
                  {isHydrated ? todaysOfficialCount : 0}
                  <span className="font-mono text-sm font-normal text-mid">
                    /{totalGames}
                  </span>
                </dd>
              </div>

              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-mid">
                  Streak
                </dt>
                <dd className="mt-1 flex items-center gap-1.5 font-archivo text-2xl tabular-nums text-mellow sm:text-3xl">
                  <Flame className="h-5 w-5 fill-signal text-signal" />
                  <span>{isHydrated ? currentStreak : 0}d</span>
                </dd>
              </div>

              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-mid">
                  Brain Score
                </dt>
                <dd className="mt-1 font-archivo text-2xl tabular-nums text-mellow sm:text-3xl">
                  {isHydrated && displayBrainScore > 0 ? (
                    <AnimatedNumber value={displayBrainScore} duration={0.8} />
                  ) : (
                    <span className="text-mid">0</span>
                  )}
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-6">
            <HeroCardStack />
          </div>
        </section>
      </div>

      {/* LOCKED 60/120FPS SCROLL-DRIVEN HORIZONTAL GAMES CAROUSEL */}
      <GamesCarousel />

      {/* NEURAL RENDER SHOWCASE (SIGNAL RED WIREFRAME BRAIN) */}
      <NeuralRenderSection />

      {/* PERSONAL LOGBOOK SUMMARY */}
      <div className="mx-auto max-w-6xl px-4 pb-8 sm:px-6">
        <motion.section
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45, ease: EASE_OUT }}
          className="border-t border-mellow/10 pt-14 sm:pt-16"
        >
          <div className="flex flex-col items-start justify-between gap-6 rounded-[28px] border border-mellow/10 bg-space-elevated p-7 shadow-card sm:flex-row sm:items-center sm:p-10">
            <div>
              <span className="font-brand text-[10px] uppercase tracking-[0.18em] text-signal">
                30-Day Progress
              </span>
              <h2 className="mt-2 font-archivo text-2xl tracking-tight text-mellow sm:text-3xl">
                Your personal logbook
              </h2>
              <p className="mt-2 max-w-lg text-[15px] leading-[1.65] text-mid">
                Track your Brain Score trend, daily streak, and personal bests
                across all six benchmarks in one calm view.
              </p>
            </div>

            <TactileButton
              href="/dashboard"
              variant="signal"
              className="shrink-0"
            >
              Open Dashboard
            </TactileButton>
          </div>
        </motion.section>
      </div>
    </div>
  );
}
