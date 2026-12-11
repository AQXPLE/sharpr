/**
 * SharpR Monetization & Entitlement Logic
 *
 * CORE BUSINESS INVARIANT:
 * Games themselves (both daily official runs and unlimited free practice) are NEVER paywalled.
 * Only deep historical data, long-horizon trend analytics, streak protection, weekly workout plans,
 * and future advanced specialist drills are Pro features.
 */

export type PlanTier = "free" | "pro_monthly" | "pro_lifetime";

export type ProFeature =
  | "full_history"
  | "trend_analytics"
  | "streak_protection"
  | "weekly_workout_plans"
  | "advanced_games";

export type CoreGameId = "reaction-time" | "number-memory" | "visual-memory";
export type PlayMode = "official" | "practice";

/**
 * Core gameplay invariant: Every user on every tier can always play all core games
 * in both Daily Official and Unlimited Free Practice modes.
 */
export function canPlayGame(_gameId: CoreGameId, _mode: PlayMode, _tier: PlanTier = "free"): true {
  return true;
}

export function isProTier(tier: PlanTier): boolean {
  return tier === "pro_monthly" || tier === "pro_lifetime";
}

export function hasFeatureAccess(tier: PlanTier, _feature: ProFeature): boolean {
  return isProTier(tier);
}

export interface PricingPlan {
  id: PlanTier;
  name: string;
  priceLabel: string;
  periodLabel: string;
  badge?: string;
  tagline: string;
  features: string[];
}

export const PRICING_PLANS = {
  free: {
    id: "free" as PlanTier,
    name: "SharpR Free",
    priceLabel: "$0",
    periodLabel: "forever",
    tagline: "Daily training & unlimited practice — zero gameplay gates, ever.",
    features: [
      "All 3 daily brain games unlocked forever",
      "Unlimited free warm-up & practice runs",
      "Daily composite Brain Score (1 official attempt/game/day)",
      "Active daily streak tracker",
      "Recent performance snapshot",
    ],
  },
  proMonthly: {
    id: "pro_monthly" as PlanTier,
    name: "SharpR Pro",
    priceLabel: "$6",
    periodLabel: "/ month",
    badge: "Most Flexible",
    tagline: "Unlock your complete cognitive history, deep trends & streak shields.",
    features: [
      "Everything in Free — gameplay stays 100% open",
      "Unlimited historical data & multi-month trend curves",
      "Cognitive pillar breakdown (Reflex vs Working vs Spatial)",
      "Streak Protection (2 auto-freeze shields every month)",
      "Adaptive weekly workout plans targeting your weak spots",
      "Early access to upcoming Pro games (Dual N-Back, Chimp Test, Stroop)",
    ],
  },
  proLifetime: {
    id: "pro_lifetime" as PlanTier,
    name: "SharpR Pro Lifetime",
    priceLabel: "$25",
    periodLabel: "one-time",
    badge: "Best Value · Pay Once",
    tagline: "One payment for a lifetime of cognitive analytics and streak protection.",
    features: [
      "Everything in SharpR Pro — forever, no recurring subscription",
      "Unlimited lifetime score history & CSV data export",
      "Permanent Streak Protection (2 shields refreshed monthly)",
      "Personalized weekly training blocks & time-of-day sharpness insights",
      "Lifetime unlock for all future advanced cognitive labs",
    ],
  },
};
