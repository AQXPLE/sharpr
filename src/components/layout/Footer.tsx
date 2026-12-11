"use client";

import React, { useState } from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { useSharpR } from "@/context/SharpRContext";

export function Footer() {
  const { resetTodayOfficialRuns, resetAllDemoData, todaysOfficialCount } =
    useSharpR();
  const [toast, setToast] = useState<string | null>(null);

  const handleResetToday = () => {
    resetTodayOfficialRuns();
    setToast("Today's three official attempts have been cleared.");
    setTimeout(() => setToast(null), 3000);
  };

  const handleResetAll = () => {
    resetAllDemoData();
    setToast("16-week baseline archive re-seeded.");
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <footer className="mt-24 border-t border-white/10 bg-onyx/80">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
          <div>
            <div className="flex items-baseline">
              <span className="font-sans text-xl font-bold tracking-tight text-chalk">
                SharpR
              </span>
              <span className="font-serif text-2xl text-mint">.</span>
              <span className="ml-3 rounded-full border border-white/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-widest text-chalk-muted">
                Build 01
              </span>
            </div>
            <p className="mt-2 max-w-sm text-sm text-chalk-muted">
              Measured against who you were last week, never against strangers.
              Core benchmarks remain free without limits.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-[11px] font-semibold uppercase tracking-[0.18em] text-chalk-muted">
            <Link href="/" className="transition hover:text-mint">
              Index
            </Link>
            <Link
              href="/games/reaction-time"
              className="transition hover:text-mint"
            >
              01 Reflex
            </Link>
            <Link
              href="/games/number-memory"
              className="transition hover:text-mint"
            >
              02 Digits
            </Link>
            <Link
              href="/games/visual-memory"
              className="transition hover:text-mint"
            >
              03 Spatial
            </Link>
            <Link href="/dashboard" className="transition hover:text-mint">
              Logbook
            </Link>
            <Link href="/pricing" className="transition hover:text-mint">
              Pricing
            </Link>
          </div>
        </div>

        {/* Quiet Lab Controls */}
        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/[0.07] pt-6 font-mono text-[11px] text-chalk-subtle sm:flex-row sm:items-center">
          <div>
            SANDBOX CONTROLS // Local persistence active + 16-week historical
            seed
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {todaysOfficialCount > 0 && (
              <button
                type="button"
                onClick={handleResetToday}
                className="inline-flex items-center gap-1.5 rounded-full border border-mint/40 px-3 py-1 text-[11px] text-mint transition hover:bg-mint hover:text-onyx"
              >
                <RotateCcw className="h-3 w-3" />
                Reset Today&apos;s Official
              </button>
            )}
            <button
              type="button"
              onClick={handleResetAll}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1 text-[11px] text-chalk-muted transition hover:border-white/35 hover:text-chalk"
            >
              <RotateCcw className="h-3 w-3" />
              Re-seed Archive
            </button>
          </div>
        </div>

        {toast && (
          <div className="mt-4 rounded-xl border border-mint/30 bg-mint/10 px-4 py-2.5 text-center font-mono text-xs text-mint">
            {toast}
          </div>
        )}
      </div>
    </footer>
  );
}
