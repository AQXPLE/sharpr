"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Check,
  Crown,
  Flame,
  Play,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { PRICING_PLANS } from "@/lib/monetization";
import { useSharpR } from "@/context/SharpRContext";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { fireMicroCelebration } from "@/lib/celebrate";
import { cn } from "@/lib/utils";

export default function PricingPage() {
  const [billing, setBilling] = useState<"monthly" | "lifetime">("lifetime");
  const { state, toggleProPreview, getNextUnplayedOfficialGameRoute } =
    useSharpR();
  const [activatedNotice, setActivatedNotice] = useState(false);

  const proPlan =
    billing === "lifetime"
      ? PRICING_PLANS.proLifetime
      : PRICING_PLANS.proMonthly;
  const playHref =
    getNextUnplayedOfficialGameRoute() ?? "/games/reaction-time";

  const handleProClick = () => {
    toggleProPreview(billing === "lifetime" ? "pro_lifetime" : "pro_monthly");
    if (!state.proPreviewUnlocked) {
      fireMicroCelebration();
      setActivatedNotice(true);
    } else {
      setActivatedNotice(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 pb-14 pt-10 sm:px-6 sm:pt-14">
      {/* Header */}
      <div className="mx-auto max-w-2xl text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 rounded-full border border-purple-200 bg-white/85 px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-electric-purple shadow-sm"
        >
          <Zap className="h-3.5 w-3.5 text-electric-pink" />
          Zero Gameplay Paywalls — Ever
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.06 }}
          className="mt-4 font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl"
        >
          Train free every day.{" "}
          <span className="bg-gradient-to-r from-electric-purple via-electric-pink to-electric-orange bg-clip-text text-transparent">
            Go Pro
          </span>{" "}
          for your lifetime curve.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12 }}
          className="mt-3 text-base font-medium text-ink-muted"
        >
          All core games, unlimited warm-ups, and today&apos;s Brain Score are
          100% free. Upgrade only when you want deep historical analytics,
          streak protection, and specialist labs.
        </motion.p>

        {/* Monthly vs Lifetime Switch */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.16 }}
          className="mt-7 inline-flex items-center gap-1 rounded-2xl border border-purple-200/80 bg-white/90 p-1.5 shadow-sm backdrop-blur-md"
        >
          <button
            type="button"
            onClick={() => setBilling("monthly")}
            className={cn(
              "relative rounded-xl px-4 py-2 text-xs font-extrabold transition sm:text-sm",
              billing === "monthly" ? "text-white" : "text-ink-muted hover:text-ink"
            )}
          >
            {billing === "monthly" && (
              <motion.span
                layoutId="pricing-billing-pill"
                transition={{ type: "spring", stiffness: 420, damping: 30 }}
                className="absolute inset-0 -z-10 rounded-xl bg-ink"
              />
            )}
            Monthly ($6/mo)
          </button>

          <button
            type="button"
            onClick={() => setBilling("lifetime")}
            className={cn(
              "relative flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold transition sm:text-sm",
              billing === "lifetime" ? "text-white" : "text-ink-muted hover:text-ink"
            )}
          >
            {billing === "lifetime" && (
              <motion.span
                layoutId="pricing-billing-pill"
                transition={{ type: "spring", stiffness: 420, damping: 30 }}
                className="absolute inset-0 -z-10 rounded-xl bg-gradient-to-r from-electric-purple via-electric-pink to-electric-orange shadow-sm"
              />
            )}
            <span>Lifetime ($25 once)</span>
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase",
                billing === "lifetime"
                  ? "bg-white/25 text-white"
                  : "bg-pink-100 text-electric-pink"
              )}
            >
              Best Deal
            </span>
          </button>
        </motion.div>
      </div>

      {/* Pricing Cards */}
      <div className="mt-10 grid items-stretch gap-6 md:grid-cols-2">
        {/* FREE TIER */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.12 }}
          className="flex flex-col justify-between rounded-3xl border border-white/90 bg-white/85 p-7 shadow-card backdrop-blur-xl sm:p-8"
        >
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-purple-100 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-electric-purple">
              Always Open
            </div>

            <h2 className="mt-4 font-display text-2xl font-bold text-ink">
              {PRICING_PLANS.free.name}
            </h2>
            <p className="mt-1 text-sm font-medium text-ink-muted">
              {PRICING_PLANS.free.tagline}
            </p>

            <div className="mt-6 flex items-baseline gap-2">
              <span className="font-display text-6xl font-bold tracking-tight text-ink">
                $0
              </span>
              <span className="text-sm font-bold text-ink-muted">
                / forever
              </span>
            </div>

            <ul className="mt-7 space-y-3.5">
              {PRICING_PLANS.free.features.map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-3 text-sm font-semibold text-ink"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                  </span>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8">
            <Link href={playHref}>
              <motion.div
                whileHover={{ scale: 1.02, y: -1 }}
                whileTap={{ scale: 0.98 }}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-purple-200 bg-white px-6 py-4 font-display text-base font-bold text-ink shadow-sm transition hover:border-purple-300 hover:bg-purple-50/50"
              >
                <Play className="h-4 w-4 fill-electric-purple text-electric-purple" />
                <span>Play Free Right Now</span>
              </motion.div>
            </Link>
          </div>
        </motion.div>

        {/* PRO TIER */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.18 }}
          className="relative rounded-3xl bg-gradient-to-br from-electric-purple via-electric-pink to-electric-orange p-[3px] shadow-glow-pink"
        >
          <div className="flex h-full flex-col justify-between rounded-[calc(1.5rem-3px)] bg-white/95 p-7 backdrop-blur-xl sm:p-8">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-electric-purple to-electric-pink px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-white">
                  <Crown className="h-3.5 w-3.5" />
                  {proPlan.badge}
                </span>

                <span className="text-xs font-bold text-electric-pink">
                  {billing === "lifetime"
                    ? "Equals ~4 months of monthly"
                    : "Switch to Lifetime & save"}
                </span>
              </div>

              <h2 className="mt-4 font-display text-2xl font-bold text-ink">
                {proPlan.name}
              </h2>
              <p className="mt-1 text-sm font-medium text-ink-muted">
                {proPlan.tagline}
              </p>

              <div className="mt-6 flex items-baseline gap-2">
                <span className="bg-gradient-to-r from-electric-purple via-electric-pink to-electric-orange bg-clip-text font-display text-6xl font-bold tracking-tight text-transparent">
                  $
                  <AnimatedNumber
                    value={billing === "lifetime" ? 25 : 6}
                    duration={0.45}
                  />
                </span>
                <span className="text-sm font-bold text-ink-muted">
                  {billing === "lifetime" ? "one-time lifetime" : "/ month"}
                </span>
              </div>

              <ul className="mt-7 space-y-3.5">
                {proPlan.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-3 text-sm font-semibold text-ink"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-electric-purple to-electric-pink text-white">
                      <Check className="h-3.5 w-3.5 stroke-[3]" />
                    </span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8">
              <motion.button
                type="button"
                whileHover={{ scale: 1.02, y: -1 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleProClick}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-electric-purple via-electric-pink to-electric-orange px-6 py-4 font-display text-base font-bold text-white shadow-glow-pink"
              >
                <Sparkles className="h-4 w-4" />
                {state.proPreviewUnlocked
                  ? "Pro Preview Active — Click to Return to Free Tier"
                  : billing === "lifetime"
                    ? "Get Lifetime Pro — $25 (Demo Unlock)"
                    : "Upgrade to Pro — $6/mo (Demo Unlock)"}
              </motion.button>

              <div className="mt-2.5 flex items-center justify-center gap-1.5 text-xs font-medium text-ink-subtle">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                <span>
                  Prototype demo — toggles unlocked Pro analytics on{" "}
                  <Link
                    href="/dashboard"
                    className="font-bold text-electric-purple underline"
                  >
                    /dashboard
                  </Link>
                </span>
              </div>

              {activatedNotice && state.proPreviewUnlocked && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-3 rounded-xl bg-emerald-50 p-3 text-center text-xs font-bold text-emerald-800 ring-1 ring-emerald-200"
                >
                  Pro Preview unlocked! Head to{" "}
                  <Link href="/dashboard" className="underline">
                    your Dashboard
                  </Link>{" "}
                  to inspect the unblurred Pro analytics suite.
                </motion.div>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bottom Guarantee / Core Philosophy Strip */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mt-12 flex flex-col items-center justify-between gap-4 rounded-3xl border border-purple-200/70 bg-white/80 p-6 text-center backdrop-blur-xl sm:flex-row sm:px-8 sm:text-left"
      >
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-400 to-pink-500 text-white shadow-md">
            <Flame className="h-6 w-6 fill-white" />
          </div>
          <div>
            <h3 className="font-display text-lg font-bold text-ink">
              Our Promise: Habits first, never pay-to-play.
            </h3>
            <p className="text-xs font-medium text-ink-muted sm:text-sm">
              You&apos;ll never hit an energy bar, timer wall, or locked core
              drill on SharpR. Show up daily, get sharper, and upgrade only if
              you love geeking out on your long-term data.
            </p>
          </div>
        </div>

        <Link
          href="/dashboard"
          className="shrink-0 rounded-xl bg-purple-100 px-4 py-2.5 font-display text-xs font-bold text-electric-purple transition hover:bg-purple-200/80 sm:text-sm"
        >
          View Dashboard →
        </Link>
      </motion.div>
    </div>
  );
}
