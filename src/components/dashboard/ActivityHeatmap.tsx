"use client";

import React, { useMemo, useState } from "react";
import { HeatmapDayCell } from "@/lib/storage";
import { cn, parseDateKey } from "@/lib/utils";

interface ActivityHeatmapProps {
  weeks: HeatmapDayCell[][];
}

// 5-step Onyx -> Deep Indigo -> Electric Indigo -> Luminous Tropical Mint scale
const INTENSITY_CLASSES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: "bg-white/[0.05] hover:bg-white/[0.12]",
  1: "bg-[#3B18B8]/70 hover:bg-[#3B18B8]",
  2: "bg-indigo-electric hover:bg-indigo-glow",
  3: "bg-mint/65 hover:bg-mint/85",
  4: "bg-mint shadow-[0_0_10px_rgba(136,249,192,0.45)]",
};

export function ActivityHeatmap({ weeks }: ActivityHeatmapProps) {
  const [hoveredCell, setHoveredCell] = useState<HeatmapDayCell | null>(null);

  const totalPlayedDays = useMemo(() => {
    let count = 0;
    for (const week of weeks) {
      for (const cell of week) {
        if (!cell.isFuture && cell.gamesCount > 0) count++;
      }
    }
    return count;
  }, [weeks]);

  const monthLabels = useMemo(() => {
    let lastMonth = "";
    return weeks.map((week) => {
      const firstRealCell = week.find((c) => !c.isFuture) ?? week[0];
      const month = parseDateKey(firstRealCell.dateKey).toLocaleDateString(
        "en-US",
        { month: "short" }
      );
      if (month !== lastMonth) {
        lastMonth = month;
        return month;
      }
      return "";
    });
  }, [weeks]);

  return (
    <div className="rounded-3xl border border-white/12 bg-onyx-surface/90 p-6 shadow-panel backdrop-blur-xl sm:p-7">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-2xl uppercase tracking-wide text-white sm:text-3xl">
            CONSISTENCY{" "}
            <span className="font-serif lowercase italic tracking-normal text-mint">
              calendar
            </span>
          </h2>
          <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.16em] text-chalk-muted">
            <strong className="text-mint">{totalPlayedDays}</strong> active
            sessions logged across 16 weeks
          </p>
        </div>

        <div className="flex items-center gap-3">
          {hoveredCell && !hoveredCell.isFuture ? (
            <div className="rounded-full border border-mint/35 bg-onyx px-3.5 py-1 font-mono text-[11px] text-chalk">
              <span>{hoveredCell.label}</span>
              <span className="mx-2 text-white/20">//</span>
              {hoveredCell.gamesCount > 0 ? (
                <span className="text-mint">
                  {hoveredCell.gamesCount}/3 · SCORE {hoveredCell.compositeScore}
                </span>
              ) : (
                <span className="text-chalk-subtle">REST DAY</span>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-chalk-subtle">
              <span>Less</span>
              {([0, 1, 2, 3, 4] as const).map((lvl) => (
                <span
                  key={lvl}
                  className={cn(
                    "h-3 w-3 rounded-[3px]",
                    INTENSITY_CLASSES[lvl]
                  )}
                />
              ))}
              <span>Peak</span>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 overflow-x-auto pb-1">
        <div className="inline-flex min-w-full flex-col">
          {/* Month labels */}
          <div className="mb-2 flex items-center gap-1.5 pl-9 font-mono">
            {monthLabels.map((m, idx) => (
              <div
                key={idx}
                className="w-4 flex-1 text-[10px] uppercase tracking-wider text-chalk-subtle"
              >
                {m}
              </div>
            ))}
          </div>

          <div className="flex items-start gap-2">
            {/* Day labels */}
            <div className="grid w-7 shrink-0 grid-rows-7 gap-1.5 font-mono text-[10px] text-chalk-subtle">
              <span className="h-4 leading-4" />
              <span className="h-4 leading-4">Mon</span>
              <span className="h-4 leading-4" />
              <span className="h-4 leading-4">Wed</span>
              <span className="h-4 leading-4" />
              <span className="h-4 leading-4">Fri</span>
              <span className="h-4 leading-4" />
            </div>

            {/* 16 Week Columns */}
            <div className="flex flex-1 justify-between gap-1.5">
              {weeks.map((week, wIdx) => (
                <div key={wIdx} className="grid flex-1 grid-rows-7 gap-1.5">
                  {week.map((cell) => {
                    if (cell.isFuture) {
                      return (
                        <div
                          key={cell.dateKey}
                          className="h-4 w-full min-w-[14px] rounded-[4px] bg-transparent"
                        />
                      );
                    }

                    return (
                      <button
                        key={cell.dateKey}
                        type="button"
                        onMouseEnter={() => setHoveredCell(cell)}
                        onFocus={() => setHoveredCell(cell)}
                        onClick={() => setHoveredCell(cell)}
                        title={`${cell.label}: ${cell.gamesCount}/3 games${
                          cell.compositeScore
                            ? ` (Score ${cell.compositeScore})`
                            : ""
                        }`}
                        className={cn(
                          "h-4 w-full min-w-[14px] rounded-[4px] transition-transform duration-150 hover:scale-125",
                          INTENSITY_CLASSES[cell.intensity],
                          cell.isToday &&
                            "ring-2 ring-mint ring-offset-2 ring-offset-onyx-surface"
                        )}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
