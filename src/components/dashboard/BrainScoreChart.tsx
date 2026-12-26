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
import { DailyBenchmarkMark } from "@/components/editorial/DailyBenchmarkLogo";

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
    <div className="rounded-2xl border border-mellow/15 bg-space px-4 py-3 shadow-card">
      <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-mid">
        {pt.label}
      </div>
      <div className="mt-1 flex items-baseline gap-2">
        <span className="font-archivo text-2xl tracking-tight text-signal">
          {pt.score}
        </span>
        <span className="font-mono text-[10px] uppercase tracking-wider text-mid">
          BRAIN SCORE
        </span>
      </div>
      <div className="mt-1.5 flex flex-wrap gap-3 font-mono text-[10px] text-mellow/80">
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
    <div className="rounded-[28px] border border-mellow/10 bg-space-elevated p-6 shadow-card sm:p-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="font-archivo text-xl tracking-tight text-mellow sm:text-2xl">
              30-Day Brain Score
            </h2>
            {hasTrend && (
              <span className="rounded-full border border-signal/35 bg-signal-soft px-3 py-0.5 font-mono text-[11px] font-bold text-signal">
                {delta >= 0 ? `+${delta}` : delta} PTS
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-mid">
            Composite daily index across your 6 Daily Benchmark drills
          </p>
        </div>

        <span className="self-start rounded-full border border-mellow/12 bg-space px-3.5 py-1.5 font-mono text-[11px] font-semibold text-mellow sm:self-auto">
          Last 30 Days
        </span>
      </div>

      <div className="mt-6 h-[270px] w-full">
        {!isHydrated ? (
          <div className="h-full w-full animate-pulse rounded-2xl bg-space" />
        ) : activePoints.length === 0 ? (
          <div className="flex h-full w-full flex-col items-center justify-center rounded-2xl border border-dashed border-mellow/15 bg-space px-6 text-center">
            <DailyBenchmarkMark
              variant="monochrome"
              className="mb-3 h-8 w-8 opacity-35"
            />
            <div className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-signal">
              No Sessions Logged Yet
            </div>
            <p className="mt-2 max-w-sm text-sm text-mid">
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
                <linearGradient id="dbLineFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FF3B30" stopOpacity={0.28} />
                  <stop offset="100%" stopColor="#FF3B30" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 5"
                vertical={false}
                stroke="rgba(242, 239, 233, 0.08)"
              />
              <XAxis
                dataKey="label"
                ticks={xTicks}
                tickLine={false}
                axisLine={false}
                tick={{
                  fill: "#8A8A8E",
                  fontSize: 11,
                  fontFamily: "monospace",
                }}
              />
              <YAxis
                domain={["dataMin - 40", "dataMax + 35"]}
                tickLine={false}
                axisLine={false}
                tick={{
                  fill: "#8A8A8E",
                  fontSize: 11,
                  fontFamily: "monospace",
                }}
              />
              <Tooltip
                content={<CustomTooltip />}
                cursor={{
                  stroke: "rgba(255, 59, 48, 0.4)",
                  strokeWidth: 1.5,
                  strokeDasharray: "4 4",
                }}
              />
              <Area
                type="monotone"
                dataKey="score"
                connectNulls
                stroke="#FF3B30"
                strokeWidth={2.75}
                fill="url(#dbLineFill)"
                dot={{
                  r: 3.5,
                  fill: "#141416",
                  stroke: "#FF3B30",
                  strokeWidth: 2,
                }}
                activeDot={{
                  r: 6,
                  fill: "#FF3B30",
                  stroke: "#F2EFE9",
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
