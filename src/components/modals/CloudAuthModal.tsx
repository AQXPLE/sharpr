"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useSharpR } from "@/context/SharpRContext";
import { AuthPanel } from "@/components/auth/AuthPanel";

export function CloudAuthModal() {
  const {
    authModalOpen,
    authModalMode,
    setAuthModalMode,
    closeAuthModal,
    cloudUser,
  } = useSharpR();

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
            <div className="relative border-b border-white/10 bg-gradient-to-br from-indigo-electric/45 via-onyx-surface to-onyx px-6 py-6">
              <button
                type="button"
                aria-label="Close auth modal"
                onClick={closeAuthModal}
                className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-chalk transition hover:border-mint hover:text-mint"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-mint">
                SharpR Account
              </div>

              <h2 className="mt-2 font-sans text-2xl font-bold tracking-tight text-white">
                {cloudUser
                  ? "Your logbook is synced"
                  : authModalMode === "signup"
                    ? "Create your SharpR account"
                    : "Welcome back to SharpR"}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-chalk-muted">
                {authModalMode === "signup"
                  ? "Start fresh at Day 0. Every game is free—save your real Brain Score, streaks, and personal bests across devices."
                  : "Log in with Google or a 6-digit email code to pick up right where you left off."}
              </p>
            </div>

            <div className="p-6">
              <AuthPanel
                mode={authModalMode}
                onModeChange={setAuthModalMode}
                onSuccess={closeAuthModal}
              />
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
