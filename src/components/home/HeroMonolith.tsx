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

export function HeroMonolith({ progress }: HeroMonolithProps) {
  const prefersReduced = useReducedMotion();

  const smoothProgress = useSpring(progress, {
    stiffness: 110,
    damping: 22,
    mass: 0.45,
  });

  // Seamless crossfade from intact crystal to split halves so there is zero seam at progress = 0
  const intactOpacity = useTransform(smoothProgress, [0, 0.04, 0.12], [1, 1, 0]);
  const splitOpacity = useTransform(smoothProgress, [0, 0.03, 0.1], [0, 0.85, 1]);

  // Upper-left prism shell glides open up-left (dramatic full opening)
  const topLeftX = useTransform(smoothProgress, [0, 1], [0, -72]);
  const topLeftY = useTransform(smoothProgress, [0, 1], [0, -56]);
  const topLeftRotate = useTransform(smoothProgress, [0, 1], [0, -11]);

  // Lower-right prism shell glides open down-right
  const bottomRightX = useTransform(smoothProgress, [0, 1], [0, 72]);
  const bottomRightY = useTransform(smoothProgress, [0, 1], [0, 56]);
  const bottomRightRotate = useTransform(smoothProgress, [0, 1], [0, 11]);

  // Overall expansion as the crystal opens
  const stageScale = useTransform(smoothProgress, [0, 1], [1, 1.08]);

  // Illuminated inner core & precision refraction rings revealed as shells part
  const coreOpacity = useTransform(smoothProgress, [0.06, 0.35, 1], [0, 0.85, 1]);
  const coreScale = useTransform(smoothProgress, [0.06, 1], [0.24, 1.12]);
  const ringOuterRotate = useTransform(smoothProgress, [0, 1], [-25, 85]);
  const ringInnerRotate = useTransform(smoothProgress, [0, 1], [30, -95]);
  const diamondRotate = useTransform(smoothProgress, [0, 1], [45, 180]);
  const bloomScale = useTransform(smoothProgress, [0, 1], [0.5, 1.4]);
  const bloomOpacity = useTransform(smoothProgress, [0, 0.25, 1], [0.22, 0.65, 0.95]);

  // Diagonal energy light slit along the opening fracture
  const seamOpacity = useTransform(
    smoothProgress,
    [0.04, 0.22, 0.78, 1],
    [0, 0.95, 0.55, 0.2]
  );
  const seamScaleX = useTransform(smoothProgress, [0.04, 0.65], [0.15, 1.2]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.08 }}
      className="relative flex items-center justify-center lg:col-span-6"
    >
      <motion.div
        style={prefersReduced ? undefined : { scale: stageScale }}
        animate={prefersReduced ? undefined : { y: [0, -9, 0] }}
        transition={{
          duration: 6.5,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="pointer-events-none relative w-full max-w-[380px] select-none sm:max-w-[440px] lg:max-w-[490px]"
      >
        {/* Ambient indigo/mint glow that intensifies as the prism opens */}
        <motion.div
          aria-hidden="true"
          style={
            prefersReduced
              ? { opacity: 0.25 }
              : { scale: bloomScale, opacity: bloomOpacity }
          }
          className="absolute left-1/2 top-1/2 h-[78%] w-[78%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(136,249,192,0.38)_0%,rgba(99,49,251,0.48)_45%,transparent_74%)] blur-3xl"
        />

        {/* Inner Geometric Core revealed when the crystal opens */}
        {!prefersReduced && (
          <motion.div
            aria-hidden="true"
            style={{ opacity: coreOpacity, scale: coreScale }}
            className="absolute inset-0 flex items-center justify-center"
          >
            {/* Outer Precision Ring */}
            <motion.svg
              style={{ rotate: ringOuterRotate }}
              viewBox="0 0 260 260"
              className="h-[68%] w-[68%] overflow-visible"
            >
              <circle
                cx="130"
                cy="130"
                r="112"
                fill="none"
                stroke="#88F9C0"
                strokeOpacity="0.5"
                strokeWidth="1.2"
                strokeDasharray="6 10"
              />
              <polygon
                points="130,22 224,76 224,184 130,238 36,184 36,76"
                fill="none"
                stroke="#6331FB"
                strokeOpacity="0.75"
                strokeWidth="1.4"
              />
            </motion.svg>

            {/* Inner Counter-Rotating Refraction Ring */}
            <motion.svg
              style={{ rotate: ringInnerRotate }}
              viewBox="0 0 200 200"
              className="absolute h-[46%] w-[46%] overflow-visible"
            >
              <circle
                cx="100"
                cy="100"
                r="76"
                fill="none"
                stroke="#88F9C0"
                strokeOpacity="0.65"
                strokeWidth="1.35"
                strokeDasharray="24 14"
              />
              <rect
                x="44"
                y="44"
                width="112"
                height="112"
                rx="14"
                fill="rgba(99, 49, 251, 0.18)"
                stroke="#88F9C0"
                strokeOpacity="0.6"
                strokeWidth="1.15"
              />
            </motion.svg>

            {/* Luminous Faceted Core */}
            <motion.div
              style={{ rotate: diamondRotate }}
              className="absolute h-20 w-20 rounded-2xl border border-mint/85 bg-gradient-to-br from-mint/55 via-indigo-electric/80 to-onyx shadow-[0_0_55px_rgba(136,249,192,0.7)] sm:h-24 sm:w-24"
            />
          </motion.div>
        )}

        {/* Diagonal Energy Slit Beam */}
        {!prefersReduced && (
          <motion.div
            aria-hidden="true"
            style={{ opacity: seamOpacity, scaleX: seamScaleX }}
            className="absolute left-1/2 top-1/2 h-[2px] w-[82%] -translate-x-1/2 -translate-y-1/2 -rotate-[42deg] bg-gradient-to-r from-transparent via-mint to-transparent blur-[1px]"
          />
        )}

        {/* True-transparent RGBA Prism Stage (zero black background, zero clipped shadows) */}
        <div className="relative aspect-[508/573] w-full">
          {/* Intact Monolith (visible at rest, fades out smoothly once scroll opens it) */}
          <motion.img
            src="/hero-monolith.png?v=2"
            alt="SharpR obsidian and electric indigo prism sculpture"
            width={508}
            height={573}
            style={{
              opacity: prefersReduced ? 1 : intactOpacity,
            }}
            className="absolute inset-0 h-full w-full object-contain"
          />

          {/* Upper-Left Prism Shell */}
          {!prefersReduced && (
            <motion.div
              aria-hidden="true"
              style={{
                opacity: splitOpacity,
                x: topLeftX,
                y: topLeftY,
                rotate: topLeftRotate,
                clipPath: "polygon(0% 0%, 100% 0%, 0% 100%)",
              }}
              className="absolute inset-0 will-change-transform"
            >
              <img
                src="/hero-monolith.png?v=2"
                alt=""
                width={508}
                height={573}
                className="h-full w-full object-contain"
              />
            </motion.div>
          )}

          {/* Lower-Right Prism Shell */}
          {!prefersReduced && (
            <motion.div
              aria-hidden="true"
              style={{
                opacity: splitOpacity,
                x: bottomRightX,
                y: bottomRightY,
                rotate: bottomRightRotate,
                clipPath: "polygon(100% 0%, 100% 100%, 0% 100%)",
              }}
              className="absolute inset-0 will-change-transform"
            >
              <img
                src="/hero-monolith.png?v=2"
                alt=""
                width={508}
                height={573}
                className="h-full w-full object-contain"
              />
            </motion.div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
