"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Crown,
  Flame,
  LineChart,
  Sparkles,
  X,
  Dumbbell,
  Brain,
  ShieldCheck,
} from "lucide-react";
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
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeUpgradeModal}
            className="fixed inset-0 bg-ink/45 backdrop-blur-md"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            className="relative z-10 w-full max-w-xl overflow-hidden rounded-3xl border border-white/80 bg-white shadow-2xl"
          >
            {/* Electric top banner */}
            <div className="relative overflow-hidden bg-gradient-to-br from-electric-purple via-electric-pink to-electric-orange px-6 py-7 text-white sm:px-8">
              <button
                type="button"
                aria-label="Close modal"
                onClick={closeUpgradeModal}
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-sm transition hover:bg-white/30"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-wider backdrop-blur-sm">
                <Crown className="h-3.5 w-3.5" />
                SharpR Pro · {upgradeModalSource}
              </div>

              <h2 className="mt-3 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                Own your full cognitive trajectory.
              </h2>
              <p className="mt-1.5 text-sm text-white/90">
                Games &amp; unlimited practice are{" "}
                <strong className="underline decoration-white/60">
                  always 100% free
                </strong>
                . Upgrade to unlock lifetime history, deep trend analytics, and
                streak shields.
              </p>
            </div>

            <div className="p-6 sm:p-8">
              {/* Plan Selector */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedPlan("monthly")}
                  className={cn(
                    "relative rounded-2xl border-2 p-4 text-left transition",
                    selectedPlan === "monthly"
                      ? "border-electric-purple bg-purple-50/60 shadow-sm"
                      : "border-purple-100 bg-white hover:border-purple-200"
                  )}
                >
                  <div className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                    Monthly
                  </div>
                  <div className="mt-1 flex items-baseline gap-1">
                    <span className="font-display text-3xl font-bold text-ink">
                      $6
                    </span>
                    <span className="text-xs font-semibold text-ink-muted">
                      / month
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-ink-subtle">
                    Cancel anytime
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedPlan("lifetime")}
                  className={cn(
                    "relative rounded-2xl border-2 p-4 text-left transition",
                    selectedPlan === "lifetime"
                      ? "border-electric-pink bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 shadow-sm"
                      : "border-purple-100 bg-white hover:border-purple-200"
                  )}
                >
                  <span className="absolute -top-2.5 right-3 rounded-full bg-gradient-to-r from-electric-pink to-electric-orange px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white shadow-sm">
                    Best Value
                  </span>
                  <div className="text-xs font-bold uppercase tracking-wider text-electric-pink">
                    Lifetime Unlock
                  </div>
                  <div className="mt-1 flex items-baseline gap-1">
                    <span className="font-display text-3xl font-bold text-ink">
                      $25
                    </span>
                    <span className="text-xs font-semibold text-ink-muted">
                      one-time
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-ink-subtle">
                    Pay once, sharp forever
                  </div>
                </button>
              </div>

              {/* Feature Grid */}
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {[
                  {
                    icon: LineChart,
                    title: "Unlimited History",
                    desc: "90-day, 1-year & all-time domain trends beyond 7 days.",
                  },
                  {
                    icon: Flame,
                    title: "Streak Protection",
                    desc: "2 automatic freeze shields/mo so life never wipes a streak.",
                  },
                  {
                    icon: Dumbbell,
                    title: "Weekly Workout Plans",
                    desc: "Targeted training blocks calibrated to your weakest pillar.",
                  },
                  {
                    icon: Brain,
                    title: "Advanced Pro Labs",
                    desc: "Early access to Dual N-Back, Chimp Test & Stroop Speed.",
                  },
                ].map((feat) => {
                  const Icon = feat.icon;
                  return (
                    <div
                      key={feat.title}
                      className="flex items-start gap-3 rounded-xl bg-purple-50/50 p-3"
                    >
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-electric-purple to-electric-pink text-white">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-ink">
                          {feat.title}
                        </div>
                        <div className="mt-0.5 text-[11px] leading-snug text-ink-muted">
                          {feat.desc}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Actions */}
              <div className="mt-6 flex flex-col gap-2.5">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleDemoToggle}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-electric-purple via-electric-pink to-electric-orange px-6 py-3.5 font-display text-base font-bold text-white shadow-glow-pink"
                >
                  <Sparkles className="h-4 w-4" />
                  {state.proPreviewUnlocked
                    ? "Re-Lock Pro Gate (Return to Free View)"
                    : selectedPlan === "lifetime"
                      ? "Unlock Pro Lifetime — $25 (Preview in Demo)"
                      : "Start SharpR Pro — $6/mo (Preview in Demo)"}
                </motion.button>

                <div className="flex items-center justify-between pt-1 text-xs text-ink-muted">
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                    Prototype mode — no real charge
                  </span>
                  <Link
                    href="/pricing"
                    onClick={closeUpgradeModal}
                    className="font-bold text-electric-purple hover:underline"
                  >
                    Compare full plans →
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
