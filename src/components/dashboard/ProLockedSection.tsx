"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Brain,
  Crown,
  Dumbbell,
  LineChart,
  Lock,
  Shield,
  Sparkles,
} from "lucide-react";
import { useSharpR } from "@/context/SharpRContext";
import { cn } from "@/lib/utils";

const PRO_CARDS = [
  {
    icon: LineChart,
    badge: "Unlimited History",
    title: "Full History Beyond 7 Days & Domain Curves",
    desc: "Compare 90-day, 6-month, and lifetime gains across Reflex, Digit Span, and Spatial Recall — plus peak time-of-day sharpness.",
    mockMetric: "+24.2% Reflex gain since Oct",
    gradient: "from-violet-600 to-purple-600",
  },
  {
    icon: Shield,
    badge: "Streak Protection",
    title: "Automatic Streak Freeze Shields (2 / mo)",
    desc: "Sick day or red-eye flight? Streak Shields automatically protect your hard-earned chain without diluting your Brain Score.",
    mockMetric: "2 Shields Ready · Auto-Arm Active",
    gradient: "from-orange-500 to-pink-500",
  },
  {
    icon: Dumbbell,
    badge: "Adaptive Coaching",
    title: "Personalized Weekly Workout Plans",
    desc: "AI-calibrated weekly sets that double down on your lowest-scoring cognitive pillar to lift your composite Brain Score faster.",
    mockMetric: "Week 7 Focus: Spatial 5×5 Speed",
    gradient: "from-pink-500 to-rose-500",
  },
  {
    icon: Brain,
    badge: "Pro Labs",
    title: "Advanced Cognitive Games",
    desc: "Unlock specialist labs: Dual N-Back, Chimp Working Memory, Verbal Fluency Sprint, and Stroop Interference.",
    mockMetric: "4 Pro Labs · Instant Access",
    gradient: "from-fuchsia-600 to-orange-500",
  },
];

export function ProLockedSection() {
  const { openUpgradeModal, state, toggleProPreview } = useSharpR();
  const isUnlockedPreview = state.proPreviewUnlocked;

  return (
    <section className="relative overflow-hidden rounded-[2rem] border-2 border-purple-200/80 bg-gradient-to-br from-white/90 via-purple-50/60 to-pink-50/70 p-6 shadow-card sm:p-8">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-electric-purple via-electric-pink to-electric-orange px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-white shadow-sm">
            <Crown className="h-3.5 w-3.5" />
            Pro
          </span>
          <h2 className="font-display text-2xl font-bold text-ink">
            Deep Analytics, Streak Shields &amp; Weekly Plans
          </h2>
        </div>

        {isUnlockedPreview && (
          <button
            type="button"
            onClick={() => toggleProPreview()}
            className="rounded-xl border border-purple-200 bg-white px-3 py-1.5 text-xs font-bold text-electric-purple shadow-sm hover:bg-purple-50"
          >
            Return to Locked Free View
          </button>
        )}
      </div>

      <p className="mt-1.5 max-w-2xl text-sm font-medium text-ink-muted">
        Core games remain free forever. SharpR Pro unlocks everything built to
        protect your streak and analyze long-term neuro-performance.
      </p>

      {/* Cards Container (Blurred when gated!) */}
      <div className="relative mt-6">
        <div
          className={cn(
            "grid gap-4 transition duration-300 sm:grid-cols-2",
            !isUnlockedPreview && "pointer-events-none select-none blur-[5px] opacity-80"
          )}
        >
          {PRO_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="rounded-2xl border border-white bg-white/90 p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-sm",
                      card.gradient
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-[11px] font-extrabold text-electric-purple">
                    {card.badge}
                  </span>
                </div>

                <h3 className="mt-3.5 font-display text-lg font-bold text-ink">
                  {card.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                  {card.desc}
                </p>

                <div className="mt-4 rounded-xl bg-gradient-to-r from-purple-50 to-pink-50 px-3 py-2 font-display text-xs font-bold text-electric-purple">
                  {card.mockMetric}
                </div>
              </div>
            );
          })}
        </div>

        {/* Frosted Lock Overlay when on Free tier */}
        {!isUnlockedPreview && (
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="max-w-md rounded-3xl border border-white bg-white/95 p-6 text-center shadow-2xl backdrop-blur-xl sm:p-7"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-electric-purple via-electric-pink to-electric-orange text-white shadow-glow-pink">
                <Lock className="h-5 w-5" />
              </div>

              <div className="mt-3 inline-flex items-center gap-1 rounded-full bg-purple-100 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-electric-purple">
                SharpR Pro Feature Suite
              </div>

              <h3 className="mt-2 font-display text-2xl font-bold text-ink">
                Unlock your full cognitive archive
              </h3>
              <p className="mt-1.5 text-xs font-medium leading-relaxed text-ink-muted sm:text-sm">
                Get full history beyond 7 days, automatic Streak Protection,
                weekly workout plans, and upcoming advanced games — for{" "}
                <strong className="text-ink">$6/mo</strong> or{" "}
                <strong className="text-electric-pink">$25 lifetime</strong>.
              </p>

              <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.04, y: -1 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => openUpgradeModal("Dashboard Pro Section")}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-electric-purple via-electric-pink to-electric-orange px-6 py-3 font-display text-sm font-bold text-white shadow-glow-pink"
                >
                  <Sparkles className="h-4 w-4" />
                  Upgrade to Pro
                </motion.button>

                <Link
                  href="/pricing"
                  className="inline-flex items-center justify-center rounded-2xl border border-purple-200 bg-white px-5 py-3 font-display text-sm font-bold text-ink transition hover:bg-purple-50"
                >
                  See Pricing
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </section>
  );
}
