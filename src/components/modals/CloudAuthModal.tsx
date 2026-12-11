"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  Cloud,
  Loader2,
  LogOut,
  Mail,
  Sparkles,
  X,
} from "lucide-react";
import { useSharpR } from "@/context/SharpRContext";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { cn } from "@/lib/utils";

export function CloudAuthModal() {
  const {
    authModalOpen,
    closeAuthModal,
    cloudUser,
    cloudSyncStatus,
    signOutCloud,
  } = useSharpR();

  const [tab, setTab] = useState<"signin" | "signup">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;

    setLoading(true);
    setErrorMsg(null);
    setInfoMsg(null);

    try {
      if (tab === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });
        if (error) {
          setErrorMsg(error.message);
        } else if (data.session) {
          setInfoMsg("Account created & synced to Supabase Cloud!");
          setTimeout(() => closeAuthModal(), 900);
        } else {
          setInfoMsg(
            "Check your inbox to confirm your email, then sign in to sync!"
          );
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) {
          setErrorMsg(error.message);
        } else {
          setInfoMsg("Signed in & syncing your Brain Score history!");
          setTimeout(() => closeAuthModal(), 700);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {authModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeAuthModal}
            className="fixed inset-0 bg-ink/45 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-white/80 bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="relative bg-gradient-to-br from-electric-purple via-electric-pink to-electric-orange px-6 py-6 text-white">
              <button
                type="button"
                aria-label="Close Cloud Sync modal"
                onClick={closeAuthModal}
                className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-white transition hover:bg-white/30"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-wider backdrop-blur-sm">
                <Cloud className="h-3.5 w-3.5" />
                Supabase Cloud Sync
              </div>

              <h2 className="mt-3 font-display text-2xl font-bold">
                {cloudUser
                  ? "Your Brain Scores are backed up."
                  : "Save your progress in the cloud."}
              </h2>
              <p className="mt-1 text-xs font-medium text-white/90">
                Gameplay works without signing in. Connect an account anytime to
                sync daily Brain Scores, streaks &amp; Personal Bests across
                devices.
              </p>
            </div>

            <div className="p-6">
              {!isSupabaseConfigured ? (
                <div className="rounded-2xl bg-amber-50 p-4 text-xs font-semibold text-amber-900">
                  Supabase environment variables aren&apos;t set in this
                  environment yet. Local storage remains fully active.
                </div>
              ) : cloudUser ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4">
                    <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-bold text-ink">
                        {cloudUser.email}
                      </div>
                      <div className="text-xs font-semibold text-emerald-700">
                        {cloudSyncStatus === "syncing"
                          ? "Syncing latest scores..."
                          : "Live sync active with Supabase Postgres"}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={async () => {
                      await signOutCloud();
                      closeAuthModal();
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl border border-purple-200 bg-white px-5 py-3 font-display text-sm font-bold text-ink transition hover:bg-purple-50"
                  >
                    <LogOut className="h-4 w-4 text-ink-muted" />
                    Sign Out (Keep Local Data)
                  </button>
                </div>
              ) : (
                <>
                  {/* Tabs */}
                  <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl bg-purple-950/[0.05] p-1">
                    <button
                      type="button"
                      onClick={() => {
                        setTab("signup");
                        setErrorMsg(null);
                        setInfoMsg(null);
                      }}
                      className={cn(
                        "rounded-lg py-2 text-xs font-extrabold transition",
                        tab === "signup"
                          ? "bg-white text-ink shadow-sm"
                          : "text-ink-muted hover:text-ink"
                      )}
                    >
                      Create Account
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTab("signin");
                        setErrorMsg(null);
                        setInfoMsg(null);
                      }}
                      className={cn(
                        "rounded-lg py-2 text-xs font-extrabold transition",
                        tab === "signin"
                          ? "bg-white text-ink shadow-sm"
                          : "text-ink-muted hover:text-ink"
                      )}
                    >
                      Sign In
                    </button>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-3.5">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-ink">
                        Email
                      </label>
                      <div className="relative">
                        <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="w-full rounded-xl border border-purple-200 bg-purple-50/30 py-2.5 pl-10 pr-3.5 text-sm font-medium text-ink outline-none transition focus:border-electric-purple focus:bg-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-ink">
                        Password
                      </label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="At least 6 characters"
                        className="w-full rounded-xl border border-purple-200 bg-purple-50/30 px-3.5 py-2.5 text-sm font-medium text-ink outline-none transition focus:border-electric-purple focus:bg-white"
                      />
                    </div>

                    {errorMsg && (
                      <div className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-700">
                        {errorMsg}
                      </div>
                    )}

                    {infoMsg && (
                      <div className="rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-bold text-emerald-800">
                        {infoMsg}
                      </div>
                    )}

                    <motion.button
                      type="submit"
                      disabled={loading}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.98 }}
                      className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-electric-purple via-electric-pink to-electric-orange px-6 py-3.5 font-display text-sm font-bold text-white shadow-glow-pink disabled:opacity-60"
                    >
                      {loading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Sparkles className="h-4 w-4" />
                      )}
                      <span>
                        {tab === "signup"
                          ? "Create Free Cloud Account"
                          : "Sign In & Sync Progress"}
                      </span>
                    </motion.button>
                  </form>
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
