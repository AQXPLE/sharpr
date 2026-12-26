"use client";

import React, { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface ScrollFadeListProps {
  children: React.ReactNode;
  className?: string;
  maxHeightClass?: string;
}

/**
 * ScrollFadeList (inspired by dqnamo.com/lab/scroll-fade-list):
 * Clean overflow surface with dynamic top/bottom soft fade masks
 * that appear only when more content is available in that direction.
 */
export function ScrollFadeList({
  children,
  className,
  maxHeightClass = "max-h-[340px]",
}: ScrollFadeListProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [fadeTop, setFadeTop] = useState(false);
  const [fadeBottom, setFadeBottom] = useState(false);

  const updateFades = () => {
    const el = ref.current;
    if (!el) return;
    setFadeTop(el.scrollTop > 4);
    setFadeBottom(el.scrollTop + el.clientHeight < el.scrollHeight - 4);
  };

  useEffect(() => {
    updateFades();
    window.addEventListener("resize", updateFades);
    return () => window.removeEventListener("resize", updateFades);
  }, []);

  const maskImage =
    fadeTop && fadeBottom
      ? "linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%)"
      : fadeTop
        ? "linear-gradient(to bottom, transparent 0%, black 12%, black 100%)"
        : fadeBottom
          ? "linear-gradient(to bottom, black 0%, black 88%, transparent 100%)"
          : undefined;

  return (
    <div
      ref={ref}
      onScroll={updateFades}
      style={maskImage ? { maskImage, WebkitMaskImage: maskImage } : undefined}
      className={cn("overflow-y-auto overscroll-contain", maxHeightClass, className)}
    >
      {children}
    </div>
  );
}
