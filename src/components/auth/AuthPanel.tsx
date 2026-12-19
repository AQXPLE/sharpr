"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Check, Loader2, LogOut, Mail } from "lucide-react";
import { useSharpR } from "@/context/SharpRContext";
import {
  getSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

export type AuthMode = "login" | "signup";

interface AuthPanelProps {
  mode?: AuthMode;
  onModeChange?: (mode: AuthMode) => void;
  redirectTo?: string;
  onSuccess?: () => void;
}

export function AuthPanel({
  mode: controlledMode,
  onModeChange,
  redirectTo = "/dashboard",
  onSuccess,
}: AuthPanelProps) {
  const router = useRouter();
  const { cloudUser, cloudSyncStatus, signOutCloud } = useSharpR();
  const otpInputRef = useRef<HTMLInputElement | null>(null);

  const [internalMode, setInternalMode] = useState<AuthMode>(
    controlledMode ?? "login"
  );
  const mode = controlledMode ?? internalMode;

  const setMode = (nextMode: AuthMode) => {
    setInternalMode(nextMode);
    onModeChange?.(nextMode);
    setStep("email");
    setErrorMsg(null);
    setInfoMsg(null);
  };

  useEffect(() => {
    if (controlledMode) {
      setInternalMode(controlledMode);
    }
  }, [controlledMode]);

  const [step, setStep] = useState<"email" | "verify">("email");
  const [email, setEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [loadingGoogle, setLoadingGoogle] = useState(false);
  const [loadingEmail, setLoadingEmail] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [suggestSignup, setSuggestSignup] = useState(false);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  useEffect(() => {
    if (step === "verify") {
      otpInputRef.current?.focus();
    }
  }, [step]);

  const handleGoogleSignIn = async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    setLoadingGoogle(true);
    setErrorMsg(null);
    setSuggestSignup(false);
    setInfoMsg(null);

    const callbackUrl = `${window.location.origin}/auth/callback?next=${encodeURIComponent(
      redirectTo
    )}`;

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: callbackUrl,
        // Always show Google's account chooser so users with multiple Gmails can pick
        queryParams: {
          prompt: "select_account",
        },
      },
    });

    if (error) {
      setErrorMsg(error.message);
      setLoadingGoogle(false);
    }
  };

  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    const cleanEmail = email.trim();
    if (!cleanEmail) return;

    setLoadingEmail(true);
    setErrorMsg(null);
    setSuggestSignup(false);
    setInfoMsg(null);

    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: cleanEmail,
          mode,
          redirectTo,
        }),
      });

      const payload = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        code?: string;
      };

      if (!res.ok) {
        if (payload.code === "no_account") {
          setErrorMsg(
            payload.error || "No Daily Benchmark account found for that email yet."
          );
          setSuggestSignup(true);
        } else {
          setErrorMsg(
            payload.error || "Could not send verification code. Please try again."
          );
        }
      } else {
        setStep("verify");
        setOtpCode("");
        setResendCooldown(30);
        setInfoMsg(
          `Sent to ${cleanEmail}. Enter the 6-digit code below (or click the sign-in link in the email).`
        );
      }
    } catch {
      setErrorMsg(
        "Could not reach the server. Check your connection and try again."
      );
    } finally {
      setLoadingEmail(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();

    const cleanToken = otpCode.replace(/\s+/g, "").trim();
    if (cleanToken.length < 6) {
      setErrorMsg("Enter the 6-digit code from your inbox.");
      return;
    }

    setLoadingEmail(true);
    setErrorMsg(null);
    setInfoMsg(null);

    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          token: cleanToken,
        }),
      });

      const payload = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!res.ok) {
        setErrorMsg(payload.error || "Invalid or expired code. Please try again.");
      } else {
        // Hydrate client session from the newly set server auth cookies
        const supabase = getSupabaseBrowserClient();
        if (supabase) {
          await supabase.auth.getSession();
        }
        router.refresh();
        onSuccess?.();
      }
    } catch {
      setErrorMsg(
        "Could not verify the code right now. Please try again."
      );
    } finally {
      setLoadingEmail(false);
    }
  };

  if (!isSupabaseConfigured) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 font-mono text-xs text-chalk-muted">
        Supabase environment variables aren&apos;t set in this environment.
        Local storage remains active.
      </div>
    );
  }

  if (cloudUser) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3 rounded-2xl border border-mint/30 bg-mint/10 p-4">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-mint text-onyx">
            <Check className="h-4 w-4 stroke-[2.5]" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate font-mono text-xs font-semibold text-chalk">
              {cloudUser.email}
            </div>
            <div className="text-[11px] text-mint">
              {cloudSyncStatus === "syncing"
                ? "Syncing latest runs..."
                : cloudSyncStatus === "error"
                  ? "Connected (sync retry pending)"
                  : "Signed in · Cloud sync active"}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <Link
            href="/account"
            onClick={onSuccess}
            className="flex items-center justify-center rounded-xl border border-white/20 py-3 text-xs font-semibold text-chalk transition hover:border-mint hover:text-mint"
          >
            Account &amp; Data
          </Link>

          <button
            type="button"
            onClick={async () => {
              await signOutCloud();
              router.refresh();
              if (onSuccess) onSuccess();
            }}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-white/15 py-3 text-xs font-semibold text-chalk-muted transition hover:border-signal-crimson/50 hover:text-signal-crimson"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Log in / Sign up Switcher */}
      <div className="grid grid-cols-2 rounded-xl border border-white/10 bg-onyx p-1">
        {(
          [
            { id: "login", label: "Log in" },
            { id: "signup", label: "Sign up" },
          ] as const
        ).map((tab) => {
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              className={cn(
                "rounded-lg py-2 text-xs font-semibold transition",
                active
                  ? "bg-indigo-electric text-white shadow-sm"
                  : "text-chalk-muted hover:text-chalk"
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Google OAuth Button (always prompts account selection) */}
      <motion.button
        type="button"
        disabled={loadingGoogle || loadingEmail}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        onClick={handleGoogleSignIn}
        className="flex w-full items-center justify-center gap-3 rounded-xl border border-white/20 bg-white px-5 py-3.5 text-sm font-semibold text-[#111118] transition hover:bg-chalk disabled:opacity-60"
      >
        {loadingGoogle ? (
          <Loader2 className="h-4 w-4 animate-spin text-[#111118]" />
        ) : (
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-4 w-4 shrink-0"
          >
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
            />
            <path
              fill="#34A853"
              d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"
            />
            <path
              fill="#EA4335"
              d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
            />
          </svg>
        )}
        <span>
          {mode === "signup" ? "Sign up with Google" : "Log in with Google"}
        </span>
      </motion.button>

      {/* Divider */}
      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-white/10" />
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-chalk-subtle">
          or email code
        </span>
        <div className="h-px flex-1 bg-white/10" />
      </div>

      {/* Email OTP Flow */}
      {step === "email" ? (
        <form onSubmit={handleSendOtp} className="space-y-3.5">
          <div>
            <label
              htmlFor="sharpr-auth-email"
              className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.18em] text-chalk-muted"
            >
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-chalk-subtle" />
              <input
                id="sharpr-auth-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full rounded-xl border border-white/15 bg-onyx py-3 pl-10 pr-3.5 text-sm text-chalk outline-none transition placeholder:text-chalk-subtle focus:border-mint"
              />
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-xl border border-signal-crimson/40 bg-signal-crimson/10 px-3.5 py-2.5 text-xs text-signal-crimson">
              <span>{errorMsg}</span>
              {suggestSignup && (
                <button
                  type="button"
                  onClick={() => setMode("signup")}
                  className="ml-1.5 font-semibold text-mint underline"
                >
                  Create an account →
                </button>
              )}
            </div>
          )}

          <motion.button
            type="submit"
            disabled={loadingEmail || loadingGoogle}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.985 }}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-mint px-5 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-onyx transition hover:bg-mint-bright disabled:opacity-60"
          >
            {loadingEmail ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <span>
                  {mode === "signup"
                    ? "Send Sign-Up Code"
                    : "Send Log-In Code"}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </>
            )}
          </motion.button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="space-y-3.5">
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="sharpr-auth-otp"
                className="font-mono text-[10px] uppercase tracking-[0.18em] text-chalk-muted"
              >
                6-Digit Verification Code
              </label>
              <button
                type="button"
                onClick={() => {
                  setStep("email");
                  setErrorMsg(null);
                  setInfoMsg(null);
                }}
                className="text-[11px] font-medium text-mint hover:underline"
              >
                Change email
              </button>
            </div>

            <input
              ref={otpInputRef}
              id="sharpr-auth-otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={8}
              required
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/[^0-9]/g, ""))}
              placeholder="000000"
              className="w-full rounded-xl border border-white/20 bg-onyx px-4 py-3 text-center font-mono text-2xl font-bold tracking-[0.35em] text-white outline-none transition placeholder:text-chalk-subtle focus:border-mint"
            />
          </div>

          {infoMsg && (
            <div className="rounded-xl border border-mint/35 bg-mint/10 px-3.5 py-2.5 text-xs text-mint">
              {infoMsg}
            </div>
          )}

          {errorMsg && (
            <div className="rounded-xl border border-signal-crimson/40 bg-signal-crimson/10 px-3.5 py-2.5 text-xs text-signal-crimson">
              {errorMsg}
            </div>
          )}

          <motion.button
            type="submit"
            disabled={loadingEmail || otpCode.length < 6}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.985 }}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-mint px-5 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-onyx transition hover:bg-mint-bright disabled:opacity-50"
          >
            {loadingEmail ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <span>
                  {mode === "signup"
                    ? "Verify & Create Account"
                    : "Verify & Log In"}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </>
            )}
          </motion.button>

          <div className="text-center">
            <button
              type="button"
              disabled={resendCooldown > 0 || loadingEmail}
              onClick={() => void handleSendOtp()}
              className="font-mono text-[11px] text-chalk-muted transition hover:text-mint disabled:opacity-50"
            >
              {resendCooldown > 0
                ? `Resend code in ${resendCooldown}s`
                : "Didn't get a code? Resend"}
            </button>
          </div>
        </form>
      )}

      {/* Subtle footer toggle */}
      <div className="border-t border-white/10 pt-3.5 text-center text-xs text-chalk-muted">
        {mode === "login" ? (
          <>
            New to Daily Benchmark?{" "}
            <button
              type="button"
              onClick={() => setMode("signup")}
              className="font-semibold text-mint hover:underline"
            >
              Create an account
            </button>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <button
              type="button"
              onClick={() => setMode("login")}
              className="font-semibold text-mint hover:underline"
            >
              Log in
            </button>
          </>
        )}
      </div>
    </div>
  );
}
