import React from "react";
import { DailyBenchmarkMark } from "@/components/editorial/DailyBenchmarkLogo";

export default function GamesLoading() {
  return (
    <div className="mx-auto max-w-4xl px-4 pb-16 pt-8 sm:px-6 sm:pt-10">
      <div className="mb-6 flex items-center justify-between border-b border-mellow/10 pb-4">
        <div className="h-5 w-24 animate-pulse rounded-full bg-space-subtle" />
        <div className="h-9 w-48 animate-pulse rounded-full bg-space-subtle" />
      </div>

      <div className="flex min-h-[360px] flex-col items-center justify-center rounded-[28px] border border-mellow/10 bg-space-elevated p-10 shadow-card">
        <DailyBenchmarkMark
          variant="glow"
          className="h-16 w-16 animate-pulse"
        />
        <div className="mt-4 h-4 w-36 animate-pulse rounded-full bg-space-subtle" />
        <div className="mt-2 h-3 w-52 animate-pulse rounded-full bg-space-subtle/75" />
      </div>
    </div>
  );
}
