"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { DoodleTicks, HandUnderline } from "@/components/editorial/Doodles";
import { GameArtworkCard } from "@/components/editorial/GameArtworkCard";
import { useSharpR } from "@/context/SharpRContext";
import { formatRawScore, GAMES, GameConfig } from "@/lib/scoring";
import { cn } from "@/lib/utils";

const CARD_TILT_CLASSES = [
  "-rotate-[1.6deg]",
  "rotate-[1.4deg]",
  "-rotate-[1.3deg]",
  "rotate-[1.5deg]",
  "-rotate-[1.4deg]",
  "rotate-[1.3deg]",
];

interface CardProps {
  game: GameConfig;
  idx: number;
  totalFormatted: string;
  done: boolean;
  todayText: string | null;
  pbText: string | null;
  className?: string;
}

const GameLogoCard = React.memo(function GameLogoCard({
  game,
  idx,
  totalFormatted,
  done,
  todayText,
  pbText,
  className,
}: CardProps) {
  const tiltClass = CARD_TILT_CLASSES[idx % CARD_TILT_CLASSES.length];

  return (
    <article
      data-carousel-card
      className={cn(
        "group relative shrink-0 transition-transform duration-300 ease-out hover:rotate-0 hover:-translate-y-1.5",
        tiltClass,
        className
      )}
      style={{
        transform: "translateZ(0)",
        backfaceVisibility: "hidden",
      }}
    >
      <Link
        href={game.route}
        className="block rounded-[28px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal"
      >
        {/* Elevated Space Black Card Container */}
        <div className="relative overflow-hidden rounded-[28px] border border-mellow/12 bg-space-elevated p-2.5 shadow-[0_22px_44px_-16px_rgba(0,0,0,0.85)] sm:p-3">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[20px] border border-mellow/[0.07]">
            <GameArtworkCard gameId={game.id} size="carousel" />
          </div>

          {/* Top-right personal status pill (only shown when user has a real score — avoids repeating category badge) */}
          {(done && todayText) || pbText ? (
            <div className="absolute right-6 top-6 flex items-center gap-2">
              {done && todayText ? (
                <span className="rounded-full bg-signal px-3 py-1 font-mono text-[11px] font-bold text-mellow">
                  Today {todayText}
                </span>
              ) : (
                <span className="rounded-full border border-mellow/15 bg-space/90 px-3 py-1 font-mono text-[11px] font-semibold text-mellow">
                  Best {pbText}
                </span>
              )}
            </div>
          ) : null}
        </div>

        {/* Overlapping bottom-left Mellow White title plaque */}
        <div className="relative z-10 -mt-9 flex flex-col items-start justify-between gap-3 px-4 sm:-mt-11 sm:flex-row sm:items-end sm:px-6">
          <div className="rounded-2xl border border-mellow/15 bg-mellow px-4 py-3 text-space shadow-[0_12px_28px_-10px_rgba(0,0,0,0.75)] sm:px-5 sm:py-3.5">
            <div className="flex items-center gap-2 font-brand text-[10px] tracking-[0.14em] text-signal">
              <span>
                {game.indexLabel} / {totalFormatted}
              </span>
              <span className="text-space/25">·</span>
              <span className="font-mono text-[11px] font-semibold tracking-normal text-space/65">
                {game.badgeText}
              </span>
            </div>
            <h3 className="mt-1.5 font-archivo text-2xl leading-none tracking-tight text-space transition-colors group-hover:text-signal sm:text-3xl">
              {game.name}
            </h3>
          </div>

          <span className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-signal px-5 text-xs font-semibold text-mellow transition-colors group-hover:bg-signal-hover">
            <span>Play</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>

        <p className="mt-3 max-w-lg px-4 text-[15px] leading-relaxed text-mid sm:px-6">
          {game.description}
        </p>
      </Link>
    </article>
  );
});

/**
 * Locked 60/120fps scroll-driven horizontal games showcase in Space Black / Mellow White / Signal Red.
 */
