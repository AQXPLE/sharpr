"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Flame, Menu, X } from "lucide-react";
import { useSharpR } from "@/context/SharpRContext";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Index", href: "/" },
  { label: "Reflex", href: "/games/reaction-time" },
  { label: "Digits", href: "/games/number-memory" },
  { label: "Spatial", href: "/games/visual-memory" },
  { label: "Logbook", href: "/dashboard" },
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
  const [streakPulse, setStreakPulse] = useState(false);
  const prevStreakRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isHydrated) return;
    if (prevStreakRef.current !== null && currentStreak > prevStreakRef.current) {
      setStreakPulse(true);
      const t = setTimeout(() => setStreakPulse(false), 1400);
      return () => clearTimeout(t);
    }
    prevStreakRef.current = currentStreak;
  }, [currentStreak, isHydrated]);

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-onyx/75 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        {/* Editorial Typographic Wordmark (echoing Rawables. reference) */}
        <Link href="/" className="group flex flex-col focus:outline-none">
          <div className="flex items-baseline">
            <span className="font-sans text-xl font-bold tracking-tight text-chalk transition group-hover:text-white">
              SharpR
            </span>
            <span className="font-serif text-2xl font-normal text-mint">.</span>
          </div>
          <span className="-mt-1 hidden font-mono text-[9px] uppercase tracking-[0.22em] text-chalk-muted sm:block">
            Personal Cognitive Index
          </span>
        </Link>

        {/* Center Editorial Links */}
        <nav className="hidden items-center gap-7 lg:flex">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative py-1 text-[11px] font-semibold uppercase tracking-[0.19em] transition-colors",
                  isActive ? "text-mint" : "text-chalk/75 hover:text-chalk"
                )}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="editorial-nav-indicator"
                    transition={{ type: "spring", stiffness: 450, damping: 34 }}
                    className="absolute -bottom-1 left-0 right-0 h-[1.5px] bg-mint"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Telemetry + Minimal Pill CTA */}
        <div className="flex items-center gap-4 sm:gap-5">
          {/* Unified quiet telemetry readout: Daily 1/3 + Streak */}
          <Link
            href="/dashboard"
            title="Daily session progress & active streak"
            className="hidden items-center gap-3 border-r border-white/10 pr-4 font-mono text-[11px] tracking-wider text-chalk-muted transition hover:text-chalk sm:flex"
          >
            <span className="flex items-center gap-1.5">
              <span className="flex items-center gap-1">
                {[0, 1, 2].map((idx) => {
                  const done = isHydrated && idx < todaysOfficialCount;
                  return (
                    <span
                      key={idx}
                      className={cn(
                        "h-1.5 w-1.5 rounded-full transition-colors",
                        done ? "bg-mint shadow-[0_0_8px_#88F9C0]" : "bg-white/20"
                      )}
                    />
                  );
                })}
              </span>
              <span>{isHydrated ? `${todaysOfficialCount}/3` : "0/3"}</span>
            </span>

            <span className="text-white/15">/</span>

            <motion.span
              animate={
                streakPulse ? { scale: [1, 1.3, 1], color: "#88F9C0" } : { scale: 1 }
              }
              className="flex items-center gap-1 text-chalk"
            >
              <Flame className="h-3.5 w-3.5 fill-mint text-mint" />
              <span>{isHydrated ? `${currentStreak}D` : "6D"}</span>
            </motion.span>
          </Link>

          {/* Quiet Cloud Sync Text Link */}
          <button
            type="button"
            onClick={openAuthModal}
            className="hidden items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-chalk/75 transition hover:text-mint md:inline-flex"
          >
            {cloudUser && (
              <span className="h-1.5 w-1.5 rounded-full bg-mint" />
            )}
            <span>
              {cloudUser
                ? cloudSyncStatus === "syncing"
                  ? "Syncing"
                  : "Synced"
                : "Login"}
            </span>
          </button>

          {/* Thin Hairline Pill CTA (matches "JOIN FREE" button in reference) */}
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => openUpgradeModal("Header Pro Button")}
            className={cn(
              "rounded-full px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] transition",
              state.proPreviewUnlocked
                ? "bg-mint text-onyx"
                : "border border-white/35 bg-transparent text-chalk hover:border-mint hover:bg-mint hover:text-onyx"
            )}
          >
            {state.proPreviewUnlocked ? "Pro Active" : "Join Pro"}
          </motion.button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            aria-label="Toggle Menu"
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-chalk lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-white/10 bg-onyx/95 px-4 py-4 backdrop-blur-xl lg:hidden"
          >
            <div className="grid grid-cols-2 gap-2">
              {NAV_ITEMS.map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "rounded-xl border px-3.5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] transition",
                      isActive
                        ? "border-mint/50 bg-mint/10 text-mint"
                        : "border-white/10 text-chalk/80 hover:border-white/25"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3 font-mono text-xs text-chalk-muted">
              <span>
                TODAY {isHydrated ? `${todaysOfficialCount}/3` : "0/3"} · STREAK{" "}
                {isHydrated ? `${currentStreak}D` : "6D"}
              </span>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openAuthModal();
                }}
                className="font-sans text-xs font-semibold uppercase tracking-widest text-mint"
              >
                {cloudUser ? "Account Synced" : "Cloud Login"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
