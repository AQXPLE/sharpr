"use client";

import React from "react";
import { CoreGameId } from "@/lib/types";
import { cn } from "@/lib/utils";

interface GameArtworkCardProps {
  gameId: CoreGameId;
  size?: "mini" | "carousel";
  className?: string;
}

/**
 * Dark-style-board inspired embossed hardware artwork per game
 * strictly in Space Black (#0B0B0D / #141416), Mellow White (#F2EFE9),
 * Signal Red (#FF3B30), and Mid-Gray (#8A8A8E).
 */
export function GameArtworkCard({
  gameId,
  size = "carousel",
  className,
}: GameArtworkCardProps) {
  const isMini = size === "mini";

  return (
    <div
      className={cn(
        "relative flex h-full w-full select-none flex-col items-center justify-center overflow-hidden bg-[#0F0F12] text-mellow",
        isMini ? "p-3" : "p-7 sm:p-10",
        className
      )}
    >
      {/* Subtle architectural hairline rhythm matching Image 2 moodboard */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex justify-around opacity-[0.045]"
      >
        <span className="h-full w-px bg-mellow" />
        <span className="h-full w-px bg-mellow" />
        <span className="h-full w-px bg-mellow" />
        <span className="h-full w-px bg-mellow" />
      </div>

      {gameId === "reaction-time" && (
        <div
          className={cn(
            "chunky-icon relative flex items-center justify-between rounded-[22px] border border-mellow/12",
            isMini ? "w-full gap-2 px-3 py-2.5" : "w-full max-w-[380px] gap-5 px-6 py-5"
          )}
        >
          <div className="flex items-center gap-3">
            <span
              className={cn(
                "flex items-center justify-center rounded-full border border-signal/40 bg-signal/15",
                isMini ? "h-6 w-6" : "h-11 w-11"
              )}
            >
              <span
                className={cn(
                  "rounded-full bg-signal",
                  isMini ? "h-2.5 w-2.5" : "h-4 w-4"
                )}
              />
            </span>
            <div>
              <div
                className={cn(
                  "font-brand tracking-[0.12em] text-mellow tabular-nums",
                  isMini ? "text-sm" : "text-3xl sm:text-4xl"
                )}
              >
                194
              </div>
              {!isMini && (
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-mid">
                  Milliseconds
                </div>
              )}
            </div>
          </div>

          <span
            className={cn(
              "rounded-full bg-signal font-mono font-bold uppercase text-mellow",
              isMini ? "px-2 py-0.5 text-[8px]" : "px-3.5 py-1.5 text-[11px]"
            )}
          >
            MS
          </span>
        </div>
      )}

      {gameId === "number-memory" && (
        <div className="relative flex flex-col items-center">
          <div className={cn("flex items-center", isMini ? "gap-1" : "gap-2.5")}>
            {(isMini ? ["8", "4", "2", "9"] : ["8", "4", "2", "9", "1", "7"]).map(
              (digit, i) => (
                <span
                  key={i}
                  className={cn(
                    "chunky-icon flex items-center justify-center rounded-xl border font-brand tabular-nums",
                    i === (isMini ? 2 : 3)
                      ? "border-signal/60 text-signal"
                      : "border-mellow/12 text-mellow",
                    isMini
                      ? "h-8 w-7 text-xs"
                      : "h-16 w-12 text-2xl sm:h-20 sm:w-14 sm:text-3xl"
                  )}
                >
                  {digit}
                </span>
              )
            )}
          </div>
          {!isMini && (
            <div className="mt-5 h-1.5 w-48 overflow-hidden rounded-full bg-mellow/10">
              <div className="h-full w-2/3 rounded-full bg-signal" />
            </div>
          )}
        </div>
      )}

      {gameId === "visual-memory" && (
        <div
          className={cn(
            "chunky-icon relative grid grid-cols-4 rounded-[22px] border border-mellow/12",
            isMini ? "gap-1.5 p-2.5" : "gap-2.5 p-5"
          )}
        >
          {[
            0, 1, 0, 0,
            0, 2, 1, 0,
            1, 0, 0, 2,
            0, 0, 1, 0,
          ].map((state, i) => (
            <span
              key={i}
              className={cn(
                "rounded-full",
                isMini ? "h-3.5 w-3.5" : "h-8 w-8 sm:h-9 sm:w-9",
                state === 2
                  ? "bg-signal"
                  : state === 1
                    ? "bg-mellow"
                    : "bg-space border border-mellow/10"
              )}
            />
          ))}
        </div>
      )}

      {gameId === "typing-speed" && (
        <div className="relative flex flex-col items-center">
          <div className={cn("flex items-end", isMini ? "gap-1.5" : "gap-3")}>
            <span
              className={cn(
                "chunky-icon flex items-center justify-center rounded-2xl border border-mellow/12 font-brand text-mid",
                isMini ? "h-8 w-8 text-[10px]" : "h-16 w-16 text-lg"
              )}
            >
              A
            </span>
            <span
              className={cn(
                "chunky-icon-mellow flex flex-col items-center justify-center rounded-2xl font-brand text-space",
                isMini ? "h-10 w-10 text-xs" : "h-20 w-20 text-2xl"
              )}
            >
              <span>S</span>
              <span
                className={cn(
                  "rounded-full bg-signal",
                  isMini ? "mt-0.5 h-0.5 w-3" : "mt-1.5 h-1 w-6"
                )}
              />
            </span>
            <span
              className={cn(
                "chunky-icon flex items-center justify-center rounded-2xl border border-mellow/12 font-brand text-mid",
                isMini ? "h-8 w-8 text-[10px]" : "h-16 w-16 text-lg"
              )}
            >
              D
            </span>
          </div>
          {!isMini && (
            <div className="mt-5 flex items-center gap-2 font-brand text-xs tracking-[0.16em] text-mellow">
              <span>98 WPM</span>
              <span className="h-1.5 w-1.5 rounded-full bg-signal" />
              <span className="text-mid">99% ACC</span>
            </div>
          )}
        </div>
      )}

      {gameId === "color-clash" && (
        <div className="relative flex items-center justify-center">
          <div
            className={cn(
              "chunky-icon relative flex items-center justify-center rounded-full border border-mellow/18",
              isMini ? "h-12 w-12 -mr-3" : "h-28 w-28 -mr-7 sm:h-32 sm:w-32"
            )}
          >
            <span
              className={cn(
                "rounded-full bg-mellow",
                isMini ? "h-3 w-3" : "h-6 w-6"
              )}
            />
          </div>
          <div
            className={cn(
              "relative flex items-center justify-center rounded-full border border-signal/80 bg-signal/25",
              isMini ? "h-12 w-12" : "h-28 w-28 sm:h-32 sm:w-32"
            )}
          >
            <span
              className={cn(
                "rounded-full bg-signal",
                isMini ? "h-3 w-3" : "h-6 w-6"
              )}
            />
          </div>
        </div>
      )}

      {gameId === "speed-math" && (
        <div className={cn("relative flex items-center", isMini ? "gap-2" : "gap-5")}>
          <div
            className={cn(
              "chunky-icon flex items-center justify-center rounded-2xl border border-mellow/12 font-archivo text-mellow",
              isMini ? "h-10 w-10 text-lg" : "h-24 w-24 text-5xl"
            )}
          >
            +
          </div>
          <div
            className={cn(
              "flex items-center justify-center rounded-2xl border border-signal/80 bg-signal font-archivo text-mellow",
              isMini ? "h-10 w-10 text-lg" : "h-24 w-24 text-5xl"
            )}
          >
            =
          </div>
        </div>
      )}
    </div>
  );
}
