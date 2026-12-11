import { CoreGameId, PlanTier } from "./monetization";
import {
  GAMES,
  isBetterRawScore,
  normalizeGameScore,
  calculateDailyPercentile,
} from "./scoring";
import { getRelativeDateKey, getTodayKey, formatShortDate } from "./utils";

export interface GameAttempt {
  id: string;
  gameId: CoreGameId;
  rawValue: number;
  normalizedScore: number;
  mode: "official" | "practice";
  timestamp: number;
  dateKey: string;
}

export interface DailyRecord {
  dateKey: string;
  official: Partial<Record<CoreGameId, GameAttempt>>;
  practiceRuns: number;
  compositeScore: number | null;
}

export interface PersonalBestRecord {
  rawValue: number;
  normalizedScore: number;
  dateKey: string;
}

export interface SharpRState {
  version: number;
  seededAnchorDate: string;
  dailyRecords: Record<string, DailyRecord>;
  personalBests: Record<CoreGameId, PersonalBestRecord | null>;
  recentAttempts: GameAttempt[];
  totalPracticeRuns: number;
  planTier: PlanTier;
  proPreviewUnlocked: boolean;
}

export interface RecordAttemptResult {
  attempt: GameAttempt;
  normalizedScore: number;
  percentileToday: number;
  isNewPersonalBest: boolean;
  previousPersonalBest: PersonalBestRecord | null;
  wasOfficialRecorded: boolean;
  streakIncremented: boolean;
  newStreak: number;
  todaysCompositeScore: number | null;
  completedOfficialCountToday: number;
  sevenDayAverageRaw: number | null;
}

const STORAGE_KEY = "sharpr_brain_state_v1";

// Deterministic pseudo-random generator for clean, repeatable demo seeding
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createSeededInitialState(): SharpRState {
  const rand = mulberry32(20261211);
  const todayKey = getTodayKey();
  const dailyRecords: Record<string, DailyRecord> = {};
  const personalBests: Record<CoreGameId, PersonalBestRecord | null> = {
    "reaction-time": null,
    "number-memory": null,
    "visual-memory": null,
  };
  const recentAttempts: GameAttempt[] = [];

  // Seed 112 days of realistic history (daysAgo = 112 down to 1, leaving today open to play!)
  const totalHistoryDays = 112;

  for (let daysAgo = totalHistoryDays; daysAgo >= 1; daysAgo--) {
    const dateKey = getRelativeDateKey(daysAgo);
    const progress = (totalHistoryDays - daysAgo) / totalHistoryDays; // 0 -> 1 over 16 weeks

    // Guarantee last 6 days (daysAgo 1..6) were played for an active 6-day streak!
    // In last 30 days, play ~88% of days; earlier weeks ~68% consistency.
    const mustPlay = daysAgo <= 6 || daysAgo === 30 || daysAgo === 29;
    const playProbability = daysAgo <= 30 ? 0.88 : 0.68;
    const playedToday = mustPlay || rand() < playProbability;

    if (!playedToday) continue;

    // Decide how many official games were completed that historical day (mostly all 3 in recent weeks)
    const numGames =
      daysAgo <= 10
        ? 3
        : rand() < 0.76
          ? 3
          : rand() < 0.6
            ? 2
            : 1;

    const chosenGames: CoreGameId[] =
      numGames === 3
        ? ["reaction-time", "number-memory", "visual-memory"]
        : numGames === 2
          ? ["reaction-time", rand() < 0.5 ? "number-memory" : "visual-memory"]
          : ["reaction-time"];

    const official: Partial<Record<CoreGameId, GameAttempt>> = {};

    for (const gameId of chosenGames) {
      let rawValue = 0;

      if (gameId === "reaction-time") {
        // Improve from ~288ms down toward ~222ms with natural variance (keep PB around ~212ms so player can beat it!)
        const meanMs = 286 - progress * 62;
        const jitter = (rand() - 0.48) * 26;
        rawValue = Math.max(212, Math.min(340, Math.round(meanMs + jitter)));
      } else if (gameId === "number-memory") {
        // Improve from ~5 digits toward ~7-8 digits (keep PB at 8 digits so 9+ triggers PB confetti!)
        const meanDigits = 4.9 + progress * 2.65;
        const jitter = (rand() - 0.45) * 1.6;
        rawValue = Math.max(4, Math.min(8, Math.round(meanDigits + jitter)));
      } else {
        // Improve from Level 5 toward Level 8-9 (keep PB at Level 9 so Level 10+ triggers PB confetti!)
        const meanLvl = 5.1 + progress * 3.3;
        const jitter = (rand() - 0.45) * 1.8;
        rawValue = Math.max(4, Math.min(9, Math.round(meanLvl + jitter)));
      }

      const normalizedScore = normalizeGameScore(gameId, rawValue);
      const attempt: GameAttempt = {
        id: `seed-${dateKey}-${gameId}`,
        gameId,
        rawValue,
        normalizedScore,
        mode: "official",
        timestamp: Date.now() - daysAgo * 86400000,
        dateKey,
      };

      official[gameId] = attempt;

      const currentPb = personalBests[gameId];
      if (!currentPb || isBetterRawScore(gameId, rawValue, currentPb.rawValue)) {
        personalBests[gameId] = {
          rawValue,
          normalizedScore,
          dateKey,
        };
      }

      if (daysAgo <= 14) {
        recentAttempts.push(attempt);
      }
    }

    const officialValues = Object.values(official);
    const compositeScore =
      officialValues.length > 0
        ? Math.round(
            officialValues.reduce((acc, item) => acc + item.normalizedScore, 0) /
              officialValues.length
          )
        : null;

    dailyRecords[dateKey] = {
      dateKey,
      official,
      practiceRuns: Math.floor(rand() * 3),
      compositeScore,
    };
  }

  return {
    version: 1,
    seededAnchorDate: todayKey,
    dailyRecords,
    personalBests,
    recentAttempts: recentAttempts.slice(-30).reverse(),
    totalPracticeRuns: 42,
    planTier: "free",
    proPreviewUnlocked: false,
  };
}

