"use client";

import React from "react";
import Link from "next/link";
import {
  motion,
  MotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowUpRight } from "lucide-react";

interface HeroBrainProps {
  /** Normalized 0..1 scroll progress across the pinned hero runway */
  progress: MotionValue<number>;
}

const BRAIN_REGIONS = [
  {
    id: "prefrontal",
    label: "Prefrontal Cortex",
    role: "Working memory & impulse control",
    stat: "4–7 items · ~18s active hold",
    gameLabel: "Number Memory",
    href: "/games/number-memory",
    accent: "text-mint",
    dot: "bg-mint",
    desktopPos: "lg:-left-8 lg:top-2",
    appearRange: [0.40, 0.56] as [number, number],
    slideFrom: { x: -16, y: -8 },
  },
  {
    id: "motor",
    label: "Motor Cortex",
    role: "Reflex speed & finger precision",
    stat: "180–250 ms visual reflex",
    gameLabel: "Reaction Time",
    href: "/games/reaction-time",
    accent: "text-mint-bright",
    dot: "bg-mint-bright",
    desktopPos: "lg:-right-6 lg:top-0",
    appearRange: [0.46, 0.62] as [number, number],
    slideFrom: { x: 16, y: -8 },
  },
  {
    id: "parietal",
    label: "Parietal Lobe",
    role: "Spatial grids & mental math",
    stat: "Visual maps in <120 ms",
    gameLabel: "Visual Memory",
    href: "/games/visual-memory",
    accent: "text-indigo-glow",
    dot: "bg-indigo-glow",
    desktopPos: "lg:-right-6 lg:bottom-4",
    appearRange: [0.52, 0.68] as [number, number],
    slideFrom: { x: 16, y: 8 },
  },
  {
    id: "hippocampus",
    label: "Hippocampus",
    role: "Pattern recall & consolidation",
    stat: "86B neurons · 100T+ synapses",
    gameLabel: "Daily Logbook",
    href: "/dashboard",
    accent: "text-mint",
    dot: "bg-indigo-electric",
    desktopPos: "lg:-left-8 lg:bottom-4",
    appearRange: [0.58, 0.74] as [number, number],
    slideFrom: { x: -16, y: 8 },
  },
];

