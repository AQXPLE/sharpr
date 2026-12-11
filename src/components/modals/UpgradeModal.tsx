"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, X } from "lucide-react";
import { useSharpR } from "@/context/SharpRContext";
import { fireMicroCelebration } from "@/lib/celebrate";
import { cn } from "@/lib/utils";

export function UpgradeModal() {
  const {
    upgradeModalOpen,
    upgradeModalSource,
    closeUpgradeModal,
    state,
    toggleProPreview,
  } = useSharpR();
  const [selectedPlan, setSelectedPlan] = useState<"monthly" | "lifetime">(
    "lifetime"
  );

  const handleDemoToggle = () => {
    toggleProPreview(
      selectedPlan === "lifetime" ? "pro_lifetime" : "pro_monthly"
    );
    if (!state.proPreviewUnlocked) {
      fireMicroCelebration();
    }
    closeUpgradeModal();
  };

  return (
    <AnimatePresence>
      {upgradeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeUpgradeModal}
            className="fixed inset-0 bg-black/75 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            className="relative z-10 w-full max-w-xl overflow-hidden rounded-3xl border border-white/15 bg-onyx-surface text-chalk shadow-indigo"
          >
            {/* Electric Indigo Editorial Header */}
            <div className="relative overflow-hidden border-b border-white/10 bg-gradient-to-br from-indigo-electric via-indigo-deep to-onyx px-7 py-8">
              <button
                type="button"
                aria-label="Close modal"
                onClick={closeUpgradeModal}
                className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-chalk transition hover:border-mint hover:text-mint"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="font-mono text-[10px] uppercase tracking-[0.24em] text-mint">
                SHARPR PRO // {upgradeModalSource}
              </div>

              <h2 className="mt-3 font-display text-4xl uppercase leading-[0.95] tracking-wide text-white sm:text-5xl">
                OWN YOUR LONG{" "}
                <span className="font-serif lowercase italic tracking-normal text-mint">
                  horizon.
                </span>
              </h2>
              <p className="mt-3 max-w-md text-sm text-chalk/85">
                Every benchmark and practice session is free forever. Upgrade
                only when you want multi-month trend lines, streak freeze
                shields, and specialist labs.
              </p>
            </div>

            <div className="p-7">
              {/* Plan Selector */}
              <div className="grid grid-cols-2 gap-3.5">
                <button
                  type="button"
                  onClick={() => setSelectedPlan("monthly")}
                  className={cn(
                    "rounded-2xl border p-4 text-left transition",
                    selectedPlan === "monthly"
                      ? "border-mint bg-white/[0.05]"
                      : "border-white/10 bg-white/[0.02] hover:border-white/25"
                  )}
                >
                  <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-chalk-muted">
                    Monthly Pass
                  </div>
                  <div className="mt-2 flex items-baseline gap-1.5">
                    <span className="font-display text-4xl text-chalk">$6</span>
                    <span className="font-mono text-xs text-chalk-muted">
                      / month
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-chalk-subtle">
                    Cancel any time, one click
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedPlan("lifetime")}
                  className={cn(
                    "relative rounded-2xl border p-4 text-left transition",
                    selectedPlan === "lifetime"
                      ? "border-mint bg-indigo-electric/20 shadow-[0_0_30px_-10px_rgba(136,249,192,0.3)]"
                      : "border-white/10 bg-white/[0.02] hover:border-white/25"
                  )}
                >
                  <span className="absolute -top-2.5 right-3 rounded-full bg-mint px-2.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest text-onyx">
                    Pay Once
                  </span>
                  <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-mint">
                    Lifetime Archive
                  </div>
                  <div className="mt-2 flex items-baseline gap-1.5">
                    <span className="font-display text-4xl text-chalk">$25</span>
                    <span className="font-mono text-xs text-chalk-muted">
                      one-time
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-chalk-subtle">
                    Permanent unlock, zero renewals
                  </div>
                </button>
              </div>

              {/* Hairline Editorial Feature Table */}
              <div className="mt-6 divide-y divide-white/10 border-y border-white/10 text-xs">
                {[
                  ["01 / FULL ARCHIVE", "90-day, 1-year & all-time domain curves"],
                  ["02 / STREAK SHIELDS", "2 automatic freeze days every month"],
                  ["03 / WEEKLY BLOCKS", "Targeted drills for your weakest pillar"],
                  ["04 / SPECIALIST LABS", "Dual N-Back, Chimp Matrix & Stroop"],
                ].map(([code, desc]) => (
                  <div
                    key={code}
                    className="flex items-center justify-between gap-4 py-2.5"
                  >
                    <span className="font-mono text-[11px] font-semibold tracking-wider text-mint">
                      {code}
                    </span>
                    <span className="text-right text-chalk-muted">{desc}</span>
                  </div>
                ))}
              </div>

              {/* CTA */}
              <div className="mt-6 flex flex-col gap-3">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.985 }}
                  onClick={handleDemoToggle}
                  className="flex w-full items-center justify-center gap-2.5 rounded-full bg-mint px-6 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-onyx shadow-mint transition hover:bg-mint-bright"
                >
                  <span>
                    {state.proPreviewUnlocked
                      ? "Re-lock Pro Gate (Return to Free View)"
                      : selectedPlan === "lifetime"
                        ? "Unlock Lifetime Pro — $25 (Preview)"
                        : "Start Monthly Pro — $6/mo (Preview)"}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </motion.button>

                <div className="flex items-center justify-between font-mono text-[11px] text-chalk-subtle">
                  <span>PROTOTYPE PREVIEW // NO CARD REQUIRED</span>
                  <Link
                    href="/pricing"
                    onClick={closeUpgradeModal}
                    className="text-mint hover:underline"
                  >
                    Full breakdown →
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
