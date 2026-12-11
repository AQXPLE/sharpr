"use client";

import React, { useState } from "react";
import Link from "next/link";
import { RotateCcw, Zap, Sparkles } from "lucide-react";
import { useSharpR } from "@/context/SharpRContext";

export function Footer() {
  const { resetTodayOfficialRuns, resetAllDemoData, todaysOfficialCount } =
    useSharpR();
  const [toast, setToast] = useState<string | null>(null);

  const handleResetToday = () => {
    resetTodayOfficialRuns();
    setToast("Today's 3 official daily attempts are fresh & ready again!");
    setTimeout(() => setToast(null), 3000);
  };

  const handleResetAll = () => {
    resetAllDemoData();
    setToast("Demo history & personal bests reset to seeded state!");
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <footer className="mt-20 border-t border-purple-200/50 bg-white/60 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-electric-purple via-electric-pink to-electric-orange text-white">
                <Zap className="h-3.5 w-3.5 fill-white" />
              </div>
              <span className="font-display text-lg font-bold text-ink">
                SharpR
              </span>
              <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-[11px] font-bold text-electric-purple">
                Prototype
              </span>
            </div>
            <p className="mt-1.5 text-sm text-ink-muted">
              Compete against yesterday&apos;s you. Core brain games are free forever.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm font-semibold text-ink-muted">
            <Link href="/" className="hover:text-electric-purple">
              Home
            </Link>
            <Link
              href="/games/reaction-time"
              className="hover:text-electric-purple"
            >
              Reaction Time
            </Link>
            <Link
              href="/games/number-memory"
              className="hover:text-electric-purple"
            >
              Number Memory
            </Link>
            <Link
              href="/games/visual-memory"
              className="hover:text-electric-purple"
            >
              Visual Memory
            </Link>
            <Link href="/dashboard" className="hover:text-electric-purple">
              Dashboard
            </Link>
            <Link href="/pricing" className="hover:text-electric-purple">
              Pricing
            </Link>
          </div>
        </div>

        {/* Prototype Demo Controls Bar */}
        <div className="mt-8 flex flex-col items-start justify-between gap-3 rounded-2xl border border-purple-200/60 bg-purple-50/50 px-4 py-3 text-xs text-ink-muted sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-electric-purple" />
            <span>
              <strong>Prototype Demo Controls:</strong> All data lives in{" "}
              <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] text-electric-purple">
                localStorage
              </code>{" "}
              (seeded with 16 weeks of training history).
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {todaysOfficialCount > 0 && (
              <button
                type="button"
                onClick={handleResetToday}
                className="inline-flex items-center gap-1.5 rounded-lg border border-purple-200 bg-white px-2.5 py-1.5 font-bold text-electric-purple shadow-sm transition hover:bg-purple-50"
              >
                <RotateCcw className="h-3 w-3" />
                Replay Today&apos;s Official Runs
              </button>
            )}
            <button
              type="button"
              onClick={handleResetAll}
              className="inline-flex items-center gap-1.5 rounded-lg border border-purple-200/80 bg-white/80 px-2.5 py-1.5 font-semibold text-ink-muted transition hover:bg-white hover:text-ink"
            >
              <RotateCcw className="h-3 w-3" />
              Reset Seeded Demo
            </button>
          </div>
        </div>

        {toast && (
          <div className="mt-3 rounded-xl bg-gradient-to-r from-electric-purple to-electric-pink px-4 py-2 text-center text-xs font-bold text-white shadow-md">
            {toast}
          </div>
        )}
      </div>
    </footer>
  );
}
