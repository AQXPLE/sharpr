"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Brain,
  Check,
  ChevronDown,
  Flame,
  Focus,
  Layers,
  LogOut,
  Menu,
  User,
  X,
  Zap,
} from "lucide-react";
import { DailyBenchmarkLockup } from "@/components/editorial/DailyBenchmarkLogo";
import { GameArtworkCard } from "@/components/editorial/GameArtworkCard";
import { GameDoodleIcon } from "@/components/editorial/GameDoodleIcon";
import { ScrollFadeList } from "@/components/lab/ScrollFadeList";
import { useSharpR } from "@/context/SharpRContext";
import { GAMES } from "@/lib/scoring";
import { CoreGameId } from "@/lib/types";
import { cn } from "@/lib/utils";

type CategoryId = "all" | "speed" | "memory" | "focus";

const CATEGORIES: Array<{
  id: CategoryId;
  label: string;
  count: number;
  icon: React.ComponentType<{ className?: string }>;
  gameIds: CoreGameId[];
}> = [
  {
    id: "all",
    label: "All drills",
    count: 6,
    icon: Layers,
    gameIds: [
      "reaction-time",
      "number-memory",
      "visual-memory",
      "typing-speed",
      "color-clash",
      "speed-math",
    ],
  },
  {
    id: "speed",
    label: "Speed & motor",
    count: 2,
    icon: Zap,
    gameIds: ["reaction-time", "typing-speed"],
  },
  {
    id: "memory",
    label: "Memory",
    count: 2,
    icon: Brain,
    gameIds: ["number-memory", "visual-memory"],
  },
  {
    id: "focus",
    label: "Focus & math",
    count: 2,
    icon: Focus,
    gameIds: ["color-clash", "speed-math"],
  },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    isHydrated,
    displayBrainScore,
    currentStreak,
    bestStreak,
    todaysOfficialCount,
    hasPlayedOfficialToday,
    openAuthModal,
    cloudUser,
    cloudSyncStatus,
    signOutCloud,
  } = useSharpR();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<CategoryId>("all");
  const navContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onOutsideClick = (e: MouseEvent) => {
      if (
        navContainerRef.current &&
        !navContainerRef.current.contains(e.target as Node)
      ) {
        setMegaOpen(false);
        setProfileOpen(false);
      }
    };
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMegaOpen(false);
        setProfileOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutsideClick);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("mousedown", onOutsideClick);
      document.removeEventListener("keydown", onEscape);
    };
  }, []);

  const closeAllMenus = () => {
    setMegaOpen(false);
    setProfileOpen(false);
    setMobileOpen(false);
  };

  const totalGames = GAMES.length;
  const count = isHydrated ? todaysOfficialCount : 0;
  const streak = isHydrated ? currentStreak : 0;
  const best = isHydrated ? bestStreak : 0;
  const score = isHydrated ? displayBrainScore : 0;

  const currentCategory =
    CATEGORIES.find((c) => c.id === activeCategory) ?? CATEGORIES[0];
  const visibleMegaGames = GAMES.filter((g) =>
    currentCategory.gameIds.includes(g.id)
  );

  const isGamesRoute = pathname.startsWith("/games");
  const isHomeActive = pathname === "/";
  const isDrillsActive = megaOpen || isGamesRoute;
  const isDashboardActive = pathname.startsWith("/dashboard");
  const isResearchActive = pathname.startsWith("/research");

  const avatarUrl =
    typeof cloudUser?.user_metadata?.avatar_url === "string"
      ? cloudUser.user_metadata.avatar_url
      : null;
  const userInitial = cloudUser?.email
    ? cloudUser.email.charAt(0).toUpperCase()
    : null;

  return (
    <header className="sticky top-0 z-50 w-full bg-space/95 backdrop-blur-md">
      <div ref={navContainerRef} className="relative mx-auto max-w-6xl px-4 sm:px-6">
        {/* SLIM BORDERLESS SINGLE-BAR NAVIGATION (Framer-inspired restraint) */}
        <div className="flex h-14 items-center justify-between gap-4">
          {/* Left: Bare Line-Art Mark + Display Wordmark directly on #0B0B0D */}
          <Link
            href="/"
            onClick={closeAllMenus}
            className="inline-flex shrink-0 items-center transition-opacity hover:opacity-85"
          >
            <DailyBenchmarkLockup
              theme="dark"
              markClassName="h-[26px] w-[26px] sm:h-7 sm:w-7"
              textClassName="text-[19px] sm:text-[21px]"
            />
          </Link>

          {/* Center-Right: Clean Plain-Text Nav Links (No borders, no pills; Signal Red on active page only) */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 md:flex lg:gap-9"
          >
            <Link
              href="/"
              onClick={closeAllMenus}
              aria-current={isHomeActive ? "page" : undefined}
              className={cn(
                "text-[14px] font-medium transition-colors",
                isHomeActive ? "text-signal" : "text-mid hover:text-mellow"
              )}
            >
              Home
            </Link>

            <button
              type="button"
              onClick={() => {
                setProfileOpen(false);
                setMegaOpen((v) => !v);
              }}
              aria-expanded={megaOpen}
              className={cn(
                "inline-flex items-center gap-1 text-[14px] font-medium transition-colors",
                isDrillsActive ? "text-signal" : "text-mid hover:text-mellow"
              )}
            >
              <span>Drills</span>
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 transition-transform duration-200",
                  megaOpen && "rotate-180"
                )}
              />
            </button>

            <Link
              href="/dashboard"
              onClick={closeAllMenus}
              aria-current={isDashboardActive ? "page" : undefined}
              className={cn(
                "text-[14px] font-medium transition-colors",
                isDashboardActive ? "text-signal" : "text-mid hover:text-mellow"
              )}
            >
              Dashboard
            </Link>

            <Link
              href="/research"
              onClick={closeAllMenus}
              aria-current={isResearchActive ? "page" : undefined}
              className={cn(
                "text-[14px] font-medium transition-colors",
                isResearchActive ? "text-signal" : "text-mid hover:text-mellow"
              )}
            >
              Research
            </Link>
          </nav>

          {/* Far Right: Single Circular Avatar/Profile Trigger (+ minimal mobile menu trigger on < md) */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              aria-label="Profile, streak and daily progress"
              aria-expanded={profileOpen}
              onClick={() => {
                setMegaOpen(false);
                setMobileOpen(false);
                setProfileOpen((v) => !v);
              }}
              className={cn(
                "relative flex h-[34px] w-[34px] items-center justify-center rounded-full bg-gradient-to-tr from-signal via-[#FF6F66] to-mellow p-[1.5px] transition-all duration-200",
                profileOpen
                  ? "scale-[1.04] shadow-[0_0_16px_0px_rgba(255,59,48,0.75),0_0_8px_-1px_rgba(242,239,233,0.4)]"
                  : "shadow-[0_0_11px_-1px_rgba(255,59,48,0.45),0_0_6px_-2px_rgba(242,239,233,0.28)] hover:scale-[1.03] hover:shadow-[0_0_15px_0px_rgba(255,59,48,0.65),0_0_8px_-1px_rgba(242,239,233,0.38)]"
              )}
            >
              <span className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-space-elevated text-mellow">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt="Account avatar"
                    width={32}
                    height={32}
                    className="h-full w-full object-cover"
                  />
                ) : userInitial ? (
                  <span className="text-xs font-bold text-mellow">
                    {userInitial}
                  </span>
                ) : (
                  <User className="h-4 w-4 text-mellow/90" />
                )}
              </span>
            </button>

            <button
              type="button"
              aria-label="Toggle Menu"
              onClick={() => {
                setProfileOpen(false);
                setMobileOpen((v) => !v);
              }}
              className="flex h-8 w-8 touch-manipulation items-center justify-center rounded-full text-mid transition hover:text-mellow md:hidden"
            >
              {mobileOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* AVATAR DROPDOWN (Consolidated Streak, Today's Progress, Brain Score & Account/Auth) */}
        <AnimatePresence>
          {profileOpen && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.98 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="absolute right-4 top-full mt-2 w-72 rounded-2xl border border-mellow/12 bg-space-elevated p-4 shadow-carousel sm:right-6"
            >
              {/* Identity Header */}
              <div className="flex items-center justify-between gap-2 pb-3">
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-mellow">
                    {cloudUser ? cloudUser.email : "Local Profile"}
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-mid">
                    {cloudUser
                      ? cloudSyncStatus === "syncing"
                        ? "Syncing cloud..."
                        : "Cloud sync active"
                      : "Saved on this device"}
                  </div>
                </div>
                {cloudUser && (
                  <span className="h-2 w-2 shrink-0 rounded-full bg-signal" />
                )}
              </div>

              {/* Consolidated Daily Telemetry */}
              <div className="rounded-xl bg-space p-3">
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div>
                    <div className="font-mono text-[9px] uppercase tracking-wider text-mid">
                      Streak
                    </div>
                    <div className="mt-1 inline-flex items-center gap-1 font-archivo text-base tabular-nums text-mellow">
                      <Flame className="h-3.5 w-3.5 fill-signal text-signal" />
                      <span>{streak}d</span>
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-[9px] uppercase tracking-wider text-mid">
                      Today
                    </div>
                    <div className="mt-1 font-archivo text-base tabular-nums text-mellow">
                      {count}/{totalGames}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-[9px] uppercase tracking-wider text-mid">
                      Score
                    </div>
                    <div className="mt-1 font-archivo text-base tabular-nums text-mellow">
                      {score > 0 ? score : "—"}
                    </div>
                  </div>
                </div>

                {/* 6-Drill Completion Dots */}
                <div className="mt-3 flex items-center justify-between border-t border-mellow/10 pt-2.5">
                  <div className="flex items-center gap-1.5">
                    {GAMES.map((g) => {
                      const done = isHydrated && hasPlayedOfficialToday(g.id);
                      return (
                        <span
                          key={g.id}
                          title={`${g.name}: ${done ? "Done today" : "Open"}`}
                          className={cn(
                            "h-2 w-2 rounded-full",
                            done ? "bg-signal" : "bg-mellow/15"
                          )}
                        />
                      );
                    })}
                  </div>
                  <span className="font-mono text-[10px] text-mid">
                    Best {best}d
                  </span>
                </div>
              </div>

              {/* Navigation & Auth Actions */}
              <div className="mt-3 space-y-1">
                <Link
                  href="/dashboard"
                  onClick={closeAllMenus}
                  className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-mellow transition hover:bg-space hover:text-signal"
                >
                  <span>Open 30-day dashboard</span>
                  <ArrowRight className="h-3.5 w-3.5 text-mid" />
                </Link>

                {cloudUser ? (
                  <>
                    <Link
                      href="/account"
                      onClick={closeAllMenus}
                      className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-mellow transition hover:bg-space hover:text-signal"
                    >
                      <span>Account &amp; Sync</span>
                      <ArrowRight className="h-3.5 w-3.5 text-mid" />
                    </Link>

                    <button
                      type="button"
                      onClick={async () => {
                        closeAllMenus();
                        await signOutCloud();
                        router.refresh();
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-mid transition hover:bg-space hover:text-signal"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>Sign out</span>
                    </button>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        closeAllMenus();
                        openAuthModal("login");
                      }}
                      className="flex h-9 items-center justify-center rounded-full border border-mellow/15 text-xs font-semibold text-mellow transition hover:border-mellow/35"
                    >
                      Log in
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        closeAllMenus();
                        openAuthModal("signup");
                      }}
                      className="flex h-9 items-center justify-center rounded-full bg-signal text-xs font-semibold text-mellow transition hover:bg-signal-hover"
                    >
                      Sign up
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* DESKTOP & TABLET DRILLS DROPDOWN */}
        <AnimatePresence>
          {megaOpen && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.985 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="absolute left-4 right-4 top-full mt-2 hidden rounded-[24px] border border-mellow/12 bg-space-elevated p-4 shadow-carousel sm:left-6 sm:right-6 md:block"
            >
              <div className="grid grid-cols-12 gap-4">
                {/* Left Category Sidebar */}
                <div className="col-span-4 space-y-1.5 border-r border-mellow/10 pr-4 lg:col-span-3">
                  {CATEGORIES.map((cat) => {
                    const Icon = cat.icon;
                    const active = activeCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setActiveCategory(cat.id)}
                        className={cn(
                          "flex w-full items-center justify-between rounded-2xl px-3 py-2.5 text-left text-xs font-semibold transition",
                          active
                            ? "bg-signal/15 text-mellow"
                            : "text-mid hover:bg-space hover:text-mellow"
                        )}
                      >
                        <span className="flex items-center gap-2.5">
                          <span
                            className={cn(
                              "chunky-icon flex h-7 w-7 items-center justify-center rounded-xl border",
                              active
                                ? "border-signal/60 text-signal"
                                : "border-mellow/12 text-mellow"
                            )}
                          >
                            <Icon className="h-3.5 w-3.5" />
                          </span>
                          <span>{cat.label}</span>
                        </span>
                        <span
                          className={cn(
                            "font-mono text-[11px]",
                            active ? "text-signal" : "text-mid"
                          )}
                        >
                          {cat.count}
                        </span>
                      </button>
                    );
                  })}

                  <div className="mt-4 rounded-2xl border border-mellow/10 bg-space p-3.5">
                    <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-mid">
                      Today&apos;s Progress
                    </div>
                    <div className="mt-1 flex items-baseline justify-between">
                      <span className="font-archivo text-lg tabular-nums text-mellow">
                        {count}/{totalGames}
                      </span>
                      <span className="font-mono text-[11px] font-bold text-signal">
                        {streak}d streak
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Dark Embossed Game Artwork Grid */}
                <div className="col-span-8 flex flex-col justify-between lg:col-span-9">
                  <div>
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-sm font-bold text-mellow">
                        {currentCategory.label}
                      </span>
                      <span className="font-mono text-xs text-mid">
                        {visibleMegaGames.length} free benchmarks
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
                      {visibleMegaGames.map((game) => {
                        const done =
                          isHydrated && hasPlayedOfficialToday(game.id);
                        return (
                          <Link
                            key={game.id}
                            href={game.route}
                            onClick={closeAllMenus}
                            className="group block"
                          >
                            <div className="aspect-[16/9] w-full overflow-hidden rounded-2xl border border-mellow/12 bg-space transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:border-signal/60">
                              <GameArtworkCard gameId={game.id} size="mini" />
                            </div>
                            <div className="mt-1.5 flex items-center justify-between gap-2 px-0.5">
                              <span className="truncate text-xs font-bold text-mellow transition-colors group-hover:text-signal">
                                {game.name}
                              </span>
                              {done && (
                                <Check className="h-3.5 w-3.5 shrink-0 text-signal" />
                              )}
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-mellow/10 pt-3">
                    <Link
                      href="/research"
                      onClick={closeAllMenus}
                      className="text-xs font-semibold text-mid transition hover:text-signal"
                    >
                      Built on cognitive science →
                    </Link>

                    <Link
                      href="/dashboard"
                      onClick={closeAllMenus}
                      className="inline-flex min-h-[38px] items-center rounded-full bg-signal px-5 text-xs font-semibold text-mellow transition hover:bg-signal-hover"
                    >
                      Open 30-day dashboard
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* MOBILE DRAWER (< md) */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.16 }}
              className="mb-3 overflow-hidden rounded-2xl border border-mellow/12 bg-space-elevated p-4 shadow-carousel md:hidden"
            >
              <ScrollFadeList maxHeightClass="max-h-[64vh]">
                <div className="mb-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-mid">
                  Free Drills ({totalGames})
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {GAMES.map((game) => {
                    const isActive = pathname === game.route;
                    const done = isHydrated && hasPlayedOfficialToday(game.id);
                    return (
                      <Link
                        key={game.id}
                        href={game.route}
                        onClick={closeAllMenus}
                        className={cn(
                          "flex min-h-[48px] items-center justify-between gap-2.5 rounded-xl border px-3 py-2 text-xs font-semibold transition",
                          isActive
                            ? "border-signal/60 bg-signal/15 text-mellow"
                            : "border-mellow/10 bg-space text-mellow hover:border-signal/40"
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <GameDoodleIcon
                            gameId={game.id}
                            className="h-7 w-7"
                          />
                          <span className="truncate">{game.name}</span>
                        </span>
                        {done && (
                          <Check className="h-3.5 w-3.5 shrink-0 text-signal" />
                        )}
                      </Link>
                    );
                  })}
                </div>
              </ScrollFadeList>

              <div className="mt-3 grid grid-cols-3 gap-2 border-t border-mellow/10 pt-3">
                {[
                  { label: "Home", href: "/" },
                  { label: "Dashboard", href: "/dashboard" },
                  { label: "Research", href: "/research" },
                ].map((item) => {
                  const isActive =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeAllMenus}
                      className={cn(
                        "flex min-h-[40px] items-center justify-center rounded-xl text-xs font-medium transition",
                        isActive
                          ? "text-signal"
                          : "text-mid hover:text-mellow"
                      )}
                    >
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
