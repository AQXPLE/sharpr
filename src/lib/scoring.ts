import { CoreGameId } from "./types";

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
    badgeText: "Visuomotor Speed",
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
    badgeText: "Working Memory",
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
    badgeText: "Spatial Recall",
  },
  {
    id: "typing-speed",
    indexLabel: "04",
    name: "Typing Speed",
    shortName: "Typing",
    route: "/games/typing-speed",
    tagline: "Words per minute & accuracy",
    description:
      "Flow through clean word streams in 15s, 30s, 60s, or 120s bursts with live WPM and accuracy telemetry.",
    unit: "WPM",
    unitShort: "WPM",
    lowerIsBetter: false,
    badgeText: "Motor Fluency",
  },
  {
    id: "color-clash",
    indexLabel: "05",
    name: "Color Clash",
    shortName: "Stroop",
    route: "/games/color-clash",
    tagline: "Executive attention switching",
    description:
      "Match the ink color—not the word written—in a rapid-fire 30s or 60s Stroop interference sprint.",
    unit: "matches",
    unitShort: "pts",
    lowerIsBetter: false,
    badgeText: "Cognitive Control",
  },
  {
    id: "speed-math",
    indexLabel: "06",
    name: "Speed Math",
    shortName: "Math",
    route: "/games/speed-math",
    tagline: "Rapid mental arithmetic",
    description:
      "Solve brisk arithmetic chains against a 30s, 60s, or 90s clock with instant auto-advance on exact answers.",
    unit: "solved",
    unitShort: "solved",
    lowerIsBetter: false,
    badgeText: "Arithmetic Speed",
  },
];

export const GAME_MAP: Record<CoreGameId, GameConfig> = {
  "reaction-time": GAMES[0],
  "number-memory": GAMES[1],
  "visual-memory": GAMES[2],
  "typing-speed": GAMES[3],
  "color-clash": GAMES[4],
  "speed-math": GAMES[5],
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

  if (gameId === "visual-memory") {
    if (rawValue <= 0) return 160;
    const visualTable = [160, 235, 315, 395, 475, 555, 635, 705, 765, 818, 864, 902, 934, 960, 980];
    if (rawValue < visualTable.length) return visualTable[rawValue];
    return Math.min(998, 980 + (rawValue - 14) * 3);
  }

  if (gameId === "typing-speed") {
    // Net WPM: 20 -> 300, 50 -> 600, 75 -> 780, 100 -> 910, 130+ -> 990
    if (rawValue <= 0) return 140;
    const clamped = Math.min(150, rawValue);
    const score = 160 + (clamped / 115) * 760;
    return Math.max(150, Math.min(995, Math.round(score)));
  }

  if (gameId === "color-clash") {
    // Correct Stroop matches per 30s: 10 -> 420, 20 -> 670, 30 -> 855, 40+ -> 980
    if (rawValue <= 0) return 150;
    const score = 180 + Math.min(48, rawValue) * 21.5;
    return Math.max(150, Math.min(995, Math.round(score)));
  }

  // speed-math: Solved per 30s: 5 -> 380, 12 -> 640, 20 -> 845, 28+ -> 985
  if (rawValue <= 0) return 150;
  const score = 180 + Math.min(35, rawValue) * 29;
  return Math.max(150, Math.min(995, Math.round(score)));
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
  if (gameId === "visual-memory") return `Level ${rawValue}`;
  if (gameId === "typing-speed") return `${Math.round(rawValue)} WPM`;
  if (gameId === "color-clash") return `${Math.round(rawValue)} pts`;
  return `${Math.round(rawValue)} solved`;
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
