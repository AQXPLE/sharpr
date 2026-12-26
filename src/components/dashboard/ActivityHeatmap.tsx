"use client";

import React, { useMemo, useState } from "react";
import { HeatmapDayCell } from "@/lib/storage";
import { cn, parseDateKey } from "@/lib/utils";

interface ActivityHeatmapProps {
  weeks: HeatmapDayCell[][];
}

// 5-step Space Black -> Signal Red intensity scale
const INTENSITY_CLASSES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: "bg-space-subtle hover:bg-[#26262C]",
  1: "bg-signal/25 hover:bg-signal/40",
  2: "bg-signal/50 hover:bg-signal/65",
  3: "bg-signal/80 hover:bg-signal/95",
  4: "bg-signal hover:bg-[#FF554B]",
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
    <div className="rounded-[28px] border border-mellow/10 bg-space-elevated p-6 shadow-card sm:p-7">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-archivo text-xl tracking-tight text-mellow sm:text-2xl">
            Consistency Calendar
          </h2>
          <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-mid">
            <strong className="text-signal">{totalPlayedDays}</strong> active
            sessions logged across 16 weeks
          </p>
        </div>

        <div className="flex items-center gap-3">
          {hoveredCell && !hoveredCell.isFuture ? (
            <div className="rounded-full border border-mellow/12 bg-space px-3.5 py-1 font-mono text-[11px] text-mellow">
              <span>{hoveredCell.label}</span>
              <span className="mx-2 text-mellow/25">·</span>
              {hoveredCell.gamesCount > 0 ? (
                <span className="font-semibold text-signal">
                  {hoveredCell.gamesCount}/6 · Score{" "}
                  {hoveredCell.compositeScore}
                </span>
              ) : (
                <span className="text-mid">REST DAY</span>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-mid">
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
                className="w-4 flex-1 text-[10px] uppercase tracking-wider text-mid"
              >
                {m}
              </div>
            ))}
          </div>

          <div className="flex items-start gap-2">
            {/* Day labels */}
            <div className="grid w-7 shrink-0 grid-rows-7 gap-1.5 font-mono text-[10px] text-mid">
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
                        title={`${cell.label}: ${cell.gamesCount}/6 games${
                          cell.compositeScore
                            ? ` (Score ${cell.compositeScore})`
                            : ""
                        }`}
                        className={cn(
                          "h-4 w-full min-w-[14px] rounded-[4px] transition-transform duration-150 hover:scale-125",
                          INTENSITY_CLASSES[cell.intensity],
                          cell.isToday &&
                            "ring-2 ring-mellow ring-offset-2 ring-offset-space-elevated"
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
