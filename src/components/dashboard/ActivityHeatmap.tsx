"use client";

import React, { useMemo, useState } from "react";
import { CalendarDays } from "lucide-react";
import { HeatmapDayCell } from "@/lib/storage";
import { cn, parseDateKey } from "@/lib/utils";

interface ActivityHeatmapProps {
  weeks: HeatmapDayCell[][];
}

const INTENSITY_CLASSES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: "bg-purple-950/[0.06] hover:bg-purple-950/[0.12]",
  1: "bg-purple-300/85 hover:bg-purple-400",
  2: "bg-fuchsia-400 hover:bg-fuchsia-500",
  3: "bg-gradient-to-br from-electric-purple to-electric-pink shadow-sm",
  4: "bg-gradient-to-br from-electric-pink to-electric-orange shadow-sm",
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
    <div className="rounded-3xl border border-white/90 bg-white/85 p-6 shadow-card backdrop-blur-xl sm:p-7">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <CalendarDays className="h-5 w-5 text-electric-purple" />
            <h2 className="font-display text-xl font-bold text-ink sm:text-2xl">
              Consistency Heatmap
            </h2>
          </div>
          <p className="mt-0.5 text-xs font-medium text-ink-muted sm:text-sm">
            <strong className="font-bold text-ink">{totalPlayedDays}</strong>{" "}
            active training days over the past 16 weeks
          </p>
        </div>

        {/* Hovered cell readout or Legend */}
        <div className="flex items-center gap-3">
          {hoveredCell && !hoveredCell.isFuture ? (
            <div className="rounded-xl border border-purple-200/80 bg-purple-50/90 px-3 py-1.5 text-xs font-bold text-ink">
              <span>{hoveredCell.label}</span>
              <span className="mx-1.5 text-purple-300">·</span>
              {hoveredCell.gamesCount > 0 ? (
                <span className="text-electric-purple">
                  {hoveredCell.gamesCount}/3 games · Score{" "}
                  {hoveredCell.compositeScore}
                </span>
              ) : (
                <span className="text-ink-muted">Rest day</span>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-ink-subtle">
              <span>Less</span>
              {([0, 1, 2, 3, 4] as const).map((lvl) => (
                <span
                  key={lvl}
                  className={cn("h-3.5 w-3.5 rounded-[4px]", INTENSITY_CLASSES[lvl])}
                />
              ))}
              <span>Sharper</span>
            </div>
          )}
        </div>
      </div>

      {/* Heatmap Scrollable Grid */}
      <div className="mt-5 overflow-x-auto pb-1">
        <div className="inline-flex min-w-full flex-col">
          {/* Month Headers */}
          <div className="mb-1.5 flex items-center gap-1.5 pl-9">
            {monthLabels.map((m, idx) => (
              <div
                key={idx}
                className="w-4 flex-1 text-[10px] font-bold uppercase tracking-wider text-ink-subtle"
              >
                {m}
              </div>
            ))}
          </div>

          <div className="flex items-start gap-2">
            {/* Day-of-week Y labels */}
            <div className="grid w-7 shrink-0 grid-rows-7 gap-1.5 text-[10px] font-bold text-ink-subtle">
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
                          className="h-4 w-full min-w-[14px] rounded-[5px] bg-transparent"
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
                          "h-4 w-full min-w-[14px] rounded-[5px] transition-transform duration-150 hover:scale-125",
                          INTENSITY_CLASSES[cell.intensity],
                          cell.isToday &&
                            "ring-2 ring-electric-orange ring-offset-2 ring-offset-white"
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
