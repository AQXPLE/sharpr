import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DoodleScribbleLoop } from "@/components/editorial/Doodles";
import { GameDoodleIcon } from "@/components/editorial/GameDoodleIcon";
import { GAMES } from "@/lib/scoring";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 sm:py-28">
      <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.2em] text-signal">
        <span>404 · Page Not Found</span>
      </div>

      <div className="relative mx-auto mt-3 inline-block">
        <h1 className="font-archivo text-4xl tracking-tight text-mellow sm:text-5xl">
          That benchmark doesn&apos;t exist.
        </h1>
        <DoodleScribbleLoop
          color="#FF3B30"
          className="mx-auto mt-2 h-8 w-16 opacity-90"
        />
      </div>

      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-mid sm:text-base">
        The link may be outdated or mistyped. Head back to Daily Benchmark or
        jump straight into any of the six free drills below.
      </p>

      <div className="mt-8 flex justify-center">
        <Link
          href="/"
          className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-signal px-7 text-sm font-semibold text-mellow transition hover:scale-[1.02] hover:bg-signal-hover"
        >
          <span>Back to Daily Benchmark</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-12 grid grid-cols-2 gap-3 text-left sm:grid-cols-3">
        {GAMES.map((game) => (
          <Link
            key={game.id}
            href={game.route}
            className="group rounded-2xl border border-mellow/10 bg-space-elevated p-4 shadow-card transition hover:-translate-y-0.5 hover:border-signal/50"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-signal">
                {game.indexLabel}
              </span>
              <GameDoodleIcon gameId={game.id} className="h-7 w-7" />
            </div>
            <div className="mt-2.5 font-archivo text-base text-mellow transition-colors group-hover:text-signal">
              {game.name}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