export function HeroBrain({ progress }: HeroBrainProps) {
  const prefersReduced = useReducedMotion();

  // Snappy GPU-composited spring for locked 60fps tracking
  const smooth = useSpring(progress, {
    stiffness: 280,
    damping: 32,
    mass: 0.2,
  });

  // Stage 1 (0 -> 0.34): Zoom from human head silhouette into the brain
  const headScale = useTransform(smooth, [0, 0.36], [1, 2.15]);
  const headOpacity = useTransform(smooth, [0, 0.16, 0.34], [0.92, 0.75, 0]);

  // Brain zooms forward as head silhouette fades out, then holds crisp
  const brainScale = useTransform(smooth, [0, 0.36, 0.76], [0.68, 1.0, 1.04]);
  const brainY = useTransform(smooth, [0, 0.36], [-18, 0]);

  // Stage 2 (0.28 -> 0.74): Seamless crossfade from intact brain to 4 pre-cut anatomical lobes
  const intactOpacity = useTransform(smooth, [0, 0.28, 0.34], [1, 1, 0]);
  const splitOpacity = useTransform(smooth, [0.27, 0.33, 1], [0, 1, 1]);

  // Pre-split anatomical lobe separation (pure GPU transforms, zero runtime clip-path)
  const preX = useTransform(smooth, [0.30, 0.74], [0, -30]);
  const preY = useTransform(smooth, [0.30, 0.74], [0, -14]);
  const preRot = useTransform(smooth, [0.30, 0.74], [0, -3]);

  const motX = useTransform(smooth, [0.30, 0.74], [0, 2]);
  const motY = useTransform(smooth, [0.30, 0.74], [0, -28]);

  const parX = useTransform(smooth, [0.30, 0.74], [0, 32]);
  const parY = useTransform(smooth, [0.30, 0.74], [0, -10]);
  const parRot = useTransform(smooth, [0.30, 0.74], [0, 3]);

  const tmpX = useTransform(smooth, [0.30, 0.74], [0, 4]);
  const tmpY = useTransform(smooth, [0.30, 0.74], [0, 26]);
  const tmpRot = useTransform(smooth, [0.30, 0.74], [0, 2]);

  // Pure CSS radial aurora behind the brain (zero blur filter -> 60fps locked)
  const glowScale = useTransform(smooth, [0, 0.74], [0.65, 1.25]);
  const glowOpacity = useTransform(smooth, [0, 0.35, 0.74], [0.3, 0.65, 0.95]);

  // Subtle neural connector wireframe revealed between parting lobes
  const neuralLinesOpacity = useTransform(smooth, [0.34, 0.56], [0, 0.85]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
      className="relative flex flex-col items-center justify-center lg:col-span-6"
    >
      {/* Interactive Stage Container */}
      <div className="relative flex w-full max-w-[440px] items-center justify-center lg:h-[490px] lg:max-w-[560px]">
        {/* Pure CSS Radial Glow (zero blur filter cost) */}
        <motion.div
          aria-hidden="true"
          style={
            prefersReduced
              ? { opacity: 0.5 }
              : { scale: glowScale, opacity: glowOpacity }
          }
          className="pointer-events-none absolute left-1/2 top-1/2 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full will-change-transform sm:h-[460px] sm:w-[460px]"
        >
          <div
            className="h-full w-full rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(136,249,192,0.22) 0%, rgba(99,49,251,0.34) 32%, rgba(99,49,251,0.10) 56%, rgba(1,1,13,0) 74%)",
            }}
          />
        </motion.div>

        {/* Stage 1: Editorial Human Head Profile Silhouette (SVG, infinitely sharp on zoom) */}
        {!prefersReduced && (
          <motion.svg
            aria-hidden="true"
            viewBox="0 0 420 460"
            style={{ scale: headScale, opacity: headOpacity }}
            className="pointer-events-none absolute inset-0 m-auto hidden h-[440px] w-[400px] overflow-visible will-change-transform lg:block"
          >
            <defs>
              <linearGradient id="headRimGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#88F9C0" stopOpacity="0.6" />
                <stop offset="50%" stopColor="#6331FB" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#88F9C0" stopOpacity="0.15" />
              </linearGradient>
              <linearGradient id="headFillGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#141030" stopOpacity="0.58" />
                <stop offset="100%" stopColor="#050514" stopOpacity="0.72" />
              </linearGradient>
            </defs>

            {/* Clean left-facing human profile & neck silhouette */}
            <path
              d="M 145 432
                 C 148 378, 166 346, 174 322
                 C 142 316, 122 304, 114 282
                 C 110 270, 114 256, 108 248
                 C 102 242, 92 238, 92 230
                 C 92 222, 102 218, 106 210
                 C 98 198, 78 190, 74 180
                 C 70 170, 86 156, 98 136
                 C 102 82, 146 34, 218 32
                 C 296 30, 344 86, 340 162
                 C 336 226, 304 268, 286 306
                 C 282 342, 314 378, 346 432"
              fill="url(#headFillGrad)"
              stroke="url(#headRimGrad)"
              strokeWidth="1.5"
              strokeLinecap="round"
            />

            {/* Subtle cranial telemetry arc */}
            <path
              d="M 116 112 A 118 118 0 0 1 324 118"
              fill="none"
              stroke="#88F9C0"
              strokeOpacity="0.22"
              strokeWidth="1"
              strokeDasharray="4 8"
            />
          </motion.svg>
        )}

        {/* Stage 2: High-Res Pre-Split 3D Obsidian Brain Assembly */}
        <motion.div
          style={
            prefersReduced
              ? undefined
              : { scale: brainScale, y: brainY }
          }
          className="pointer-events-none relative w-[290px] select-none will-change-transform sm:w-[340px] lg:w-[375px]"
        >
          {/* Subtle inner synaptic hub lines revealed between parting lobes */}
          {!prefersReduced && (
            <motion.svg
              aria-hidden="true"
              viewBox="0 0 400 340"
              style={{ opacity: neuralLinesOpacity }}
              className="absolute inset-0 h-full w-full overflow-visible"
            >
              <g stroke="#88F9C0" strokeOpacity="0.45" strokeWidth="1.1">
                <line x1="200" y1="158" x2="108" y2="116" strokeDasharray="3 5" />
                <line x1="200" y1="158" x2="205" y2="72" strokeDasharray="3 5" />
                <line x1="200" y1="158" x2="296" y2="122" strokeDasharray="3 5" />
                <line x1="200" y1="158" x2="208" y2="232" strokeDasharray="3 5" />
              </g>
              <circle cx="200" cy="158" r="5" fill="#88F9C0" />
              <circle cx="200" cy="158" r="14" fill="none" stroke="#6331FB" strokeOpacity="0.65" strokeWidth="1.2" />
            </motion.svg>
          )}

          <div className="relative aspect-[786/660] w-full">
            {/* Intact Brain (visible at rest & during zoom-in) */}
            <motion.img
              src="/brain-full.png?v=1"
              alt="Daily Benchmark sculpted 3D obsidian and electric indigo brain"
              width={786}
              height={660}
              decoding="async"
              style={{ opacity: prefersReduced ? 1 : intactOpacity }}
              className="absolute inset-0 h-full w-full object-contain will-change-[opacity]"
            />

            {/* 4 Pre-Cut Anatomical Lobes (zero runtime clip-path -> pure GPU compositing) */}
            {!prefersReduced && (
              <>
                <motion.img
                  src="/brain-prefrontal.png?v=1"
                  alt=""
                  aria-hidden="true"
                  width={786}
                  height={660}
                  decoding="async"
                  style={{ opacity: splitOpacity, x: preX, y: preY, rotate: preRot }}
                  className="absolute inset-0 h-full w-full object-contain will-change-transform"
                />
                <motion.img
                  src="/brain-motor.png?v=1"
                  alt=""
                  aria-hidden="true"
                  width={786}
                  height={660}
                  decoding="async"
                  style={{ opacity: splitOpacity, x: motX, y: motY }}
                  className="absolute inset-0 h-full w-full object-contain will-change-transform"
                />
                <motion.img
                  src="/brain-parietal.png?v=1"
                  alt=""
                  aria-hidden="true"
                  width={786}
                  height={660}
                  decoding="async"
                  style={{ opacity: splitOpacity, x: parX, y: parY, rotate: parRot }}
                  className="absolute inset-0 h-full w-full object-contain will-change-transform"
                />
                <motion.img
                  src="/brain-temporal.png?v=1"
                  alt=""
                  aria-hidden="true"
                  width={786}
                  height={660}
                  decoding="async"
                  style={{ opacity: splitOpacity, x: tmpX, y: tmpY, rotate: tmpRot }}
                  className="absolute inset-0 h-full w-full object-contain will-change-transform"
                />
              </>
            )}
          </div>
        </motion.div>

        {/* Stage 3: Desktop Floating Neuroscience Callout Cards (clickable links to drills) */}
        <div className="pointer-events-none absolute inset-0 hidden lg:block">
          {BRAIN_REGIONS.map((region) => (
            <DesktopRegionCard
              key={region.id}
              region={region}
              progress={smooth}
              prefersReduced={Boolean(prefersReduced)}
            />
          ))}
        </div>
      </div>

      {/* Mobile Compact 2x2 Brain Region Cards (clean, zero overlap on phones) */}
      <div className="mt-5 grid w-full grid-cols-2 gap-2.5 lg:hidden">
        {BRAIN_REGIONS.map((region) => (
          <Link
            key={region.id}
            href={region.href}
            className="rounded-2xl border border-white/12 bg-onyx-surface/90 p-3 transition hover:border-mint/50"
          >
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider">
              <span className={`h-1.5 w-1.5 rounded-full ${region.dot}`} />
              <span className={region.accent}>{region.label}</span>
            </div>
            <div className="mt-1 text-[11px] font-medium text-chalk">
              {region.role}
            </div>
            <div className="mt-1 font-mono text-[10px] text-mint">
              {region.stat}
            </div>
          </Link>
        ))}
      </div>
    </motion.div>
  );
}