export function loadSharpRState(): SharpRState {
  if (typeof window === "undefined") {
    return createSeededInitialState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = createSeededInitialState();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw) as SharpRState;
    if (!parsed || parsed.version !== 1 || !parsed.dailyRecords) {
      const seeded = createSeededInitialState();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    return parsed;
  } catch {
    return createSeededInitialState();
  }
}

export function saveSharpRState(state: SharpRState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors in private browsing
  }
}

export function computeCurrentStreak(dailyRecords: Record<string, DailyRecord>): number {
  let streak = 0;
  const todayKey = getTodayKey();
  const todayRec = dailyRecords[todayKey];
  const playedToday =
    !!todayRec && Object.keys(todayRec.official).length > 0;

  // If today is already played, count backward from 0; otherwise count active streak from yesterday (1)
  let offset = playedToday ? 0 : 1;

  while (offset < 400) {
    const key = getRelativeDateKey(offset);
    const rec = dailyRecords[key];
    if (rec && Object.keys(rec.official).length > 0) {
      streak++;
      offset++;
    } else {
      break;
    }
  }
  return streak;
}

export function computeBestStreak(dailyRecords: Record<string, DailyRecord>): number {
  const playedDates = Object.values(dailyRecords)
    .filter((r) => Object.keys(r.official).length > 0)
    .map((r) => r.dateKey)
    .sort();

  if (playedDates.length === 0) return 0;

  let best = 1;
  let current = 1;

  for (let i = 1; i < playedDates.length; i++) {
    const prev = new Date(playedDates[i - 1] + "T12:00:00");
    const curr = new Date(playedDates[i] + "T12:00:00");
    const diffDays = Math.round((curr.getTime() - prev.getTime()) / 86400000);
    if (diffDays === 1) {
      current++;
      best = Math.max(best, current);
    } else if (diffDays > 1) {
      current = 1;
    }
  }
  return Math.max(best, computeCurrentStreak(dailyRecords));
}

