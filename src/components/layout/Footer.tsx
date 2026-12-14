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
            <div className="flex items-center gap-2.5">
              <img
                src="/sharpr-logo.png"
                alt="SharpR logo"
                width={26}
                height={26}
                className="h-6 w-6 rounded-md border border-white/10 object-cover"
              />
              <div className="flex items-baseline">
                <span className="font-sans text-xl font-bold tracking-tight text-chalk">
                  SharpR
                </span>
                <span className="font-serif text-2xl text-mint">.</span>
              </div>
              <span className="ml-1 rounded-full border border-white/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-widest text-chalk-muted">
                Build 01
              </span>
            </div>
            <p className="mt-2 max-w-sm text-sm text-chalk-muted">
              Measured against who you were last week, never against strangers.
              Core benchmarks remain free without limits.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-chalk-muted">
            <Link href="/" className="transition hover:text-mint">
              Home
            </Link>
            <Link href="/games/reaction-time" className="transition hover:text-mint">
              Reflex
            </Link>
            <Link href="/games/number-memory" className="transition hover:text-mint">
              Numbers
            </Link>
            <Link href="/games/visual-memory" className="transition hover:text-mint">
              Visual
            </Link>
            <Link href="/games/typing-speed" className="transition hover:text-mint">
              Typing
            </Link>
            <Link href="/games/color-clash" className="transition hover:text-mint">
              Color Clash
            </Link>
            <Link href="/games/speed-math" className="transition hover:text-mint">
              Speed Math
            </Link>
            <Link href="/dashboard" className="transition hover:text-mint">
              Dashboard
            </Link>
            <Link href="/login" className="transition hover:text-mint">
              Sign in
            </Link>
          </div>
        </div>

        {/* Quiet Lab Controls */}
        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/[0.07] pt-6 font-mono text-[11px] text-chalk-subtle sm:flex-row sm:items-center">
          <div>
            Prototype Controls · Local persistence active with 16-week baseline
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
