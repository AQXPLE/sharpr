"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Flame, LogOut, ShieldCheck } from "lucide-react";
import { useSharpR } from "@/context/SharpRContext";
import { GameDoodleIcon } from "@/components/editorial/GameDoodleIcon";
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
    cloudUser?.app_metadata?.provider === "google"
      ? "Google OAuth"
      : "Email OTP";

  return (
    <div className="mx-auto max-w-3xl px-4 pb-16 pt-8 sm:px-6 sm:pt-12">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-mid transition hover:text-signal"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Dashboard</span>
      </Link>

      <div className="mt-5 rounded-[28px] border border-mellow/12 bg-space-elevated p-6 shadow-card sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-mellow/10 pb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-signal">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Protected Account</span>
            </div>
            <h1 className="mt-2 font-archivo text-3xl tracking-tight text-mellow">
              Your Profile &amp; Sync
            </h1>
            <p className="mt-1 text-sm text-mid">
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
            className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-mellow/20 px-4 py-2 text-xs font-semibold text-mellow transition hover:border-signal hover:text-signal"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>

        {/* Session & Sync Status */}
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-mellow/10 bg-space p-4">
            <div className="font-mono text-[10px] uppercase tracking-wider text-mid">
              Auth Method
            </div>
            <div className="mt-1.5 text-sm font-semibold text-mellow">
              {provider}
            </div>
          </div>

          <div className="rounded-2xl border border-mellow/10 bg-space p-4">
            <div className="font-mono text-[10px] uppercase tracking-wider text-mid">
              Cloud Sync
            </div>
            <div className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold text-signal">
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

          <div className="rounded-2xl border border-mellow/10 bg-space p-4">
            <div className="font-mono text-[10px] uppercase tracking-wider text-mid">
              Brain Score &amp; Streak
            </div>
            <div className="mt-1.5 flex items-center gap-3 text-sm font-semibold text-mellow">
              <span>{isHydrated ? displayBrainScore : 0} pts</span>
              <span className="inline-flex items-center gap-1 text-signal">
                <Flame className="h-3.5 w-3.5 fill-signal" />
                {isHydrated ? currentStreak : 0}d (best{" "}
                {isHydrated ? bestStreak : 0}d)
              </span>
            </div>
          </div>
        </div>

        {/* Personal Bests Summary */}
        <div className="mt-7">
          <h2 className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-mid">
            Synced Personal Bests
          </h2>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {GAMES.map((game) => {
              const pb = isHydrated ? state.personalBests[game.id] : null;
              return (
                <Link
                  key={game.id}
                  href={game.route}
                  className="flex items-center justify-between rounded-2xl border border-mellow/10 bg-space px-4 py-3 text-xs transition hover:border-signal/50"
                >
                  <span className="flex items-center gap-2.5 font-semibold text-mellow">
                    <GameDoodleIcon gameId={game.id} className="h-7 w-7" />
                    <span>{game.name}</span>
                  </span>
                  <span className="font-mono font-bold text-signal">
                    {pb ? formatRawScore(game.id, pb.rawValue) : "--"}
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