export interface ChartPoint30D {
  dateKey: string;
  label: string;
  score: number | null;
  reactionScore: number | null;
  numberScore: number | null;
  visualScore: number | null;
  gamesPlayed: number;
  isToday: boolean;
}

export function buildLast30DaysSeries(
  dailyRecords: Record<string, DailyRecord>
): ChartPoint30D[] {
  const points: ChartPoint30D[] = [];
  for (let daysAgo = 29; daysAgo >= 0; daysAgo--) {
    const dateKey = getRelativeDateKey(daysAgo);
    const rec = dailyRecords[dateKey];
    const gamesPlayed = rec ? Object.keys(rec.official).length : 0;

    // Only plot days that have an official composite score so the line connects active days cleanly,
    // except keep date ticks visible across the 30-day timeline
    points.push({
      dateKey,
      label: daysAgo === 0 ? "Today" : formatShortDate(dateKey),
      score: rec?.compositeScore ?? null,
      reactionScore: rec?.official["reaction-time"]?.normalizedScore ?? null,
      numberScore: rec?.official["number-memory"]?.normalizedScore ?? null,
      visualScore: rec?.official["visual-memory"]?.normalizedScore ?? null,
      gamesPlayed,
      isToday: daysAgo === 0,
    });
  }
  return points;
}

export interface HeatmapDayCell {
  dateKey: string;
  label: string;
  gamesCount: number;
  compositeScore: number | null;
  intensity: 0 | 1 | 2 | 3 | 4;
  isToday: boolean;
  isFuture: boolean;
}

export function buildHeatmapWeeks(
  dailyRecords: Record<string, DailyRecord>,
  numWeeks = 16
): HeatmapDayCell[][] {
  // Align columns Sunday..Saturday like GitHub contribution graph, ending in current week
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const todayDayOfWeek = today.getDay(); // 0 (Sun) .. 6 (Sat)
  const endOfCurrentWeekOffset = 6 - todayDayOfWeek;

  const totalCells = numWeeks * 7;
  const weeks: HeatmapDayCell[][] = [];

  for (let w = 0; w < numWeeks; w++) {
    const weekCol: HeatmapDayCell[] = [];
    for (let d = 0; d < 7; d++) {
      const cellIndexFromEnd = totalCells - 1 - (w * 7 + d);
      const daysRelativeToToday = cellIndexFromEnd - endOfCurrentWeekOffset;

      const dateKey = getRelativeDateKey(daysRelativeToToday);
      const isFuture = daysRelativeToToday < 0;
      const isToday = daysRelativeToToday === 0;
      const rec = isFuture ? undefined : dailyRecords[dateKey];
      const gamesCount = rec ? Object.keys(rec.official).length : 0;
      const compositeScore = rec?.compositeScore ?? null;

      let intensity: 0 | 1 | 2 | 3 | 4 = 0;
      if (gamesCount === 1) intensity = 1;
      else if (gamesCount === 2) intensity = 2;
      else if (gamesCount >= 3) {
        intensity = (compositeScore ?? 0) >= 780 ? 4 : 3;
      }

      weekCol.push({
        dateKey,
        label: formatShortDate(dateKey),
        gamesCount,
        compositeScore,
        intensity,
        isToday,
        isFuture,
      });
    }
    weeks.push(weekCol);
  }

  return weeks;
}

export function getSevenDayAverageRaw(
  dailyRecords: Record<string, DailyRecord>,
  gameId: CoreGameId
): number | null {
  const values: number[] = [];
  for (let daysAgo = 0; daysAgo <= 7; daysAgo++) {
    const rec = dailyRecords[getRelativeDateKey(daysAgo)];
    const attempt = rec?.official[gameId];
    if (attempt) values.push(attempt.rawValue);
  }
  if (values.length === 0) return null;
  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  return gameId === "reaction-time" ? Math.round(avg) : Number(avg.toFixed(1));
}

