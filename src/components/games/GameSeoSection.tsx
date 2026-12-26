"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { GameDoodleIcon } from "@/components/editorial/GameDoodleIcon";
import { CoreGameId } from "@/lib/types";
import { GAME_MAP } from "@/lib/scoring";
import { GAME_SEO } from "@/lib/site";

interface GameSeoSectionProps {
  gameId: CoreGameId;
}

/**
 * Below-the-fold reference section for every game page.
 * Keeps the interactive test dominant above the fold while providing
 * semantic depth, score context, FAQ answers, and internal cross-links.
 */
export function GameSeoSection({ gameId }: GameSeoSectionProps) {
  const seo = GAME_SEO[gameId];

  return (
    <section
      aria-labelledby={`about-${gameId}`}
      className="mt-14 border-t border-mellow/10 pt-10 text-mellow sm:mt-16 sm:pt-12"
    >
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-signal">
            About This Benchmark
          </div>
          <h2
            id={`about-${gameId}`}
            className="mt-2 font-archivo text-2xl tracking-tight text-mellow sm:text-3xl"
          >
            How the {seo.h1} works
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-mid sm:text-[15px]">
            {seo.whatItMeasures}
          </p>
          <p className="mt-3 font-mono text-xs text-mid">
            Paradigm: <span className="text-mellow">{seo.paradigm}</span> ·{" "}
            <Link
              href="/research"
              className="font-semibold text-signal hover:underline"
            >
              Read methodology
            </Link>
          </p>
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-mellow/10 bg-space-elevated p-5 shadow-card">
            <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-mid">
              Typical Score Ranges
            </h3>
            <dl className="mt-3 divide-y divide-mellow/10 text-xs">
              {seo.scoreRanges.map((row) => (
                <div key={row.label} className="py-2.5 first:pt-0 last:pb-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <dt className="font-semibold text-mellow">{row.label}</dt>
                    <dd className="font-mono font-bold text-signal">
                      {row.range}
                    </dd>
                  </div>
                  <p className="mt-1 leading-relaxed text-mid">{row.note}</p>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      {/* Concise FAQ Block (matches FAQPage JSON-LD 1:1) */}
      <div className="mt-10 border-t border-mellow/10 pt-8">
        <h2 className="font-archivo text-xl tracking-tight text-mellow sm:text-2xl">
          Frequently asked questions
        </h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {seo.faqs.map((faq) => (
            <div
              key={faq.question}
              className="rounded-2xl border border-mellow/10 bg-space-elevated p-5 shadow-card"
            >
              <h3 className="font-sans text-sm font-bold leading-snug text-mellow">
                {faq.question}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-mid sm:text-[13px]">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Internal Cross-Links to Complementary Drills */}
      <div className="mt-10 border-t border-mellow/10 pt-8">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-mid">
            More Daily Benchmarks
          </h2>
          <Link
            href="/dashboard"
            className="text-xs font-semibold text-signal hover:underline"
          >
            View Brain Score Dashboard →
          </Link>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {seo.relatedIds.map((relId) => {
            const relGame = GAME_MAP[relId];
            return (
              <Link
                key={relId}
                href={relGame.route}
                className="group flex items-center justify-between gap-3 rounded-2xl border border-mellow/10 bg-space-elevated px-4 py-3.5 shadow-card transition hover:border-signal/50"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <GameDoodleIcon
                    gameId={relId}
                    className="h-8 w-8 transition-transform group-hover:scale-105"
                  />
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold text-mellow transition-colors group-hover:text-signal">
                      {relGame.name}
                    </div>
                    <div className="truncate text-[11px] text-mid">
                      {relGame.badgeText}
                    </div>
                  </div>
                </div>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-mid transition-transform group-hover:translate-x-0.5 group-hover:text-signal" />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