function DesktopRegionCard({
  region,
  progress,
  prefersReduced,
}: {
  region: (typeof BRAIN_REGIONS)[number];
  progress: MotionValue<number>;
  prefersReduced: boolean;
}) {
  const opacity = useTransform(progress, region.appearRange, [0, 1]);
  const x = useTransform(progress, region.appearRange, [region.slideFrom.x, 0]);
  const y = useTransform(progress, region.appearRange, [region.slideFrom.y, 0]);

  return (
    <motion.div
      style={prefersReduced ? { opacity: 1 } : { opacity, x, y }}
      className={`pointer-events-auto absolute z-20 w-[212px] will-change-transform ${region.desktopPos}`}
    >
      <Link
        href={region.href}
        className="group block rounded-2xl border border-white/15 bg-onyx-surface/92 px-3.5 py-3 shadow-panel backdrop-blur-md transition hover:border-mint/60"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em]">
            <span className={`h-1.5 w-1.5 rounded-full ${region.dot}`} />
            <span className={region.accent}>{region.label}</span>
          </div>
          <ArrowUpRight className="h-3 w-3 text-chalk-subtle transition group-hover:text-mint" />
        </div>

        <div className="mt-1 text-xs font-medium text-chalk">
          {region.role}
        </div>
        <div className="mt-1 font-mono text-[10.5px] font-semibold text-mint">
          {region.stat}
        </div>
        <div className="mt-1.5 border-t border-white/10 pt-1.5 font-mono text-[10px] text-chalk-muted group-hover:text-chalk">
          Trains via {region.gameLabel}
        </div>
      </Link>
    </motion.div>
  );
}
