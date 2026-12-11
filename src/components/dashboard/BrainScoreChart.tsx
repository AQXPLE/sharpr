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
    <div className="rounded-3xl border border-white/12 bg-onyx-surface/90 p-6 shadow-panel backdrop-blur-xl sm:p-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="font-display text-2xl uppercase tracking-wide text-white sm:text-3xl">
              BRAIN SCORE{" "}
              <span className="font-serif lowercase italic tracking-normal text-mint">
                last 30 days
              </span>
            </h2>
            {delta >= 0 && (
              <span className="rounded-full bg-mint/15 px-3 py-0.5 font-mono text-[11px] font-bold text-mint">
                +{delta} PTS
              </span>
            )}
          </div>
          <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.16em] text-chalk-subtle">
            Composite daily index // Reflex · Digit Span · Spatial Matrix
          </p>
        </div>

        {/* Horizon Pills */}
        <div className="inline-flex self-start rounded-full border border-white/12 bg-onyx p-1 font-mono text-[11px] sm:self-auto">
          <span className="rounded-full bg-indigo-electric px-3.5 py-1 font-bold text-white">
            30D
          </span>
          {(["90D", "1Y", "ALL"] as const).map((range) => (
            <button
              key={range}
              type="button"
              onClick={() => openUpgradeModal(`${range} Archive`)}
              className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-chalk-muted transition hover:text-mint"
            >
              <span>{range}</span>
              {!state.proPreviewUnlocked && (
                <Lock className="h-2.5 w-2.5 text-mint/70" />
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 h-[270px] w-full">
        {!isHydrated ? (
          <div className="h-full w-full animate-pulse rounded-2xl bg-white/[0.04]" />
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
