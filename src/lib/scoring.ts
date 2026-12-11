import { CoreGameId } from "./monetization";

export interface GameConfig {
  id: CoreGameId;
  indexLabel: string;
  name: string;
  shortName: string;
  route: string;
  tagline: string;
  description: string;
  unit: string;
  unitShort: string;
  lowerIsBetter: boolean;
  badgeText: string;
}

export const GAMES: GameConfig[] = [
  {
    id: "reaction-time",
    indexLabel: "01",
    name: "Reaction Time",
    shortName: "Reflex",
    route: "/games/reaction-time",
    tagline: "Raw visuomotor latency",
    description:
      "Hold on signal crimson. Fire the instant the field snaps to tropical mint—measured to the millisecond.",
    unit: "milliseconds",
    unitShort: "ms",
    lowerIsBetter: true,
    badgeText: "01 // VISUOMOTOR SPEED",
  },
  {
    id: "number-memory",
    indexLabel: "02",
    name: "Number Memory",
    shortName: "Digits",
    route: "/games/number-memory",
    tagline: "Working digit span",
    description:
      "One-second exposure. Reconstruct growing numerical strings from raw working memory before the trace decays.",
    unit: "digits",
    unitShort: "digits",
    lowerIsBetter: false,
    badgeText: "02 // WORKING MEMORY",
  },
  {
    id: "visual-memory",
    indexLabel: "03",
    name: "Visual Memory",
    shortName: "Spatial",
    route: "/games/visual-memory",
    tagline: "Spatial matrix recall",
    description:
      "Track brief mint constellations across expanding grids—from 3×3 warmups to dense 7×7 fields.",
    unit: "levels",
    unitShort: "lvl",
    lowerIsBetter: false,
    badgeText: "03 // SPATIAL RECALL",
  },
];

export const GAME_MAP: Record<CoreGameId, GameConfig> = {
  "reaction-time": GAMES[0],
  "number-memory": GAMES[1],
  "visual-memory": GAMES[2],
};

/**
 * Normalizes any raw game performance into SharpR's 0–1000 Brain Score scale.
 */
export function normalizeGameScore(gameId: CoreGameId, rawValue: number): number {
  if (gameId === "reaction-time") {
    const clamped = Math.max(120, Math.min(650, rawValue));
    if (clamped <= 200) {
      const t = (200 - clamped) / 80;
      return Math.round(875 + t * 115);
    }
    if (clamped <= 320) {
      const t = (320 - clamped) / 120;
      return Math.round(605 + t * 270);
    }
    const t = (650 - clamped) / 330;
    return Math.round(220 + t * 385);
  }

  if (gameId === "number-memory") {
    if (rawValue <= 0) return 140;
    const table = [140, 240, 320, 405, 485, 565, 655, 740, 810, 870, 918, 952, 976, 990];
    if (rawValue < table.length) return table[rawValue];
    return Math.min(998, 990 + (rawValue - 13) * 2);
  }

  if (rawValue <= 0) return 160;
  const visualTable = [160, 235, 315, 395, 475, 555, 635, 705, 765, 818, 864, 902, 934, 960, 980];
  if (rawValue < visualTable.length) return visualTable[rawValue];
  return Math.min(998, 980 + (rawValue - 14) * 3);
}

export function calculateDailyPercentile(gameId: CoreGameId, rawValue: number): number {
  const norm = normalizeGameScore(gameId, rawValue);
  const x = (norm - 610) / 115;
  const logistic = 1 / (1 + Math.exp(-x));
  return Math.max(6, Math.min(99, Math.round(logistic * 94 + 4)));
}

export function formatRawScore(gameId: CoreGameId, rawValue: number): string {
  if (gameId === "reaction-time") return `${Math.round(rawValue)} ms`;
  if (gameId === "number-memory") return `${rawValue} ${rawValue === 1 ? "digit" : "digits"}`;
  return `Level ${rawValue}`;
}

export function isBetterRawScore(gameId: CoreGameId, candidate: number, existing: number): boolean {
  if (GAME_MAP[gameId].lowerIsBetter) {
    return candidate < existing;
  }
  return candidate > existing;
}

export function getScoreTierLabel(normalizedScore: number): {
  label: string;
  code: string;
} {
  if (normalizedScore >= 900) {
    return { label: "Peak Outlier", code: "TIER S" };
  }
  if (normalizedScore >= 800) {
    return { label: "Razor Sharp", code: "TIER A" };
  }
  if (normalizedScore >= 680) {
    return { label: "Dialed In", code: "TIER B" };
  }
  if (normalizedScore >= 520) {
    return { label: "Calibrating", code: "TIER C" };
  }
  return { label: "Baseline", code: "TIER D" };
}
