"use client";

import React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartPoint30D } from "@/lib/storage";

interface BrainScoreChartProps {
  data: ChartPoint30D[];
  isHydrated: boolean;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: ChartPoint30D }>;
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const pt = payload[0].payload;
  if (pt.score === null) return null;

  return (
    <div className="rounded-2xl border border-mint/30 bg-onyx/95 px-4 py-3 shadow-panel backdrop-blur-md">
      <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-chalk-muted">
        {pt.label}
      </div>
      <div className="mt-1 flex items-baseline gap-2">
        <span className="font-display text-3xl tracking-wide text-mint">
          {pt.score}
        </span>
        <span className="font-mono text-[10px] uppercase tracking-wider text-chalk-subtle">
          BRAIN SCORE
        </span>
      </div>
      <div className="mt-1.5 flex flex-wrap gap-3 font-mono text-[10px] text-chalk-muted">
        {pt.reactionScore !== null && <span>RFX {pt.reactionScore}</span>}
        {pt.numberScore !== null && <span>DIG {pt.numberScore}</span>}
        {pt.visualScore !== null && <span>SPT {pt.visualScore}</span>}
      </div>
    </div>
  );
}

export function BrainScoreChart({ data, isHydrated }: BrainScoreChartProps) {
  const activePoints = data.filter((d) => d.score !== null);
  const hasTrend = activePoints.length >= 2;
  const firstScore = activePoints[0]?.score ?? 0;
  const lastScore = activePoints[activePoints.length - 1]?.score ?? 0;
  const delta = lastScore - firstScore;
  const xTicks = [
    data[0]?.label,
    data[7]?.label,
    data[14]?.label,
    data[21]?.label,
    data[data.length - 1]?.label,
  ].filter((v): v is string => Boolean(v));

  return (
    <div className="rounded-3xl border border-white/12 bg-onyx-surface/90 p-6 shadow-panel backdrop-blur-xl sm:p-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="font-sans text-xl font-bold tracking-tight text-white sm:text-2xl">
              30-Day Brain Score
            </h2>
            {hasTrend && (
              <span className="rounded-full bg-mint/15 px-3 py-0.5 font-mono text-[11px] font-bold text-mint">
                {delta >= 0 ? `+${delta}` : delta} PTS
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-chalk-muted">
            Composite daily index across your 6 Daily Benchmark drills
          </p>
        </div>

        <span className="self-start rounded-full border border-white/12 bg-onyx px-3.5 py-1.5 font-mono text-[11px] font-semibold text-mint sm:self-auto">
          Last 30 Days
        </span>
      </div>

      <div className="mt-6 h-[270px] w-full">
        {!isHydrated ? (
          <div className="h-full w-full animate-pulse rounded-2xl bg-white/[0.04]" />
        ) : activePoints.length === 0 ? (
          <div className="flex h-full w-full flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-onyx/60 px-6 text-center">
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-mint">
              No Sessions Logged Yet
            </div>
            <p className="mt-2 max-w-sm text-sm text-chalk-muted">
              Complete your first official drill today to plot Day 1 of your
              30-day Brain Score trajectory.
            </p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 10, right: 18, left: -14, bottom: 4 }}
            >
              <defs>
                <linearGradient id="sharprLineGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#6331FB" />
                  <stop offset="65%" stopColor="#88F9C0" />
                  <stop offset="100%" stopColor="#A8FFD2" />
                </linearGradient>
                <linearGradient id="sharprFillGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6331FB" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#01010D" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 5"
                vertical={false}
                stroke="rgba(255, 255, 255, 0.08)"
              />
              <XAxis
                dataKey="label"
                ticks={xTicks}
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#9A9AB8", fontSize: 11, fontFamily: "monospace" }}
              />
              <YAxis
                domain={["dataMin - 40", "dataMax + 35"]}
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#5E5E80", fontSize: 11, fontFamily: "monospace" }}
              />
              <Tooltip
                content={<CustomTooltip />}
                cursor={{
                  stroke: "rgba(136, 249, 192, 0.35)",
                  strokeWidth: 1.5,
                  strokeDasharray: "4 4",
                }}
              />
              <Area
                type="monotone"
                dataKey="score"
                connectNulls
                stroke="url(#sharprLineGrad)"
                strokeWidth={3}
                fill="url(#sharprFillGrad)"
                dot={{
                  r: 3,
                  fill: "#01010D",
                  stroke: "#88F9C0",
                  strokeWidth: 2,
                }}
                activeDot={{
                  r: 6.5,
                  fill: "#88F9C0",
                  stroke: "#01010D",
                  strokeWidth: 2,
                }}
                animationDuration={300}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