export function GamesCarousel() {
  const {
    isHydrated,
    hasPlayedOfficialToday,
    getTodaysOfficialAttempt,
    state,
  } = useSharpR();

  const total = GAMES.length;
  const formattedTotal = String(total).padStart(2, "0");

  const runwayRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const counterRef = useRef<HTMLSpanElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const prevBtnRef = useRef<HTMLButtonElement | null>(null);
  const nextBtnRef = useRef<HTMLButtonElement | null>(null);
  const activeIdxRef = useRef<number>(0);

  useEffect(() => {
    const runway = runwayRef.current;
    const track = trackRef.current;
    if (!runway || !track) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let maxTravel = 0;
    let runwayTop = 0;
    let scrollableDist = 1;
    let targetX = 0;
    let currentX = 0;
    let rafId = 0;
    let lastTime = 0;

    const syncHud = (progress: number) => {
      const idx = Math.min(
        total - 1,
        Math.max(0, Math.round(progress * (total - 1)))
      );
      if (idx !== activeIdxRef.current) {
        activeIdxRef.current = idx;
        if (counterRef.current) {
          counterRef.current.textContent = String(idx + 1).padStart(2, "0");
        }
        if (prevBtnRef.current) {
          prevBtnRef.current.disabled = idx === 0;
          prevBtnRef.current.style.opacity = idx === 0 ? "0.35" : "1";
        }
        if (nextBtnRef.current) {
          nextBtnRef.current.disabled = idx === total - 1;
          nextBtnRef.current.style.opacity = idx === total - 1 ? "0.35" : "1";
        }
      }
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${Math.max(
          0.08,
          Math.min(1, progress)
        )})`;
      }
    };

    const measure = () => {
      const rect = runway.getBoundingClientRect();
      runwayTop = window.scrollY + rect.top;
      scrollableDist = Math.max(1, runway.offsetHeight - window.innerHeight);
      maxTravel = Math.max(0, track.scrollWidth - window.innerWidth + 100);
      const rawProgress = Math.max(
        0,
        Math.min(1, (window.scrollY - runwayTop) / scrollableDist)
      );
      targetX = rawProgress * maxTravel;
      currentX = targetX;
      track.style.transform = `translate3d(${-currentX.toFixed(2)}px, 0, 0)`;
      syncHud(rawProgress);
    };

    const tick = (now: number) => {
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0.016;
      lastTime = now;

      if (prefersReducedMotion) {
        currentX = targetX;
      } else {
        const alpha = 1 - Math.exp(-18 * dt);
        currentX += (targetX - currentX) * alpha;
      }

      if (Math.abs(targetX - currentX) < 0.08) {
        currentX = targetX;
        track.style.transform = `translate3d(${-currentX.toFixed(2)}px, 0, 0)`;
        rafId = 0;
        lastTime = 0;
        return;
      }

      track.style.transform = `translate3d(${-currentX.toFixed(2)}px, 0, 0)`;
      rafId = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      const rawProgress = Math.max(
        0,
        Math.min(1, (window.scrollY - runwayTop) / scrollableDist)
      );
      targetX = rawProgress * maxTravel;
      syncHud(rawProgress);

      if (!rafId) {
        lastTime = 0;
        rafId = requestAnimationFrame(tick);
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(runway);
    ro.observe(track);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
    };
  }, [total]);

  const scrollDesktopBy = (delta: number) => {
    const runway = runwayRef.current;
    if (!runway) return;
    const nextIdx = Math.max(0, Math.min(total - 1, activeIdxRef.current + delta));
    const rect = runway.getBoundingClientRect();
    const runwayTop = window.scrollY + rect.top;
    const scrollableDist = Math.max(1, runway.offsetHeight - window.innerHeight);
    const targetY = runwayTop + (nextIdx / (total - 1)) * scrollableDist;
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  const mobileScrollerRef = useRef<HTMLDivElement | null>(null);
  const [mobileActiveIdx, setMobileActiveIdx] = useState(0);

  useEffect(() => {
    const el = mobileScrollerRef.current;
    if (!el) return;
    const handleScroll = () => {
      const cards = Array.from(
        el.querySelectorAll<HTMLElement>("[data-carousel-card]")
      );
      if (cards.length === 0) return;
      const containerCenter = el.scrollLeft + el.clientWidth / 2;
      let closestIdx = 0;
      let minDist = Infinity;
      cards.forEach((card, idx) => {
        const cardCenter = card.offsetLeft + card.offsetWidth / 2;
        const dist = Math.abs(cardCenter - containerCenter);
        if (dist < minDist) {
          minDist = dist;
          closestIdx = idx;
        }
      });
      setMobileActiveIdx(closestIdx);
    };
    el.addEventListener("scroll", handleScroll, { passive: true });
    return () => el.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollMobileToCard = (targetIdx: number) => {
    const el = mobileScrollerRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(total - 1, targetIdx));
    const card = el.querySelectorAll<HTMLElement>("[data-carousel-card]")[
      clamped
    ];
    card?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  };

  const formattedMobileIndex = String(mobileActiveIdx + 1).padStart(2, "0");

  return (
    <section className="border-t border-mellow/10 bg-space">
      {/* DESKTOP (lg+): LOCKED 60/120FPS GPU-COMPOSITED SCROLL-DRIVEN RUNWAY */}
      <div
        ref={runwayRef}
        className="relative hidden lg:block"
        style={{ height: "300vh" }}
      >
        <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden pt-16">
          <div className="mx-auto w-full max-w-6xl px-6">
            <div className="flex items-end justify-between gap-6">
              <div>
                <span className="font-brand text-[11px] uppercase tracking-[0.18em] text-signal">
                  Daily Drills
                </span>
                <h2 className="mt-2 font-archivo text-4xl tracking-tight text-mellow xl:text-5xl">
                  Six{" "}
                  <span className="relative inline-block">
                    benchmarks
                    <HandUnderline
                      color="#FF3B30"
                      className="absolute -bottom-1.5 left-0 h-3.5 w-full"
                    />
                  </span>
                  , one score.
                </h2>
              </div>

              <p className="max-w-sm text-[15px] leading-relaxed text-mid">
                Keep scrolling to glide through all six tests. Your first
                official run each day builds your Brain Score.
              </p>
            </div>
          </div>

          {/* Single GPU-Promoted Horizontal Track */}
          <div className="mt-8 w-full overflow-visible">
            <div
              ref={trackRef}
              className="flex w-max items-start gap-12 pl-[max(2rem,calc((100vw-72rem)/2+1.5rem))] pr-[22vw] pt-4"
              style={{
                willChange: "transform",
                transform: "translate3d(0, 0, 0)",
                contain: "layout style",
              }}
            >
              {GAMES.map((game, idx) => {
                const done = isHydrated && hasPlayedOfficialToday(game.id);
                const todayAttempt = isHydrated
                  ? getTodaysOfficialAttempt(game.id)
                  : undefined;
                const pb = isHydrated ? state.personalBests[game.id] : null;

                return (
                  <GameLogoCard
                    key={game.id}
                    game={game}
                    idx={idx}
                    totalFormatted={formattedTotal}
                    done={done}
                    todayText={
                      todayAttempt
                        ? formatRawScore(game.id, todayAttempt.rawValue)
                        : null
                    }
                    pbText={pb ? formatRawScore(game.id, pb.rawValue) : null}
                    className="w-[540px] xl:w-[590px]"
                  />
                );
              })}
            </div>
          </div>

          {/* Bottom Bar: Live DOM Counter + Signal Red Progress Hairline + Prev/Next */}
          <div className="mx-auto mt-6 w-full max-w-6xl px-6">
            <div className="relative h-[2px] w-full overflow-hidden rounded-full bg-mellow/12">
              <div
                ref={progressBarRef}
                className="h-full w-full origin-left bg-signal"
                style={{
                  transform: "scaleX(0.08)",
                  willChange: "transform",
                }}
              />
            </div>

            <div className="flex items-center justify-between gap-4 pt-4">
              <div className="flex items-baseline gap-3">
                <span
                  ref={counterRef}
                  className="font-brand text-2xl tabular-nums text-mellow"
                >
                  01
                </span>
                <span className="font-mono text-sm text-signal">——</span>
                <span className="font-brand text-sm tabular-nums text-mid">
                  {formattedTotal}
                </span>
                <DoodleTicks color="#FF3B30" className="ml-1 h-5 w-6" />
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-mid">
                  <span>Scroll to explore</span>
                  <ArrowRight className="h-3.5 w-3.5 text-signal" />
                </div>

                <div className="flex items-center gap-2">
                  <button
                    ref={prevBtnRef}
                    type="button"
                    aria-label="Previous game"
                    disabled
                    onClick={() => scrollDesktopBy(-1)}
                    style={{ opacity: 0.35 }}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-mellow/15 bg-space-elevated text-mellow transition hover:border-signal hover:text-signal"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <button
                    ref={nextBtnRef}
                    type="button"
                    aria-label="Next game"
                    onClick={() => scrollDesktopBy(1)}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-mellow/15 bg-space-elevated text-mellow transition hover:border-signal hover:text-signal"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE & TABLET (< lg): NATIVE SWIPEABLE HORIZONTAL CAROUSEL */}
      <div className="py-14 sm:py-20 lg:hidden">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <span className="font-brand text-[11px] uppercase tracking-[0.18em] text-signal">
            Daily Drills
          </span>
          <h2 className="mt-2 font-archivo text-3xl tracking-tight text-mellow sm:text-4xl">
            Six{" "}
            <span className="relative inline-block">
              benchmarks
              <HandUnderline
                color="#FF3B30"
                className="absolute -bottom-1.5 left-0 h-3.5 w-full"
              />
            </span>
            , one score.
          </h2>
          <p className="mt-3 max-w-md text-[15px] leading-relaxed text-mid">
            Swipe through all six tests. Your first official run each day builds
            your Brain Score, with unlimited free practice anytime.
          </p>
        </div>

        <div className="relative mt-8">
          <div
            ref={mobileScrollerRef}
            className="no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto px-5 pb-8 pt-4 sm:gap-10 sm:px-[10vw]"
          >
            {GAMES.map((game, idx) => {
              const done = isHydrated && hasPlayedOfficialToday(game.id);
              const todayAttempt = isHydrated
                ? getTodaysOfficialAttempt(game.id)
                : undefined;
              const pb = isHydrated ? state.personalBests[game.id] : null;

              return (
                <GameLogoCard
                  key={game.id}
                  game={game}
                  idx={idx}
                  totalFormatted={formattedTotal}
                  done={done}
                  todayText={
                    todayAttempt
                      ? formatRawScore(game.id, todayAttempt.rawValue)
                      : null
                  }
                  pbText={pb ? formatRawScore(game.id, pb.rawValue) : null}
                  className="w-[84vw] max-w-[540px] snap-center sm:w-[500px]"
                />
              );
            })}
          </div>
        </div>

        <div className="mx-auto mt-1 max-w-6xl px-4 sm:px-6">
          <div className="flex items-center justify-between gap-4 border-t border-mellow/10 pt-4">
            <div className="flex items-baseline gap-2.5">
              <span className="font-brand text-xl tabular-nums text-mellow">
                {formattedMobileIndex}
              </span>
              <span className="font-mono text-xs text-signal">——</span>
              <span className="font-brand text-xs tabular-nums text-mid">
                {formattedTotal}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="font-mono text-xs font-semibold text-mid">
                Swipe to explore →
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Previous game"
                  onClick={() => scrollMobileToCard(mobileActiveIdx - 1)}
                  disabled={mobileActiveIdx === 0}
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full border border-mellow/15 bg-space-elevated text-mellow",
                    mobileActiveIdx === 0 && "opacity-35"
                  )}
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next game"
                  onClick={() => scrollMobileToCard(mobileActiveIdx + 1)}
                  disabled={mobileActiveIdx === total - 1}
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full border border-mellow/15 bg-space-elevated text-mellow",
                    mobileActiveIdx === total - 1 && "opacity-35"
                  )}
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
