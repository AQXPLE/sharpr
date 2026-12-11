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
import { Lock } from "lucide-react";
import { ChartPoint30D } from "@/lib/storage";
import { useSharpR } from "@/context/SharpRContext";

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
    <div className="rounded-2xl border border-purple-100 bg-white/95 px-4 py-3 shadow-xl backdrop-blur-md">
      <div className="text-[11px] font-extrabold uppercase tracking-wider text-ink-subtle">
        {pt.label}
      </div>
      <div className="mt-0.5 flex items-baseline gap-1.5">
        <span className="bg-gradient-to-r from-electric-purple to-electric-pink bg-clip-text font-display text-2xl font-bold text-transparent">
          {pt.score}
        </span>
        <span className="text-xs font-bold text-ink-muted">Brain Score</span>
      </div>
      <div className="mt-1.5 flex flex-wrap gap-2 text-[11px] font-semibold text-ink-muted">
        {pt.reactionScore !== null && <span>⚡ {pt.reactionScore}</span>}
        {pt.numberScore !== null && <span># {pt.numberScore}</span>}
        {pt.visualScore !== null && <span>▦ {pt.visualScore}</span>}
      </div>
    </div>
  );
}

export function BrainScoreChart({ data, isHydrated }: BrainScoreChartProps) {
  const { openUpgradeModal, state } = useSharpR();

  const activePoints = data.filter((d) => d.score !== null);
  const firstScore = activePoints[0]?.score ?? 650;
  const lastScore = activePoints[activePoints.length - 1]?.score ?? 774;
  const delta = lastScore - firstScore;
  const xTicks = [
    data[0]?.label,
    data[7]?.label,
    data[14]?.label,
    data[21]?.label,
    data[data.length - 1]?.label,
  ].filter((v): v is string => Boolean(v));

  return (
    <div className="rounded-3xl border border-white/90 bg-white/85 p-6 shadow-card backdrop-blur-xl sm:p-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-xl font-bold text-ink sm:text-2xl">
              Brain Score · Last 30 Days
            </h2>
            {delta >= 0 && (
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-700">
                +{delta} pts
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs font-medium text-ink-muted sm:text-sm">
            Your composite daily sharpness across Reflex, Working Memory &amp;
            Spatial Recall
          </p>
        </div>

        {/* Range selector with Pro-gated longer horizons */}
        <div className="inline-flex self-start rounded-xl bg-purple-950/[0.05] p-1 text-xs font-bold sm:self-auto">
          <span className="rounded-lg bg-white px-3 py-1.5 text-ink shadow-sm">
            30D
          </span>
          {(["90D", "1Y", "All"] as const).map((range) => (
            <button
              key={range}
              type="button"
              onClick={() => openUpgradeModal(`${range} Historical Trends`)}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-ink-muted transition hover:text-electric-purple"
            >
              <span>{range}</span>
              {!state.proPreviewUnlocked && (
                <Lock className="h-3 w-3 text-electric-pink" />
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 h-[270px] w-full">
        {!isHydrated ? (
          <div className="h-full w-full animate-pulse rounded-2xl bg-purple-100/50" />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 10, right: 18, left: -14, bottom: 4 }}
            >
              <defs>
                <linearGradient id="sharprLineGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#7C3AED" />
                  <stop offset="55%" stopColor="#EC4899" />
                  <stop offset="100%" stopColor="#FF6B2C" />
                </linearGradient>
                <linearGradient id="sharprFillGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#EC4899" stopOpacity={0.22} />
                  <stop offset="100%" stopColor="#7C3AED" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="4 4"
                vertical={false}
                stroke="rgba(124, 58, 237, 0.1)"
              />
              <XAxis
                dataKey="label"
                ticks={xTicks}
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#8A80A3", fontSize: 11, fontWeight: 600 }}
              />
              <YAxis
                domain={["dataMin - 40", "dataMax + 35"]}
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#8A80A3", fontSize: 11, fontWeight: 600 }}
              />
              <Tooltip
                content={<CustomTooltip />}
                cursor={{
                  stroke: "rgba(236, 72, 153, 0.3)",
                  strokeWidth: 2,
                  strokeDasharray: "4 4",
                }}
              />
              <Area
                type="monotone"
                dataKey="score"
                connectNulls
                stroke="url(#sharprLineGrad)"
                strokeWidth={3.5}
                fill="url(#sharprFillGrad)"
                dot={{
                  r: 3.5,
                  fill: "#FFFFFF",
                  stroke: "#EC4899",
                  strokeWidth: 2.2,
                }}
                activeDot={{
                  r: 7,
                  fill: "#FF6B2C",
                  stroke: "#FFFFFF",
                  strokeWidth: 2.5,
                }}
                animationDuration={650}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
