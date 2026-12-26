"use client";

import React from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowRight } from "lucide-react";

const NeuralRenderCanvas = dynamic(
  () =>
    import("@/components/home/NeuralRenderCanvas").then(
      (m) => m.NeuralRenderCanvas
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[300px] w-full items-center justify-center sm:h-[380px] lg:h-[430px]">
        <div className="h-44 w-44 rounded-full border border-mellow/10" />
      </div>
    ),
  }
);

export function NeuralRenderSection() {
  return (
    <section
      aria-labelledby="neural-render-heading"
      className="border-t border-mellow/10 bg-space-elevated/60 py-20 text-mellow sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="font-brand text-[11px] uppercase tracking-[0.2em] text-mid">
          DAILY BENCHMARK / NEURAL RENDER
        </div>

        <div className="mt-8 grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <NeuralRenderCanvas />
          </div>

          <div className="lg:col-span-6">
            <h2
              id="neural-render-heading"
              className="font-archivo text-3xl leading-[1.08] tracking-tight text-mellow sm:text-5xl"
            >
              Built on real cognitive science.
            </h2>

            <p className="mt-6 text-[15px] leading-[1.7] text-mid sm:text-base">
              Every Daily Benchmark test adapts a classic paradigm from
              experimental psychology: simple visuomotor reaction time,
              expanding working-memory digit span, Corsi-style visuospatial
              matrix recall, and Stroop color-word interference.
            </p>

            <p className="mt-4 text-[15px] leading-[1.7] text-mid sm:text-base">
              This isn&apos;t a medical tool or a clinical diagnostic. It&apos;s
              a lightweight daily check-in grounded in established research so
              you can spot real patterns in your own focus, sleep, and mental
              sharpness over time.
            </p>

            <div className="mt-8">
              <Link
                href="/research"
                className="group inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-mellow transition-colors hover:text-signal"
              >
                <span>See the research</span>
                <ArrowRight className="h-3.5 w-3.5 text-signal transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
