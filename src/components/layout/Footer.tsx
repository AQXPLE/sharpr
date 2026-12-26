"use client";

import React, { useState } from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { DailyBenchmarkLockup } from "@/components/editorial/DailyBenchmarkLogo";
import { HoldToConfirm } from "@/components/lab/HoldToConfirm";
import { useSharpR } from "@/context/SharpRContext";

export function Footer() {
  const { resetTodayOfficialRuns, resetAllDemoData, todaysOfficialCount } =
    useSharpR();
  const [toast, setToast] = useState<string | null>(null);

  const handleResetToday = () => {
    resetTodayOfficialRuns();
    setToast("Today's official runs have been cleared.");
    setTimeout(() => setToast(null), 3000);
  };

  const handleResetAll = () => {
    resetAllDemoData();
    setToast("Local logbook reset to a clean slate.");
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <footer className="mt-20 border-t border-mellow/10 bg-space-elevated/70">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
          <div>
            <DailyBenchmarkLockup
              theme="dark"
              markClassName="h-8 w-8"
              textClassName="text-[23px]"
            />
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-mid">
              Measure your mind against yesterday, not against strangers. Every
              test is free with unlimited practice.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-mid">
            <Link href="/" className="transition hover:text-signal">
              Home
            </Link>
            <Link
              href="/games/reaction-time"
              className="transition hover:text-signal"
            >
              Reflex
            </Link>
            <Link
              href="/games/number-memory"
              className="transition hover:text-signal"
            >
              Numbers
            </Link>
            <Link
              href="/games/visual-memory"
              className="transition hover:text-signal"
            >
              Visual
            </Link>
            <Link
              href="/games/typing-speed"
              className="transition hover:text-signal"
            >
              Typing
            </Link>
            <Link
              href="/games/color-clash"
              className="transition hover:text-signal"
            >
              Color Clash
            </Link>
            <Link
              href="/games/speed-math"
              className="transition hover:text-signal"
            >
              Speed Math
            </Link>
            <Link href="/research" className="transition hover:text-signal">
              Research
            </Link>
            <Link href="/dashboard" className="transition hover:text-signal">
              Dashboard
            </Link>
            <Link href="/login" className="transition hover:text-signal">
              Sign in
            </Link>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-mellow/10 pt-6 font-mono text-[11px] text-mid sm:flex-row sm:items-center">
          <div>Daily Benchmark · Personal cognitive progress tracker</div>

          <div className="flex flex-wrap items-center gap-2.5">
            {todaysOfficialCount > 0 && (
              <HoldToConfirm
                label="Hold to Reset Today"
                holdingLabel="Resetting..."
                confirmedLabel="Today Cleared"
                variant="mint"
                icon={<RotateCcw className="h-3 w-3" />}
                onConfirm={handleResetToday}
              />
            )}
            <HoldToConfirm
              label="Hold to Clear Local Data"
              holdingLabel="Clearing..."
              confirmedLabel="Cleared"
              variant="subtle"
              icon={<RotateCcw className="h-3 w-3" />}
              onConfirm={handleResetAll}
            />
          </div>
        </div>

        {toast && (
          <div className="mt-4 rounded-2xl border border-signal/35 bg-signal-soft px-4 py-2.5 text-center font-mono text-xs font-medium text-signal">
            {toast}
          </div>
        )}
      </div>
    </footer>
  );
}
