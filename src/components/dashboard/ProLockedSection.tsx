"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Lock } from "lucide-react";
import { useSharpR } from "@/context/SharpRContext";
import { cn } from "@/lib/utils";

const PRO_MODULES = [
  {
    code: "01 // LONG ARCHIVE",
    title: "Full History Beyond 7 Days",
    desc: "Compare 90-day, 1-year, and lifetime trajectories across Reflex, Digits, and Spatial Recall—including peak time-of-day sharpness.",
    metric: "+24.2% REFLEX GAIN SINCE OCT",
  },
  {
    code: "02 // STREAK PROTECTION",
    title: "Automatic Streak Freeze Shields",
    desc: "Two monthly auto-arm shields absorb travel or rest days without resetting your chain or skewing your composite curve.",
    metric: "2 SHIELDS ARMED // AUTO-PROTECT",
  },
  {
    code: "03 // ADAPTIVE BLOCKS",
    title: "Weekly Workout Plans",
    desc: "Focused weekly blocks calibrated to your lowest-scoring cognitive pillar to pull your baseline steadily higher.",
    metric: "WEEK 07 TARGET: 5×5 MATRIX",
  },
  {
    code: "04 // SPECIALIST LABS",
    title: "Upcoming Advanced Games",
    desc: "Full access to Dual N-Back, Chimp Working Memory, Verbal Fluency Sprint, and Stroop Interference as they ship.",
    metric: "4 PRO LABS // EARLY ACCESS",
  },
];

export function ProLockedSection() {
  const { openUpgradeModal, state, toggleProPreview } = useSharpR();
  const isUnlockedPreview = state.proPreviewUnlocked;

  return (
    <section className="relative overflow-hidden rounded-3xl border border-indigo-electric/45 bg-onyx-surface p-6 shadow-indigo-soft sm:p-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
        <div>
          <div className="inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-mint">
            <span className="rounded-full bg-indigo-electric px-2.5 py-0.5 text-white">
              PRO
            </span>
            <span>LONG-HORIZON ANALYTICS &amp; PROTECTION</span>
          </div>
          <h2 className="mt-2 font-display text-3xl uppercase tracking-wide text-white">
            THE ARCHIVE{" "}
            <span className="font-serif lowercase italic tracking-normal text-mint">
              vault.
            </span>
          </h2>
        </div>

        {isUnlockedPreview && (
          <button
            type="button"
            onClick={() => toggleProPreview()}
            className="rounded-full border border-white/20 px-4 py-1.5 font-mono text-[11px] uppercase tracking-wider text-chalk-muted transition hover:border-mint hover:text-mint"
          >
            Re-lock Free View
          </button>
        )}
      </div>

      {/* Preview Modules Grid (Blurred when gated) */}
      <div className="relative mt-6">
        <div
          className={cn(
            "grid gap-4 transition duration-300 sm:grid-cols-2",
            !isUnlockedPreview &&
              "pointer-events-none select-none opacity-75 blur-[6px]"
          )}
        >
          {PRO_MODULES.map((mod) => (
            <div
              key={mod.code}
              className="rounded-2xl border border-white/10 bg-onyx p-5"
            >
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-mint">
                {mod.code}
              </div>
              <h3 className="mt-2 font-display text-2xl uppercase tracking-wide text-white">
                {mod.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-chalk-muted">
                {mod.desc}
              </p>
              <div className="mt-4 border-t border-white/10 pt-3 font-mono text-[10px] uppercase tracking-widest text-indigo-glow">
                {mod.metric}
              </div>
            </div>
          ))}
        </div>

        {/* Frosted Dark Gate Overlay */}
        {!isUnlockedPreview && (
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="max-w-md rounded-3xl border border-white/15 bg-onyx/90 p-7 text-center shadow-indigo backdrop-blur-xl"
            >
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-mint/40 bg-indigo-electric/25 text-mint">
                <Lock className="h-4 w-4" />
              </div>

              <div className="mt-3 font-mono text-[10px] uppercase tracking-[0.24em] text-mint">
                SHARPR PRO
              </div>

              <h3 className="mt-2 font-display text-3xl uppercase tracking-wide text-white">
                UNLOCK FULL{" "}
                <span className="font-serif lowercase italic tracking-normal text-mint">
                  history.
                </span>
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-chalk-muted sm:text-sm">
                Full history beyond 7 days, Streak Protection, weekly workout
                plans, and upcoming advanced games—for{" "}
                <strong className="text-chalk">$6/mo</strong> or{" "}
                <strong className="text-mint">$25 lifetime</strong>.
              </p>

              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => openUpgradeModal("Dashboard Pro Gate")}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-mint px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-onyx shadow-mint"
                >
                  <span>Upgrade</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </motion.button>

                <Link
                  href="/pricing"
                  className="inline-flex items-center justify-center rounded-full border border-white/20 px-5 py-3 text-xs font-bold uppercase tracking-[0.16em] text-chalk transition hover:border-white/45"
                >
                  Pricing
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </section>
  );
}
