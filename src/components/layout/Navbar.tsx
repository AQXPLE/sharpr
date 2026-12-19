"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Calculator,
  Check,
  ChevronDown,
  Flame,
  Grid3X3,
  Hash,
  Keyboard,
  Menu,
  Palette,
  User,
  X,
  Zap,
} from "lucide-react";
import { useSharpR } from "@/context/SharpRContext";
import { GAMES } from "@/lib/scoring";
import { CoreGameId } from "@/lib/types";
import { cn } from "@/lib/utils";

const GAME_ICONS: Record<
  CoreGameId,
  React.ComponentType<{ className?: string }>
> = {
  "reaction-time": Zap,
  "number-memory": Hash,
  "visual-memory": Grid3X3,
  "typing-speed": Keyboard,
  "color-clash": Palette,
  "speed-math": Calculator,
};

export function Navbar() {
  const pathname = usePathname();
  const {
    isHydrated,
    currentStreak,
    todaysOfficialCount,
    hasPlayedOfficialToday,
    openAuthModal,
    cloudUser,
    cloudSyncStatus,
  } = useSharpR();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [gamesMenuOpen, setGamesMenuOpen] = useState(false);
  const [streakPulse, setStreakPulse] = useState(false);
  const prevStreakRef = useRef<number | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isHydrated) return;
    if (prevStreakRef.current !== null && currentStreak > prevStreakRef.current) {
      setStreakPulse(true);
      const t = setTimeout(() => setStreakPulse(false), 1400);
      return () => clearTimeout(t);
    }
    prevStreakRef.current = currentStreak;
  }, [currentStreak, isHydrated]);

  useEffect(() => {
    const onOutsideClick = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setGamesMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutsideClick);
    return () => document.removeEventListener("mousedown", onOutsideClick);
  }, []);

  const totalGames = GAMES.length;
  const count = isHydrated ? todaysOfficialCount : 0;
  const streak = isHydrated ? currentStreak : 0;
  const isGamesRoute = pathname.startsWith("/games");

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-onyx/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-3.5">
        {/* Custom Logo Mark + Wordmark */}
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2.5 focus:outline-none"
        >
          <img
            src="/sharpr-logo.png"
            alt="Daily Benchmark logo"
            width={44}
            height={44}
            className="h-10 w-10 rounded-xl border border-white/10 object-cover sm:h-11 sm:w-11"
          />
          <div className="flex items-baseline leading-none">
            <span className="font-sans text-lg font-bold tracking-tight text-chalk transition group-hover:text-white sm:text-xl">
              Daily Benchmark
            </span>
            <span className="font-serif text-xl text-mint sm:text-2xl">.</span>
          </div>
        </Link>

        {/* Center Navigation (Desktop) */}
        <nav className="hidden items-center gap-7 lg:flex">
          <Link
            href="/"
            className={cn(
              "relative py-1 text-xs font-medium tracking-wide transition-colors",
              pathname === "/" ? "text-mint" : "text-chalk/75 hover:text-chalk"
            )}
          >
            Home
            {pathname === "/" && (
              <motion.span
                layoutId="editorial-nav-indicator"
                className="absolute -bottom-1 left-0 right-0 h-[1.5px] bg-mint"
              />
            )}
          </Link>

          {/* Games Dropdown */}
          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              onClick={() => setGamesMenuOpen((v) => !v)}
              className={cn(
                "relative inline-flex items-center gap-1 py-1 text-xs font-medium tracking-wide transition-colors",
                isGamesRoute ? "text-mint" : "text-chalk/75 hover:text-chalk"
              )}
            >
              <span>Games</span>
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 transition-transform",
                  gamesMenuOpen && "rotate-180"
                )}
              />
              {isGamesRoute && (
                <motion.span
                  layoutId="editorial-nav-indicator"
                  className="absolute -bottom-1 left-0 right-0 h-[1.5px] bg-mint"
                />
              )}
            </button>

            <AnimatePresence>
              {gamesMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: 0.14 }}
                  className="absolute left-1/2 top-full mt-3 w-[440px] -translate-x-1/2 rounded-2xl border border-white/15 bg-onyx-surface/95 p-2.5 shadow-panel backdrop-blur-xl"
                >
                  <div className="grid grid-cols-2 gap-1.5">
                    {GAMES.map((game) => {
                      const Icon = GAME_ICONS[game.id];
                      const done =
                        isHydrated && hasPlayedOfficialToday(game.id);
                      const active = pathname === game.route;
                      return (
                        <Link
                          key={game.id}
                          href={game.route}
                          onClick={() => setGamesMenuOpen(false)}
                          className={cn(
                            "flex items-start gap-2.5 rounded-xl p-2.5 transition",
                            active
                              ? "bg-mint/15 text-mint"
                              : "text-chalk hover:bg-white/[0.06]"
                          )}
                        >
                          <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-onyx text-mint">
                            <Icon className="h-3.5 w-3.5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <span className="truncate text-xs font-semibold">
                                {game.name}
                              </span>
                              {done && (
                                <Check className="h-3 w-3 shrink-0 text-mint" />
                              )}
                            </div>
                            <div className="truncate text-[11px] text-chalk-subtle">
                              {game.tagline}
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Link
            href="/dashboard"
            className={cn(
              "relative py-1 text-xs font-medium tracking-wide transition-colors",
              pathname.startsWith("/dashboard")
                ? "text-mint"
                : "text-chalk/75 hover:text-chalk"
            )}
          >
            Dashboard
            {pathname.startsWith("/dashboard") && (
              <motion.span
                layoutId="editorial-nav-indicator"
                className="absolute -bottom-1 left-0 right-0 h-[1.5px] bg-mint"
              />
            )}
          </Link>
        </nav>

        {/* Right User-Friendly Status & Auth */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Today's Progress */}
          <Link
            href="/dashboard"
            title="Official daily games completed today"
            className="hidden items-center gap-2 rounded-full border border-white/10 bg-onyx-surface px-3 py-1.5 text-xs font-medium text-chalk-muted transition hover:border-white/25 hover:text-chalk md:inline-flex"
          >
            <span className="flex items-center gap-0.5">
              {GAMES.map((g, idx) => (
                <span
                  key={g.id}
                  className={cn(
                    "h-1.5 w-1.5 rounded-full transition-colors",
                    idx < count ? "bg-mint" : "bg-white/20"
                  )}
                />
              ))}
            </span>
            <span className="tabular-nums">
              <strong className="font-semibold text-chalk">
                {count}/{totalGames}
              </strong>{" "}
              today
            </span>
          </Link>

          {/* Streak Pill */}
          <Link
            href="/dashboard"
            title="Your current daily streak"
            className="inline-flex items-center gap-1.5 rounded-full border border-mint/25 bg-mint/[0.08] px-2.5 py-1.5 text-xs font-semibold text-chalk transition hover:border-mint/50 sm:px-3"
          >
            <motion.span
              animate={streakPulse ? { scale: [1, 1.35, 1] } : { scale: 1 }}
              className="inline-flex items-center"
            >
              <Flame className="h-3.5 w-3.5 fill-mint text-mint" />
            </motion.span>
            <span className="tabular-nums">
              {streak}
              <span className="hidden sm:inline">
                {" "}
                {streak === 1 ? "day" : "days"}
              </span>
              <span className="sm:hidden">d</span>
            </span>
          </Link>

          {/* Authenticated Account Pill or Log In / Sign Up Buttons */}
          {cloudUser ? (
            <Link
              href="/account"
              className="inline-flex items-center gap-2 rounded-full border border-mint/35 bg-mint/10 px-3.5 py-1.5 text-xs font-semibold text-mint transition hover:bg-mint hover:text-onyx"
            >
              <User className="h-3.5 w-3.5" />
              <span className="hidden max-w-[110px] truncate sm:inline">
                {cloudSyncStatus === "syncing"
                  ? "Syncing..."
                  : cloudUser.email?.split("@")[0] || "Account"}
              </span>
              <span className="sm:hidden">Account</span>
            </Link>
          ) : (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => openAuthModal("login")}
                className="rounded-full border border-white/20 bg-transparent px-3 py-1.5 text-xs font-semibold text-chalk transition hover:border-white/45 hover:text-white sm:px-3.5"
              >
                Log in
              </button>
              <button
                type="button"
                onClick={() => openAuthModal("signup")}
                className="rounded-full bg-mint px-3.5 py-1.5 text-xs font-bold text-onyx transition hover:bg-mint-bright sm:px-4"
              >
                Sign up
              </button>
            </div>
          )}

          {/* Mobile Menu Button */}
          <button
            type="button"
            aria-label="Toggle Menu"
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-9 w-9 touch-manipulation items-center justify-center rounded-full border border-white/15 text-chalk lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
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
            <div className="mb-2 font-mono text-[10px] uppercase tracking-widest text-chalk-subtle">
              Games ({totalGames})
            </div>
            <div className="grid grid-cols-2 gap-2">
              {GAMES.map((game) => {
                const isActive = pathname === game.route;
                const done = isHydrated && hasPlayedOfficialToday(game.id);
                return (
                  <Link
                    key={game.id}
                    href={game.route}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex min-h-[44px] items-center justify-between rounded-xl border px-3 py-2 text-xs font-semibold transition",
                      isActive
                        ? "border-mint/50 bg-mint/10 text-mint"
                        : "border-white/10 text-chalk/85 hover:border-white/25"
                    )}
                  >
                    <span className="truncate">{game.name}</span>
                    {done && (
                      <Check className="h-3.5 w-3.5 shrink-0 text-mint" />
                    )}
                  </Link>
                );
              })}
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              {[
                { label: "Home", href: "/" },
                { label: "Dashboard", href: "/dashboard" },
              ].map((item) => {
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
                      "flex min-h-[42px] items-center justify-center rounded-xl border text-xs font-semibold transition",
                      isActive
                        ? "border-mint/50 bg-mint/10 text-mint"
                        : "border-white/10 text-chalk/85"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3 text-xs text-chalk-muted">
              <span>
                <strong className="text-chalk">
                  {count} of {totalGames}
                </strong>{" "}
                games today
              </span>

              {cloudUser ? (
                <Link
                  href="/account"
                  onClick={() => setMobileOpen(false)}
                  className="font-semibold text-mint"
                >
                  Account &amp; Sync
                </Link>
              ) : (
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      openAuthModal("login");
                    }}
                    className="font-semibold text-chalk hover:text-white"
                  >
                    Log in
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      openAuthModal("signup");
                    }}
                    className="rounded-full bg-mint px-3 py-1 font-bold text-onyx"
                  >
                    Sign up
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
