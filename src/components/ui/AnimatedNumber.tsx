"use client";

import React, { useEffect, useRef, useState } from "react";
import { animate, useInView } from "framer-motion";

interface AnimatedNumberProps {
  value: number;
  decimals?: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
  formatThousands?: boolean;
}

export function AnimatedNumber({
  value,
  decimals = 0,
  duration = 0.85,
  prefix = "",
  suffix = "",
  className = "",
  formatThousands = true,
}: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(ref, { once: true, amount: "some" });
  const prevValueRef = useRef<number>(value);
  const hasAnimatedRef = useRef<boolean>(false);
  const [display, setDisplay] = useState<number>(value);

  useEffect(() => {
    if (!isInView) return;

    const from = hasAnimatedRef.current ? prevValueRef.current : 0;
    hasAnimatedRef.current = true;

    const controls = animate(from, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate(latest) {
        setDisplay(latest);
      },
    });

    prevValueRef.current = value;
    return () => controls.stop();
  }, [value, duration, isInView]);

  const formattedNumber = (() => {
    const fixed = display.toFixed(decimals);
    if (!formatThousands) return fixed;
    const [intPart, decPart] = fixed.split(".");
    const withCommas = Number(intPart).toLocaleString("en-US");
    return decPart !== undefined ? `${withCommas}.${decPart}` : withCommas;
  })();

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {formattedNumber}
      {suffix}
    </span>
  );
}
