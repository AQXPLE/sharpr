"use client";

import React from "react";
import {
  motion,
  MotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";

interface HeroMonolithProps {
  /** Normalized 0..1 scroll progress across the pinned hero runway */
  progress: MotionValue<number>;
}

const SHARDS = [
  { x: -124, y: -36, r: -48, size: 11, color: "#88F9C0" },
  { x: 128, y: 32, r: 52, size: 10, color: "#88F9C0" },
  { x: -68, y: 114, r: -75, size: 9, color: "#6331FB" },
  { x: 80, y: -112, r: 68, size: 9, color: "#6331FB" },
  { x: -130, y: 62, r: 35, size: 7, color: "#A8FFD2" },
  { x: 120, y: -58, r: -35, size: 7, color: "#8F6BFF" },
];

export function HeroMonolith({ progress }: HeroMonolithProps) {
  const prefersReduced = useReducedMotion();

  // Ultra-responsive spring for crisp 60/120fps scroll tracking
  const smoothProgress = useSpring(progress, {
    stiffness: 300,
    damping: 34,
    mass: 0.2,
  });

  // Complete full opening by 74% of the pinned runway, then hold fully open before unpinning
  const open = useTransform(smoothProgress, [0, 0.74], [0, 1]);

  // Seamless crossfade from intact crystal to pre-split halves (zero seam at rest)
  const intactOpacity = useTransform(open, [0, 0.02, 0.07], [1, 1, 0]);
  const splitOpacity = useTransform(open, [0, 0.015, 0.06], [0, 0.92, 1]);

  // Upper-left obsidian shell glides open up-left (pure GPU transform)
  const topLeftX = useTransform(open, [0, 1], [0, -80]);
  const topLeftY = useTransform(open, [0, 1], [0, -56]);
  const topLeftRotate = useTransform(open, [0, 1], [0, -12]);

  // Lower-right obsidian shell glides open down-right (pure GPU transform)
  const bottomRightX = useTransform(open, [0, 1], [0, 80]);
  const bottomRightY = useTransform(open, [0, 1], [0, 56]);
  const bottomRightRotate = useTransform(open, [0, 1], [0, 12]);

  // Overall presence scale as the crystal unfolds
  const stageScale = useTransform(open, [0, 1], [1, 1.05]);

  // Inner core choreography (pure transform + opacity, ZERO filter/blur repaints)
  const bloomScale = useTransform(open, [0, 1], [0.55, 1.35]);
  const bloomOpacity = useTransform(open, [0, 0.25, 1], [0.22, 0.72, 1]);

  const outerRingOpacity = useTransform(open, [0.08, 0.42, 1], [0, 0.78, 1]);
  const outerRingScale = useTransform(open, [0.08, 1], [0.38, 1.1]);
  const outerRingRotate = useTransform(open, [0, 1], [-28, 88]);

  const midHexOpacity = useTransform(open, [0.12, 0.48, 1], [0, 0.88, 1]);
  const midHexScale = useTransform(open, [0.12, 1], [0.28, 1.05]);
  const midHexRotate = useTransform(open, [0, 1], [36, -96]);

  const coreCrystalOpacity = useTransform(open, [0.06, 0.35, 1], [0, 0.96, 1]);
  const coreCrystalScale = useTransform(open, [0.06, 0.85, 1], [0.22, 1.04, 1]);
  const coreCrystalRotate = useTransform(open, [0, 1], [-16, 10]);

  // Diagonal fracture ignition flare (pure gradient, zero blur filter)
  const seamOpacity = useTransform(open, [0.02, 0.16, 0.52, 0.86], [0, 0.95, 0.4, 0]);
  const seamScaleX = useTransform(open, [0.02, 0.55], [0.1, 1.3]);

  // Orbiting refraction shards
  const shardProgress = useTransform(open, [0.12, 0.9], [0, 1]);
  const shardOpacity = useTransform(open, [0.12, 0.35, 1], [0, 0.9, 1]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
      className="relative flex items-center justify-center lg:col-span-6"
    >
      <motion.div
        style={prefersReduced ? undefined : { scale: stageScale }}
        className="pointer-events-none relative w-full max-w-[360px] select-none will-change-transform sm:max-w-[430px] lg:max-w-[480px]"
      >
        {/* Layer 1: Pure CSS Radial Aurora Bloom (ZERO blur filter -> 60fps locked) */}
        <motion.div
          aria-hidden="true"
          style={
            prefersReduced
              ? { opacity: 0.28 }
              : { scale: bloomScale, opacity: bloomOpacity }
          }
          className="absolute left-1/2 top-1/2 h-[115%] w-[115%] -translate-x-1/2 -translate-y-1/2 rounded-full will-change-transform"
        >
          <div
            className="h-full w-full rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(136,249,192,0.28) 0%, rgba(99,49,251,0.34) 30%, rgba(99,49,251,0.12) 54%, rgba(1,1,13,0) 74%)",
            }}
          />
        </motion.div>

        {/* Layer 2–5: GPU-Composited Geometric Core */}
        {!prefersReduced && (
          <div
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center"
          >
            {/* Outer Precision Telemetry Ring */}
            <motion.svg
              style={{
                opacity: outerRingOpacity,
                scale: outerRingScale,
                rotate: outerRingRotate,
              }}
              viewBox="0 0 320 320"
              className="absolute h-[84%] w-[84%] overflow-visible will-change-transform"
            >
              <circle
                cx="160"
                cy="160"
                r="142"
                fill="none"
                stroke="#88F9C0"
                strokeOpacity="0.32"
                strokeWidth="1"
                strokeDasharray="3 11"
              />
              <circle
                cx="160"
                cy="160"
                r="128"
                fill="none"
                stroke="#6331FB"
                strokeOpacity="0.55"
                strokeWidth="1.25"
                strokeDasharray="48 18 12 18"
              />
              {[0, 90, 180, 270].map((deg) => (
                <line
                  key={deg}
                  x1="160"
                  y1="10"
                  x2="160"
                  y2="24"
                  stroke="#88F9C0"
                  strokeOpacity="0.75"
                  strokeWidth="1.5"
                  transform={`rotate(${deg} 160 160)`}
                />
              ))}
            </motion.svg>

            {/* Mid Counter-Rotating Kinetic Hexagonal Lattice */}
            <motion.svg
              style={{
                opacity: midHexOpacity,
                scale: midHexScale,
                rotate: midHexRotate,
              }}
              viewBox="0 0 260 260"
              className="absolute h-[64%] w-[64%] overflow-visible will-change-transform"
            >
              <polygon
                points="130,18 227,74 227,186 130,242 33,186 33,74"
                fill="none"
                stroke="#88F9C0"
                strokeOpacity="0.55"
                strokeWidth="1.2"
              />
              <polygon
                points="130,38 210,84 210,176 130,222 50,176 50,84"
                fill="rgba(99,49,251,0.12)"
                stroke="#6331FB"
                strokeOpacity="0.75"
                strokeWidth="1.2"
                strokeDasharray="16 8"
              />
              {[
                [130, 18],
                [227, 74],
                [227, 186],
                [130, 242],
                [33, 186],
                [33, 74],
              ].map(([cx, cy], idx) => (
                <circle
                  key={idx}
                  cx={cx}
                  cy={cy}
                  r="3"
                  fill={idx % 2 === 0 ? "#88F9C0" : "#8F6BFF"}
                />
              ))}
            </motion.svg>

            {/* Soft Radial Glow Halo behind Core (replaces expensive SVG drop-shadow filter) */}
            <motion.div
              style={{
                opacity: coreCrystalOpacity,
                scale: coreCrystalScale,
                background:
                  "radial-gradient(circle, rgba(136,249,192,0.45) 0%, rgba(99,49,251,0.32) 42%, rgba(1,1,13,0) 72%)",
              }}
              className="absolute h-[54%] w-[54%] rounded-full will-change-transform"
            />

            {/* Layer 4: Faceted 3D Inner Crystal Core (zero drop-shadow filter) */}
            <motion.svg
              style={{
                opacity: coreCrystalOpacity,
                scale: coreCrystalScale,
                rotate: coreCrystalRotate,
              }}
              viewBox="0 0 180 180"
              className="absolute h-[42%] w-[42%] overflow-visible will-change-transform"
            >
              <defs>
                <linearGradient id="coreFacetTop" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#A8FFD2" stopOpacity="0.95" />
                  <stop offset="55%" stopColor="#6331FB" stopOpacity="0.88" />
                  <stop offset="100%" stopColor="#1B104A" stopOpacity="0.95" />
                </linearGradient>
                <linearGradient id="coreFacetLeft" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#6331FB" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#09061E" stopOpacity="0.95" />
                </linearGradient>
                <linearGradient id="coreFacetRight" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#88F9C0" stopOpacity="0.7" />
                  <stop offset="60%" stopColor="#4A21CE" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#0C0826" stopOpacity="0.95" />
                </linearGradient>
              </defs>

              <polygon
                points="90,14 156,90 90,166 24,90"
                fill="url(#coreFacetLeft)"
                stroke="#88F9C0"
                strokeWidth="1.5"
              />
              <polygon
                points="90,14 156,90 90,76 24,90"
                fill="url(#coreFacetTop)"
                stroke="#88F9C0"
                strokeOpacity="0.75"
                strokeWidth="1"
              />
              <polygon
                points="90,76 156,90 90,166"
                fill="url(#coreFacetRight)"
                stroke="#88F9C0"
                strokeOpacity="0.5"
                strokeWidth="0.9"
              />
              <polygon
                points="90,48 122,90 90,132 58,90"
                fill="rgba(136,249,192,0.22)"
                stroke="#A8FFD2"
                strokeWidth="1.4"
              />
              <circle cx="90" cy="90" r="8" fill="#A8FFD2" />
            </motion.svg>

            {/* Layer 5: Floating Refraction Shards */}
            {SHARDS.map((shard, idx) => (
              <ShardParticle
                key={idx}
                shard={shard}
                progress={shardProgress}
                opacity={shardOpacity}
              />
            ))}
          </div>
        )}

        {/* Layer 6: Diagonal Fracture Ignition Flare (zero blur filter) */}
        {!prefersReduced && (
          <motion.div
            aria-hidden="true"
            style={{ opacity: seamOpacity, scaleX: seamScaleX }}
            className="absolute left-1/2 top-1/2 h-[2px] w-[92%] -translate-x-1/2 -translate-y-1/2 -rotate-[49deg] bg-gradient-to-r from-transparent via-mint to-transparent will-change-transform"
          />
        )}

        {/* High-Res Pre-Split Transparent RGBA Prism Stage (ZERO runtime clip-path -> pure GPU compositing) */}
        <div className="relative aspect-[699/817] w-full">
          {/* Intact Monolith (visible at rest) */}
          <motion.img
            src="/hero-monolith.png?v=3"
            alt="SharpR obsidian and electric indigo prism sculpture"
            width={699}
            height={817}
            decoding="async"
            style={{
              opacity: prefersReduced ? 1 : intactOpacity,
            }}
            className="absolute inset-0 h-full w-full object-contain will-change-[opacity]"
          />

          {/* Pre-Split Upper-Left Prism Shell */}
          {!prefersReduced && (
            <motion.img
              src="/hero-monolith-top.png?v=1"
              alt=""
              aria-hidden="true"
              width={699}
              height={817}
              decoding="async"
              style={{
                opacity: splitOpacity,
                x: topLeftX,
                y: topLeftY,
                rotate: topLeftRotate,
              }}
              className="absolute inset-0 h-full w-full object-contain will-change-transform"
            />
          )}

          {/* Pre-Split Lower-Right Prism Shell */}
          {!prefersReduced && (
            <motion.img
              src="/hero-monolith-bottom.png?v=1"
              alt=""
              aria-hidden="true"
              width={699}
              height={817}
              decoding="async"
              style={{
                opacity: splitOpacity,
                x: bottomRightX,
                y: bottomRightY,
                rotate: bottomRightRotate,
              }}
              className="absolute inset-0 h-full w-full object-contain will-change-transform"
            />
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

function ShardParticle({
  shard,
  progress,
  opacity,
}: {
  shard: (typeof SHARDS)[number];
  progress: MotionValue<number>;
  opacity: MotionValue<number>;
}) {
  const x = useTransform(progress, [0, 1], [0, shard.x]);
  const y = useTransform(progress, [0, 1], [0, shard.y]);
  const rotate = useTransform(progress, [0, 1], [0, shard.r]);
  const scale = useTransform(progress, [0, 1], [0.2, 1]);

  return (
    <motion.div
      style={{
        x,
        y,
        rotate,
        scale,
        opacity,
        width: shard.size,
        height: shard.size,
        borderColor: shard.color,
        backgroundColor: `${shard.color}33`,
      }}
      className="absolute rotate-45 rounded-[2px] border will-change-transform"
    />
  );
}
