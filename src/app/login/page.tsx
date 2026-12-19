"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AuthMode, AuthPanel } from "@/components/auth/AuthPanel";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/dashboard";
  const callbackErr = searchParams.get("error");
  const initialMode: AuthMode =
    searchParams.get("mode") === "signup" ? "signup" : "login";

  const [mode, setMode] = useState<AuthMode>(initialMode);

  return (
    <div className="mx-auto max-w-md px-4 pb-16 pt-10 sm:px-6 sm:pt-16">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-chalk-muted transition hover:text-mint"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Home</span>
      </Link>

      <div className="mt-5 overflow-hidden rounded-3xl border border-white/15 bg-onyx-surface shadow-panel">
        <div className="border-b border-white/10 bg-gradient-to-br from-indigo-electric/40 via-onyx-surface to-onyx px-6 py-7">
          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-mint">
            Daily Benchmark Account
          </div>
          <h1 className="mt-2 font-sans text-3xl font-bold tracking-tight text-white">
            {mode === "signup" ? "Create your account" : "Log in to Daily Benchmark"}
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-chalk-muted sm:text-sm">
            {mode === "signup"
              ? "Start clean and track your real daily Brain Score, streaks, and personal bests across devices."
              : "Use Google or a 6-digit email verification code to access your synced Brain Score and streaks."}
          </p>
        </div>

        <div className="p-6">
          {callbackErr && (
            <div className="mb-4 rounded-xl border border-signal-crimson/40 bg-signal-crimson/10 px-3.5 py-2.5 text-xs text-signal-crimson">
              Sign-in could not be completed. Please try again.
            </div>
          )}

          <AuthPanel
            mode={mode}
            onModeChange={setMode}
            redirectTo={nextPath}
            onSuccess={() => router.push(nextPath)}
          />
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-16 text-center font-mono text-xs text-chalk-muted">
          Loading sign-in...
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
