"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

const GLYPHS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

interface ScrambleTextProps {
  text: string;
  className?: string;
  scrambleOnHover?: boolean;
  scrambleOnMount?: boolean;
}

/**
 * ScrambleText (inspired by dqnamo.com/lab/scramble-text):
 * Crisp, restrained character-settle micro-interaction that respects reduced motion.
 */
export function ScrambleText({
  text,
  className,
  scrambleOnHover = false,
  scrambleOnMount = false,
}: ScrambleTextProps) {
  const prefersReducedMotion = useReducedMotion();
  const [display, setDisplay] = useState(text);
  const frameRef = useRef<number | null>(null);

  const runScramble = useCallback(() => {
    if (prefersReducedMotion) {
      setDisplay(text);
      return;
    }
    if (frameRef.current) cancelAnimationFrame(frameRef.current);

    let frame = 0;
    const totalFrames = Math.max(10, Math.min(20, text.length * 2));

    const tick = () => {
      frame += 1;
      const progress = frame / totalFrames;
      const settledCount = Math.floor(progress * text.length);

      let out = "";
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (ch === " " || ch === "/" || ch === "." || i < settledCount) {
          out += ch;
        } else {
          out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
      }
      setDisplay(out);

      if (frame < totalFrames) {
        frameRef.current = requestAnimationFrame(tick);
      } else {
        setDisplay(text);
      }
    };

    frameRef.current = requestAnimationFrame(tick);
  }, [prefersReducedMotion, text]);

  useEffect(() => {
    setDisplay(text);
    if (scrambleOnMount) {
      runScramble();
    }
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [text, scrambleOnMount, runScramble]);

  return (
    <span
      onMouseEnter={scrambleOnHover ? runScramble : undefined}
      className={className}
    >
      {display}
    </span>
  );
}
