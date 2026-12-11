import { CoreGameId } from "./monetization";

export interface GameConfig {
  id: CoreGameId;
  name: string;
  shortName: string;
  route: string;
  tagline: string;
  description: string;
  unit: string;
  unitShort: string;
  lowerIsBetter: boolean;
  gradient: string;
  softBg: string;
  accentHex: string;
  badgeText: string;
}

export const GAMES: GameConfig[] = [
  {
    id: "reaction-time",
    name: "Reaction Time",
    shortName: "Reflex",
    route: "/games/reaction-time",
    tagline: "Pure neural speed",
    description: "Wait for crimson to snap emerald, then tap as fast as your nervous system fires.",
    unit: "milliseconds",
    unitShort: "ms",
    lowerIsBetter: true,
    gradient: "from-orange-500 via-pink-500 to-rose-600",
    softBg: "from-orange-500/15 via-pink-500/10 to-rose-500/5",
    accentHex: "#FF5E3A",
    badgeText: "Speed & Alertness",
  },
  {
    id: "number-memory",
    name: "Number Memory",
    shortName: "Digits",
    route: "/games/number-memory",
    tagline: "Working memory span",
    description: "Flash-lock growing numbers in 1 second flat and recall every digit before it fades.",
    unit: "digits",
    unitShort: "digits",
    lowerIsBetter: false,
    gradient: "from-violet-600 via-purple-600 to-fuchsia-500",
    softBg: "from-violet-500/15 via-purple-500/10 to-fuchsia-500/5",
    accentHex: "#7C3AED",
    badgeText: "Working Memory",
  },
  {
    id: "visual-memory",
    name: "Visual Memory",
    shortName: "Spatial",
    route: "/games/visual-memory",
    tagline: "Pattern & grid recall",
    description: "Memorize flashing tile constellations across expanding grids from 3×3 up to 7×7.",
    unit: "levels",
    unitShort: "lvl",
    lowerIsBetter: false,
    gradient: "from-fuchsia-500 via-pink-500 to-orange-400",
    softBg: "from-fuchsia-500/15 via-pink-500/10 to-orange-400/5",
    accentHex: "#EC4899",
    badgeText: "Spatial Recall",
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
    // Lower ms is better. ~145ms -> ~990, 215ms -> ~845, 260ms -> ~740, 340ms -> ~560, 480ms -> ~310
    const clamped = Math.max(120, Math.min(650, rawValue));
    if (clamped <= 200) {
      const t = (200 - clamped) / 80; // 0..1
      return Math.round(875 + t * 115);
    }
    if (clamped <= 320) {
      const t = (320 - clamped) / 120; // 0..1
      return Math.round(605 + t * 270);
    }
    const t = (650 - clamped) / 330; // 0..1
    return Math.round(220 + t * 385);
  }

  if (gameId === "number-memory") {
    // Higher digits remembered is better. 0 -> 150, 5 -> 560, 7 -> 735, 9 -> 865, 12+ -> 975
    if (rawValue <= 0) return 140;
    const table = [140, 240, 320, 405, 485, 565, 655, 740, 810, 870, 918, 952, 976, 990];
    if (rawValue < table.length) return table[rawValue];
    return Math.min(998, 990 + (rawValue - 13) * 2);
  }

  // visual-memory: Higher level cleared is better. Level 0/1 -> 210, Level 6 -> 630, Level 9 -> 810, Level 13+ -> 960
  if (rawValue <= 0) return 160;
  const visualTable = [160, 235, 315, 395, 475, 555, 635, 705, 765, 818, 864, 902, 934, 960, 980];
  if (rawValue < visualTable.length) return visualTable[rawValue];
  return Math.min(998, 980 + (rawValue - 14) * 3);
}

/**
 * Generates a believable, score-responsive daily percentile ("better than X% of attempts today").
 */
export function calculateDailyPercentile(gameId: CoreGameId, rawValue: number): number {
  const norm = normalizeGameScore(gameId, rawValue);
  // Map 200..990 normalized score onto an S-curve between 8% and 99%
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
  emoji: string;
  colorClass: string;
} {
  if (normalizedScore >= 900) {
    return {
      label: "Superhuman",
      emoji: "⚡",
      colorClass: "from-amber-400 via-orange-500 to-pink-500",
    };
  }
  if (normalizedScore >= 800) {
    return {
      label: "Razor Sharp",
      emoji: "🔥",
      colorClass: "from-violet-600 via-fuchsia-500 to-orange-500",
    };
  }
  if (normalizedScore >= 680) {
    return {
      label: "Dialed In",
      emoji: "✨",
      colorClass: "from-purple-600 to-pink-500",
    };
  }
  if (normalizedScore >= 520) {
    return {
      label: "Warming Up",
      emoji: "🚀",
      colorClass: "from-indigo-500 to-purple-500",
    };
  }
  return {
    label: "Building Baseline",
    emoji: "🌱",
    colorClass: "from-emerald-500 to-teal-500",
  };
}
