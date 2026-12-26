"use client";

import React, { useRef } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";

interface InteractiveDialProps {
  src: string;
  alt: string;
}

/**
 * InteractiveDial (inspired by dqnamo.com/lab parallax tilt studies):
 * Pointer-responsive spring tilt on desktop, smooth entrance reveal,
 * zero jitter on touch devices, and full prefers-reduced-motion support.
 */
export function InteractiveDial({ src, alt }: InteractiveDialProps) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);

  const rotateX = useSpring(rawRotateX, { stiffness: 220, damping: 24, mass: 0.6 });
  const rotateY = useSpring(rawRotateY, { stiffness: 220, damping: 24, mass: 0.6 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || e.pointerType !== "mouse") return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;

    rawRotateY.set(px * 10);
    rawRotateX.set(-py * 10);
  };

  const handlePointerLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ perspective: 1000 }}
      className="relative flex w-full items-center justify-center"
    >
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        style={
          prefersReducedMotion
            ? undefined
            : { rotateX, rotateY, transformStyle: "preserve-3d" }
        }
        className="will-change-transform"
      >
        <img
          src={src}
          alt={alt}
          width={1024}
          height={1024}
          fetchPriority="high"
          className="h-auto w-full max-w-[300px] select-none object-contain sm:max-w-[420px] lg:max-w-[520px] [mask-image:radial-gradient(closest-side,black_82%,transparent_100%)]"
        />
      </motion.div>
    </div>
  );
}
