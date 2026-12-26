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
    <div className="mx-auto max-w-md px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-mid transition hover:text-signal"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Home</span>
      </Link>

      <div className="mt-5 overflow-hidden rounded-[28px] border border-mellow/12 bg-space-elevated shadow-card">
        <div className="border-b border-mellow/10 bg-space px-6 py-7">
          <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-signal">
            Daily Benchmark Account
          </div>
          <h1 className="mt-2 font-archivo text-2xl tracking-tight text-mellow sm:text-3xl">
            {mode === "signup"
              ? "Create your account"
              : "Log in to Daily Benchmark"}
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-mid sm:text-sm">
            {mode === "signup"
              ? "Start clean and track your real daily Brain Score, streaks, and personal bests across devices."
              : "Use Google or a 6-digit email verification code to access your synced Brain Score and streaks."}
          </p>
        </div>

        <div className="p-6">
          {callbackErr && (
            <div className="mb-4 rounded-xl border border-signal/40 bg-signal-soft px-3.5 py-2.5 text-xs text-signal">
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
        <div className="mx-auto max-w-md px-4 py-16 text-center font-mono text-xs text-mid">
          Loading sign-in...
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
