"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Flame, LogOut, ShieldCheck } from "lucide-react";
import { useSharpR } from "@/context/SharpRContext";
import { formatRawScore, GAMES } from "@/lib/scoring";

export default function AccountPage() {
  const router = useRouter();
  const {
    isHydrated,
    cloudUser,
    cloudSyncStatus,
    signOutCloud,
    currentStreak,
    bestStreak,
    displayBrainScore,
    state,
  } = useSharpR();

  const provider =
    cloudUser?.app_metadata?.provider === "google" ? "Google OAuth" : "Email OTP";

  return (
    <div className="mx-auto max-w-3xl px-4 pb-16 pt-8 sm:px-6 sm:pt-12">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-chalk-muted transition hover:text-mint"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Dashboard</span>
      </Link>

      <div className="mt-5 rounded-3xl border border-white/15 bg-onyx-surface p-6 shadow-panel sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-mint">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Protected Account</span>
            </div>
            <h1 className="mt-2 font-sans text-3xl font-bold tracking-tight text-white">
              Your Profile &amp; Sync
            </h1>
            <p className="mt-1 text-sm text-chalk-muted">
              {cloudUser?.email ?? "Loading account..."}
            </p>
          </div>

          <button
            type="button"
            onClick={async () => {
              await signOutCloud();
              router.replace("/");
              router.refresh();
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-2.5 text-xs font-semibold text-chalk transition hover:border-signal-crimson/60 hover:text-signal-crimson"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>

        {/* Session & Sync Status */}
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-onyx p-4">
            <div className="font-mono text-[10px] uppercase tracking-wider text-chalk-subtle">
              Auth Method
            </div>
            <div className="mt-1.5 text-sm font-semibold text-chalk">
              {provider}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-onyx p-4">
            <div className="font-mono text-[10px] uppercase tracking-wider text-chalk-subtle">
              Cloud Sync
            </div>
            <div className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold text-mint">
              <Check className="h-4 w-4" />
              <span>
                {cloudSyncStatus === "syncing"
                  ? "Syncing..."
                  : cloudSyncStatus === "error"
                    ? "Retry pending"
                    : "Active"}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-onyx p-4">
            <div className="font-mono text-[10px] uppercase tracking-wider text-chalk-subtle">
              Brain Score &amp; Streak
            </div>
            <div className="mt-1.5 flex items-center gap-3 text-sm font-semibold text-white">
              <span>{isHydrated ? displayBrainScore : 0} pts</span>
              <span className="inline-flex items-center gap-1 text-mint">
                <Flame className="h-3.5 w-3.5 fill-mint" />
                {isHydrated ? currentStreak : 0}d (best {isHydrated ? bestStreak : 0}d)
              </span>
            </div>
          </div>
        </div>

        {/* Personal Bests Summary */}
        <div className="mt-7">
          <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-chalk-muted">
            Synced Personal Bests
          </h2>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {GAMES.map((game) => {
              const pb = isHydrated ? state.personalBests[game.id] : null;
              return (
                <Link
                  key={game.id}
                  href={game.route}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-onyx px-4 py-3 text-xs transition hover:border-mint/45"
                >
                  <span className="font-semibold text-chalk">{game.name}</span>
                  <span className="font-mono font-bold text-mint">
                    {pb ? formatRawScore(game.id, pb.rawValue) : "—"}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
