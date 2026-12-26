import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { HandUnderline } from "@/components/editorial/Doodles";
import { DEFAULT_OG_IMAGE, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Cognitive Science & Methodology",
  description:
    "How Daily Benchmark adapts classic experimental psychology paradigms: simple reaction time, forward digit span, Corsi spatial recall, and the Stroop effect.",
  alternates: {
    canonical: "/research",
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: `Cognitive Science & Methodology | ${SITE_NAME}`,
    description:
      "How Daily Benchmark adapts classic experimental psychology paradigms: simple reaction time, forward digit span, Corsi spatial recall, and the Stroop effect.",
    url: "/research",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: `Cognitive Science & Methodology | ${SITE_NAME}`,
    description:
      "How Daily Benchmark adapts classic experimental psychology paradigms: simple reaction time, forward digit span, Corsi spatial recall, and the Stroop effect.",
    images: [DEFAULT_OG_IMAGE.url],
  },
};

const PARADIGMS = [
  {
    number: "01",
    game: "Reaction Time",
    paradigm: "Simple Visuomotor Reaction Time (Donders, 1868)",
    summary:
      "Measures the latency between an unpredictable visual stimulus and a motor response. Sensitive to alertness, fatigue, and sustained attention.",
    href: "/games/reaction-time",
  },
  {
    number: "02",
    game: "Number Memory",
    paradigm: "Forward Digit Span (Jacobs, 1887; Miller, 1956)",
    summary:
      "Tests short-term phonological working memory capacity by expanding numerical sequences by one digit per successful recall.",
    href: "/games/number-memory",
  },
  {
    number: "03",
    game: "Visual Memory",
    paradigm: "Corsi Block-Tapping / Spatial Matrix Recall (Corsi, 1972)",
    summary:
      "Evaluates visuospatial working memory by requiring accurate reconstruction of briefly illuminated spatial patterns across growing grids.",
    href: "/games/visual-memory",
  },
  {
    number: "04",
    game: "Typing Speed",
    paradigm: "Timed Motor Fluency & Lexical Processing",
    summary:
      "Tracks sustained words-per-minute output alongside character-level accuracy under fixed 15s to 120s time constraints.",
    href: "/games/typing-speed",
  },
  {
    number: "05",
    game: "Color Clash",
    paradigm: "Stroop Color-Word Interference (Stroop, 1935)",
    summary:
      "Measures executive attention and cognitive inhibition when automatic word reading conflicts with visual ink color.",
    href: "/games/color-clash",
  },
  {
    number: "06",
    game: "Speed Math",
    paradigm: "Rapid Mental Arithmetic & Processing Speed",
    summary:
      "Assesses numerical fluency and working-memory manipulation under a brisk countdown with automatic answer progression.",
    href: "/games/speed-math",
  },
];

export default function ResearchPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 pb-20 pt-10 sm:px-6 sm:pt-14">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-mid transition hover:text-signal"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Home</span>
      </Link>

      <div className="mt-6 border-b border-mellow/10 pb-8">
        <span className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-signal">
          Methodology
        </span>
        <h1 className="mt-2 font-archivo text-3xl tracking-tight text-mellow sm:text-5xl">
          Grounded in{" "}
          <span className="relative inline-block">
            cognitive
            <HandUnderline
              color="#FF3B30"
              className="absolute -bottom-1.5 left-0 h-3.5 w-full"
            />
          </span>{" "}
          research.
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-mid sm:text-base">
          Daily Benchmark adapts classic experimental psychology tasks into
          two-minute daily check-ins. It is built for personal self-tracking
          against your own baseline, not as a medical or clinical assessment.
        </p>
      </div>

      <div className="mt-10 grid gap-5 sm:grid-cols-2">
        {PARADIGMS.map((item) => (
          <div
            key={item.number}
            className="flex flex-col justify-between rounded-[24px] border border-mellow/10 bg-space-elevated p-6 shadow-card"
          >
            <div>
              <div className="flex items-center justify-between font-mono text-xs font-bold">
                <span className="text-signal">{item.number}</span>
                <span className="text-mid">{item.game}</span>
              </div>
              <h2 className="mt-2 font-archivo text-lg leading-snug text-mellow">
                {item.paradigm}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-mid">
                {item.summary}
              </p>
            </div>

            <Link
              href={item.href}
              className="mt-5 inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-signal transition hover:underline"
            >
              <span>Try {item.game}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
