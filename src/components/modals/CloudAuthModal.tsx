"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Loader2, LogOut, X } from "lucide-react";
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
          setInfoMsg("Account created & synced to cloud.");
          setTimeout(() => closeAuthModal(), 900);
        } else {
          setInfoMsg("Confirmation link sent — check your inbox to activate.");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) {
          setErrorMsg(error.message);
        } else {
          setInfoMsg("Signed in. Syncing logbook...");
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
            className="fixed inset-0 bg-black/75 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-white/15 bg-onyx-surface text-chalk shadow-indigo"
          >
            <div className="relative border-b border-white/10 bg-gradient-to-br from-indigo-electric/45 via-onyx-surface to-onyx px-6 py-7">
              <button
                type="button"
                aria-label="Close Cloud Sync modal"
                onClick={closeAuthModal}
                className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-chalk transition hover:border-mint hover:text-mint"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-mint">
                CLOUD TELEMETRY // SUPABASE
              </div>

              <h2 className="mt-2 font-display text-3xl uppercase tracking-wide text-white">
                {cloudUser ? "LOGBOOK SYNCED" : "SYNC YOUR LOGBOOK"}{" "}
                <span className="font-serif lowercase italic tracking-normal text-mint">
                  across devices.
                </span>
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-chalk-muted">
                SharpR works immediately without an account. Sign in anytime to
                mirror your daily scores, streaks, and personal records to
                Postgres.
              </p>
            </div>

            <div className="p-6">
              {!isSupabaseConfigured ? (
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 font-mono text-xs text-chalk-muted">
                  Cloud env vars not detected — local storage remains active.
                </div>
              ) : cloudUser ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 rounded-2xl border border-mint/30 bg-mint/10 p-4">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-mint text-onyx">
                      <Check className="h-4 w-4 stroke-[2.5]" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-mono text-xs font-semibold text-chalk">
                        {cloudUser.email}
                      </div>
                      <div className="text-[11px] text-mint">
                        {cloudSyncStatus === "syncing"
                          ? "Syncing latest runs..."
                          : "Connected to Supabase Cloud"}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={async () => {
                      await signOutCloud();
                      closeAuthModal();
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-white/20 py-3 text-xs font-bold uppercase tracking-[0.16em] text-chalk transition hover:border-white/40"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out (Keep Local Log)
                  </button>
                </div>
              ) : (
                <>
                  <div className="mb-5 grid grid-cols-2 gap-1 rounded-full border border-white/10 bg-onyx p-1">
                    <button
                      type="button"
                      onClick={() => {
                        setTab("signup");
                        setErrorMsg(null);
                        setInfoMsg(null);
                      }}
                      className={cn(
                        "rounded-full py-2 text-[11px] font-bold uppercase tracking-[0.15em] transition",
                        tab === "signup"
                          ? "bg-indigo-electric text-white"
                          : "text-chalk-muted hover:text-chalk"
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
                        "rounded-full py-2 text-[11px] font-bold uppercase tracking-[0.15em] transition",
                        tab === "signin"
                          ? "bg-indigo-electric text-white"
                          : "text-chalk-muted hover:text-chalk"
                      )}
                    >
                      Sign In
                    </button>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-chalk-muted">
                        Email Address
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@domain.com"
                        className="w-full rounded-xl border border-white/15 bg-onyx px-3.5 py-2.5 text-sm text-chalk outline-none transition placeholder:text-chalk-subtle focus:border-mint"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-chalk-muted">
                        Password
                      </label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Minimum 6 characters"
                        className="w-full rounded-xl border border-white/15 bg-onyx px-3.5 py-2.5 text-sm text-chalk outline-none transition placeholder:text-chalk-subtle focus:border-mint"
                      />
                    </div>

                    {errorMsg && (
                      <div className="rounded-xl border border-signal-crimson/40 bg-signal-crimson/10 px-3.5 py-2.5 text-xs text-signal-crimson">
                        {errorMsg}
                      </div>
                    )}

                    {infoMsg && (
                      <div className="rounded-xl border border-mint/40 bg-mint/10 px-3.5 py-2.5 text-xs text-mint">
                        {infoMsg}
                      </div>
                    )}

                    <motion.button
                      type="submit"
                      disabled={loading}
                      whileHover={{ scale: 1.015 }}
                      whileTap={{ scale: 0.985 }}
                      className="flex w-full items-center justify-center gap-2 rounded-full bg-mint px-6 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-onyx shadow-mint transition hover:bg-mint-bright disabled:opacity-60"
                    >
                      {loading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <>
                          <span>
                            {tab === "signup" ? "Create Account" : "Sign In"}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </>
                      )}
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
