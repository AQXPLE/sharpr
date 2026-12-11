"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Flame,
  Sparkles,
  Zap,
  BarChart3,
  Crown,
  Menu,
  X,
  CheckCircle2,
  Hash,
  Grid3X3,
  Cloud,
} from "lucide-react";
import { useSharpR } from "@/context/SharpRContext";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Reflex", href: "/games/reaction-time", icon: Zap },
  { label: "Numbers", href: "/games/number-memory", icon: Hash },
  { label: "Visual", href: "/games/visual-memory", icon: Grid3X3 },
  { label: "Dashboard", href: "/dashboard", icon: BarChart3 },
  { label: "Pricing", href: "/pricing" },
];

export function Navbar() {
  const pathname = usePathname();
  const {
    isHydrated,
    currentStreak,
    todaysOfficialCount,
    openUpgradeModal,
    openAuthModal,
    cloudUser,
    cloudSyncStatus,
    state,
  } = useSharpR();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [streakBounce, setStreakBounce] = useState(false);
  const prevStreakRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isHydrated) return;
    if (prevStreakRef.current !== null && currentStreak > prevStreakRef.current) {
      setStreakBounce(true);
      const t = setTimeout(() => setStreakBounce(false), 1400);
      return () => clearTimeout(t);
    }
    prevStreakRef.current = currentStreak;
  }, [currentStreak, isHydrated]);

  return (
    <header className="sticky top-0 z-40 px-4 pt-4 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-center justify-between rounded-2xl border border-white/70 bg-white/80 px-4 py-2.5 shadow-card backdrop-blur-xl sm:px-5">
          {/* Logo */}
          <Link
            href="/"
            className="group flex items-center gap-2.5 focus:outline-none"
          >
            <motion.div
              whileHover={{ rotate: -8, scale: 1.08 }}
              whileTap={{ scale: 0.94 }}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-electric-purple via-electric-pink to-electric-orange text-white shadow-glow"
            >
              <Zap className="h-5 w-5 fill-white" />
            </motion.div>
            <div className="flex flex-col">
              <span className="font-display text-xl font-bold tracking-tight text-ink">
                Sharp
                <span className="bg-gradient-to-r from-electric-purple via-electric-pink to-electric-orange bg-clip-text text-transparent">
                  R
                </span>
              </span>
              <span className=" -mt-1 hidden text-[10px] font-semibold uppercase tracking-wider text-ink-subtle sm:block">
                Daily Brain Gym
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden items-center gap-1 rounded-xl bg-purple-950/[0.04] p-1 lg:flex">
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-colors",
                    isActive
                      ? "text-ink"
                      : "text-ink-muted hover:text-ink"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="active-nav-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-lg bg-white shadow-sm"
                    />
                  )}
                  {Icon && (
                    <Icon
                      className={cn(
                        "h-3.5 w-3.5",
                        isActive ? "text-electric-purple" : "text-ink-subtle"
                      )}
                    />
                  )}
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Status Cluster */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Daily 3-game progress pill */}
            <Link
              href="/dashboard"
              title="Today's Official Daily Workout Progress"
              className="hidden items-center gap-2 rounded-xl border border-purple-200/70 bg-purple-50/70 px-3 py-1.5 text-xs font-bold text-ink transition hover:border-purple-300 hover:bg-purple-100/70 sm:flex"
            >
              <div className="flex items-center gap-1">
                {[0, 1, 2].map((idx) => {
                  const done = isHydrated && idx < todaysOfficialCount;
                  return (
                    <span
                      key={idx}
                      className={cn(
                        "h-2 w-2 rounded-full transition-all duration-300",
                        done
                          ? "scale-110 bg-gradient-to-r from-electric-purple to-electric-pink shadow-sm"
                          : "bg-purple-200"
                      )}
                    />
                  );
                })}
              </div>
              <span className="tabular-nums text-ink-muted">
                {isHydrated ? `${todaysOfficialCount}/3` : "0/3"}
              </span>
              {isHydrated && todaysOfficialCount === 3 && (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
              )}
            </Link>

            {/* Streak Pill */}
            <Link href="/dashboard">
              <motion.div
                animate={
                  streakBounce
                    ? { scale: [1, 1.28, 0.95, 1.15, 1], rotate: [0, -6, 6, -3, 0] }
                    : { scale: 1 }
                }
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center gap-1.5 rounded-xl border border-orange-200/80 bg-gradient-to-r from-orange-50 via-amber-50 to-pink-50 px-3 py-1.5 shadow-sm"
              >
                <Flame className="h-4 w-4 fill-orange-500 text-orange-500" />
                <span className="font-display text-sm font-bold tabular-nums text-ink">
                  {isHydrated ? currentStreak : 6}
                </span>
              </motion.div>
            </Link>

            {/* Cloud Sync Pill */}
            <button
              type="button"
              onClick={openAuthModal}
              title={
                cloudUser
                  ? `Synced as ${cloudUser.email}`
                  : "Sync progress to Supabase Cloud"
              }
              className={cn(
                "hidden items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-bold transition md:flex",
                cloudUser
                  ? "border-emerald-200 bg-emerald-50/90 text-emerald-800 hover:bg-emerald-100/80"
                  : "border-purple-200/70 bg-white/80 text-ink-muted hover:border-purple-300 hover:text-ink"
              )}
            >
              <Cloud
                className={cn(
                  "h-3.5 w-3.5",
                  cloudUser ? "text-emerald-600" : "text-electric-purple"
                )}
              />
              <span>
                {cloudUser
                  ? cloudSyncStatus === "syncing"
                    ? "Syncing"
                    : "Synced"
                  : "Sync"}
              </span>
            </button>

            {/* Pro Upgrade Pill */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.04, y: -1 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => openUpgradeModal("Navbar Pro Button")}
              className={cn(
                "flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-white shadow-md transition sm:text-sm",
                state.proPreviewUnlocked
                  ? "bg-gradient-to-r from-emerald-500 to-teal-500"
                  : "bg-gradient-to-r from-electric-purple via-electric-pink to-electric-orange hover:shadow-glow-pink"
              )}
            >
              {state.proPreviewUnlocked ? (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Pro Preview</span>
                </>
              ) : (
                <>
                  <Crown className="h-3.5 w-3.5" />
                  <span>Go Pro</span>
                </>
              )}
            </motion.button>

            {/* Mobile Hamburger */}
            <button
              type="button"
              aria-label="Toggle Menu"
              onClick={() => setMobileOpen((v) => !v)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-purple-100 bg-white text-ink lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.18 }}
              className="mt-2 rounded-2xl border border-white/80 bg-white/95 p-3 shadow-xl backdrop-blur-xl lg:hidden"
            >
              <div className="grid grid-cols-2 gap-1.5">
                {NAV_ITEMS.map((item) => {
                  const isActive =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(item.href);
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-bold transition",
                        isActive
                          ? "bg-gradient-to-r from-purple-600/10 to-pink-500/10 text-electric-purple"
                          : "text-ink-muted hover:bg-purple-50/70 hover:text-ink"
                      )}
                    >
                      {Icon && <Icon className="h-4 w-4" />}
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
