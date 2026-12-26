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
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeAuthModal}
            className="fixed inset-0 bg-space/80 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            className="relative z-10 w-full max-w-md overflow-hidden rounded-[28px] border border-mellow/12 bg-space-elevated text-mellow shadow-carousel"
          >
            <div className="relative border-b border-mellow/10 bg-space px-6 py-6">
              <button
                type="button"
                aria-label="Close auth modal"
                onClick={closeAuthModal}
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-mellow/15 bg-space-elevated text-mellow transition hover:border-signal hover:text-signal"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-signal">
                Daily Benchmark Account
              </div>

              <h2 className="mt-1.5 font-archivo text-2xl tracking-tight text-mellow">
                {cloudUser
                  ? "Your logbook is synced"
                  : authModalMode === "signup"
                    ? "Create your account"
                    : "Welcome back"}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-mid">
                {authModalMode === "signup"
                  ? "Start fresh at Day 0. Every game is free. Save your real Brain Score, streaks, and personal bests across devices."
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
