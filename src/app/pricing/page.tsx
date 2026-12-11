"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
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
    <div className="mx-auto max-w-5xl px-4 pb-16 pt-12 sm:px-6 sm:pt-16">
      {/* Header */}
      <div className="mx-auto max-w-2xl text-center">
        <div className="font-mono text-[10px] uppercase tracking-[0.26em] text-mint">
          MEMBERSHIP // ZERO GAMEPLAY PAYWALLS
        </div>

        <h1 className="mt-3 font-display text-5xl uppercase leading-[0.92] tracking-wide text-white sm:text-6xl">
          TRAIN FREE FOREVER.{" "}
          <span className="mt-1 block font-serif lowercase italic tracking-normal text-mint">
            upgrade for your archive.
          </span>
        </h1>

        <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-chalk-muted sm:text-base">
          All core games, unlimited practice, and today&apos;s composite Brain
          Score never cost a cent. SharpR Pro unlocks long-horizon analytics,
          streak protection, and specialist labs.
        </p>

        {/* Billing Toggle */}
        <div className="relative isolate mt-8 inline-flex items-center gap-1 rounded-full border border-white/15 bg-onyx-surface p-1">
          <button
            type="button"
            onClick={() => setBilling("monthly")}
            className={cn(
              "relative rounded-full px-5 py-2 text-xs font-bold uppercase tracking-[0.14em] transition",
              billing === "monthly"
                ? "text-white"
                : "text-chalk-muted hover:text-chalk"
            )}
          >
            {billing === "monthly" && (
              <motion.span
                layoutId="pricing-billing-pill"
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className="absolute inset-0 z-0 rounded-full bg-indigo-electric"
              />
            )}
            <span className="relative z-10">Monthly · $6</span>
          </button>

          <button
            type="button"
            onClick={() => setBilling("lifetime")}
            className={cn(
              "relative flex items-center gap-2 rounded-full px-5 py-2 text-xs font-bold uppercase tracking-[0.14em] transition",
              billing === "lifetime"
                ? "text-onyx"
                : "text-chalk-muted hover:text-chalk"
            )}
          >
            {billing === "lifetime" && (
              <motion.span
                layoutId="pricing-billing-pill"
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className="absolute inset-0 z-0 rounded-full bg-mint"
              />
            )}
            <span className="relative z-10">Lifetime · $25</span>
          </button>
        </div>
      </div>

      {/* Tier Cards */}
      <div className="mt-12 grid items-stretch gap-6 md:grid-cols-2">
        {/* FREE CARD — Onyx */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="flex flex-col justify-between rounded-3xl border border-white/12 bg-onyx-surface/90 p-7 sm:p-9"
        >
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-chalk-subtle">
              TIER 01 // ALWAYS OPEN
            </div>
            <h2 className="mt-2 font-display text-3xl uppercase tracking-wide text-white">
              {PRICING_PLANS.free.name}
            </h2>
            <p className="mt-1.5 text-sm text-chalk-muted">
              {PRICING_PLANS.free.tagline}
            </p>

            <div className="mt-7 flex items-baseline gap-2 border-y border-white/10 py-5">
              <span className="font-display text-7xl leading-none text-white">
                $0
              </span>
              <span className="font-mono text-xs uppercase tracking-widest text-chalk-muted">
                / forever
              </span>
            </div>

            <ul className="mt-7 space-y-3.5">
              {PRICING_PLANS.free.features.map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-3 text-sm text-chalk/85"
                >
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-mint" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-9">
            <Link href={playHref}>
              <motion.div
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.985 }}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-white/25 py-4 text-xs font-bold uppercase tracking-[0.18em] text-chalk transition hover:border-mint hover:text-mint"
              >
                <span>Play Free Now</span>
                <ArrowRight className="h-4 w-4" />
              </motion.div>
            </Link>
          </div>
        </motion.div>

        {/* PRO CARD — Electric Indigo Statement Card */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-mint/45 bg-gradient-to-b from-indigo-electric via-indigo-deep to-onyx p-7 text-white shadow-indigo sm:p-9"
        >
          <div>
            <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.22em]">
              <span className="text-mint">TIER 02 // {proPlan.badge}</span>
              <span className="text-white/70">
                {billing === "lifetime" ? "PAY ONCE" : "CANCEL ANYTIME"}
              </span>
            </div>

            <h2 className="mt-2 font-display text-3xl uppercase tracking-wide text-white">
              {proPlan.name}
            </h2>
            <p className="mt-1.5 text-sm text-white/80">{proPlan.tagline}</p>

            <div className="mt-7 flex items-baseline gap-2.5 border-y border-white/20 py-5">
              <span className="font-display text-7xl leading-none text-mint">
                $
                <AnimatedNumber
                  value={billing === "lifetime" ? 25 : 6}
                  duration={0.4}
                />
              </span>
              <span className="font-mono text-xs uppercase tracking-widest text-white/75">
                {billing === "lifetime" ? "one-time lifetime" : "/ month"}
              </span>
            </div>

            <ul className="mt-7 space-y-3.5">
              {proPlan.features.map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-3 text-sm text-white/95"
                >
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-mint" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-9">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleProClick}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-mint py-4 text-xs font-bold uppercase tracking-[0.18em] text-onyx shadow-mint transition hover:bg-mint-bright"
            >
              <span>
                {state.proPreviewUnlocked
                  ? "Pro Preview Active — Return to Free"
                  : billing === "lifetime"
                    ? "Unlock Lifetime Pro — $25 (Preview)"
                    : "Start Pro — $6/mo (Preview)"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </motion.button>

            <p className="mt-3 text-center font-mono text-[10px] uppercase tracking-wider text-white/65">
              PROTOTYPE PREVIEW // TOGGLES UNLOCKED VIEW ON{" "}
              <Link href="/dashboard" className="text-mint underline">
                /DASHBOARD
              </Link>
            </p>

            {activatedNotice && state.proPreviewUnlocked && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-3 rounded-2xl border border-mint/40 bg-onyx/60 p-3 text-center font-mono text-xs text-mint"
              >
                Pro archive unlocked — inspect it on{" "}
                <Link href="/dashboard" className="underline">
                  /dashboard
                </Link>
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Bottom Philosophy Note */}
      <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-3xl border border-white/10 bg-onyx-surface/75 p-6 sm:flex-row sm:items-center sm:px-8">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-mint">
            OUR PRINCIPLE
          </div>
          <p className="mt-1 max-w-xl text-sm text-chalk-muted">
            No energy bars, no pay-to-practice walls. Show up every morning,
            benchmark against yesterday&apos;s version of yourself, and pay only
            if you want your long-term archive and streak shields.
          </p>
        </div>

        <Link
          href="/dashboard"
          className="shrink-0 rounded-full border border-white/20 px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-chalk transition hover:border-mint hover:text-mint"
        >
          View Logbook →
        </Link>
      </div>
    </div>
  );
}