export function applyGameAttempt(
  prevState: SharpRState,
  gameId: CoreGameId,
  rawValue: number,
  requestedMode: "official" | "practice"
): { nextState: SharpRState; summary: RecordAttemptResult } {
  const todayKey = getTodayKey();
  const normalizedScore = normalizeGameScore(gameId, rawValue);
  const percentileToday = calculateDailyPercentile(gameId, rawValue);

  const existingToday: DailyRecord = prevState.dailyRecords[todayKey] ?? {
    dateKey: todayKey,
    official: {},
    practiceRuns: 0,
    compositeScore: null,
  };

  const alreadyPlayedOfficialThisGame = !!existingToday.official[gameId];
  const hadAnyOfficialTodayBefore = Object.keys(existingToday.official).length > 0;
  const previousStreak = computeCurrentStreak(prevState.dailyRecords);

  const effectiveMode: "official" | "practice" =
    requestedMode === "official" && !alreadyPlayedOfficialThisGame
      ? "official"
      : "practice";

  const attempt: GameAttempt = {
    id: `${todayKey}-${gameId}-${Date.now()}`,
    gameId,
    rawValue,
    normalizedScore,
    mode: effectiveMode,
    timestamp: Date.now(),
    dateKey: todayKey,
  };

  const nextOfficial =
    effectiveMode === "official"
      ? { ...existingToday.official, [gameId]: attempt }
      : { ...existingToday.official };

  const officialList = Object.values(nextOfficial);
  const nextCompositeScore =
    officialList.length > 0
      ? Math.round(
          officialList.reduce((acc, item) => acc + item.normalizedScore, 0) /
            officialList.length
        )
      : existingToday.compositeScore;

  const updatedTodayRecord: DailyRecord = {
    dateKey: todayKey,
    official: nextOfficial,
    practiceRuns:
      effectiveMode === "practice"
        ? existingToday.practiceRuns + 1
        : existingToday.practiceRuns,
    compositeScore: nextCompositeScore,
  };

  const nextDailyRecords = {
    ...prevState.dailyRecords,
    [todayKey]: updatedTodayRecord,
  };

  // Check Personal Best (counts across both official and practice runs!)
  const previousPb = prevState.personalBests[gameId];
  const isNewPersonalBest =
    !previousPb || isBetterRawScore(gameId, rawValue, previousPb.rawValue);

  const nextPersonalBests = {
    ...prevState.personalBests,
    [gameId]: isNewPersonalBest
      ? {
          rawValue,
          normalizedScore,
          dateKey: todayKey,
        }
      : previousPb,
  };

  const nextState: SharpRState = {
    ...prevState,
    dailyRecords: nextDailyRecords,
    personalBests: nextPersonalBests,
    recentAttempts: [attempt, ...prevState.recentAttempts].slice(0, 40),
    totalPracticeRuns:
      effectiveMode === "practice"
        ? prevState.totalPracticeRuns + 1
        : prevState.totalPracticeRuns,
  };

  const newStreak = computeCurrentStreak(nextDailyRecords);
  const streakIncremented =
    effectiveMode === "official" &&
    !hadAnyOfficialTodayBefore &&
    newStreak > previousStreak;

  const summary: RecordAttemptResult = {
    attempt,
    normalizedScore,
    percentileToday,
    isNewPersonalBest,
    previousPersonalBest: previousPb,
    wasOfficialRecorded: effectiveMode === "official",
    streakIncremented,
    newStreak,
    todaysCompositeScore: nextCompositeScore,
    completedOfficialCountToday: GAMES.filter((g) => !!nextOfficial[g.id]).length,
    sevenDayAverageRaw: getSevenDayAverageRaw(nextDailyRecords, gameId),
  };

  return { nextState, summary };
}
