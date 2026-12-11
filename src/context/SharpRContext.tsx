"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { CoreGameId, PlanTier } from "@/lib/monetization";
import { GAMES } from "@/lib/scoring";
import {
  applyGameAttempt,
  buildHeatmapWeeks,
  buildLast30DaysSeries,
  ChartPoint30D,
  computeBestStreak,
  computeCurrentStreak,
  createSeededInitialState,
  DailyRecord,
  GameAttempt,
  getSevenDayAverageRaw,
  HeatmapDayCell,
  loadSharpRState,
  RecordAttemptResult,
  saveSharpRState,
  SharpRState,
} from "@/lib/storage";
import { getRelativeDateKey, getTodayKey } from "@/lib/utils";

interface SharpRContextValue {
  isHydrated: boolean;
  state: SharpRState;
  todayRecord: DailyRecord;
  todaysOfficialCount: number;
  todaysCompositeScore: number | null;
  latestBaselineScore: number;
  displayBrainScore: number;
  currentStreak: number;
  bestStreak: number;
  chart30Days: ChartPoint30D[];
  heatmapWeeks: HeatmapDayCell[][];
  hasPlayedOfficialToday: (gameId: CoreGameId) => boolean;
  getTodaysOfficialAttempt: (gameId: CoreGameId) => GameAttempt | undefined;
  getNextUnplayedOfficialGameRoute: (excludeGameId?: CoreGameId) => string | null;
  getSevenDayAvg: (gameId: CoreGameId) => number | null;
  recordAttempt: (
    gameId: CoreGameId,
    rawValue: number,
    mode: "official" | "practice"
  ) => RecordAttemptResult;
  resetTodayOfficialRuns: () => void;
  resetAllDemoData: () => void;
  upgradeModalOpen: boolean;
  upgradeModalSource: string;
  openUpgradeModal: (source?: string) => void;
  closeUpgradeModal: () => void;
  toggleProPreview: (tier?: PlanTier) => void;
}

const SharpRContext = createContext<SharpRContextValue | null>(null);

export function SharpRProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<SharpRState>(() => createSeededInitialState());
  const [isHydrated, setIsHydrated] = useState(false);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [upgradeModalSource, setUpgradeModalSource] = useState("Pro Analytics");

  useEffect(() => {
    const loaded = loadSharpRState();
    setState(loaded);
    setIsHydrated(true);
  }, []);

  const todayKey = getTodayKey();

  const todayRecord: DailyRecord = useMemo(() => {
    return (
      state.dailyRecords[todayKey] ?? {
        dateKey: todayKey,
        official: {},
        practiceRuns: 0,
        compositeScore: null,
      }
    );
  }, [state.dailyRecords, todayKey]);

  const todaysOfficialCount = useMemo(() => {
    return GAMES.filter((g) => !!todayRecord.official[g.id]).length;
  }, [todayRecord]);

  const latestBaselineScore = useMemo(() => {
    for (let i = 1; i <= 30; i++) {
      const rec = state.dailyRecords[getRelativeDateKey(i)];
      if (rec?.compositeScore) return rec.compositeScore;
    }
    return 768;
  }, [state.dailyRecords]);

  const todaysCompositeScore = todayRecord.compositeScore;
  const displayBrainScore = todaysCompositeScore ?? latestBaselineScore;

  const currentStreak = useMemo(
    () => computeCurrentStreak(state.dailyRecords),
    [state.dailyRecords]
  );

  const bestStreak = useMemo(
    () => computeBestStreak(state.dailyRecords),
    [state.dailyRecords]
  );

  const chart30Days = useMemo(
    () => buildLast30DaysSeries(state.dailyRecords),
    [state.dailyRecords]
  );

  const heatmapWeeks = useMemo(
    () => buildHeatmapWeeks(state.dailyRecords, 16),
    [state.dailyRecords]
  );

  const hasPlayedOfficialToday = useCallback(
    (gameId: CoreGameId) => !!todayRecord.official[gameId],
    [todayRecord]
  );

  const getTodaysOfficialAttempt = useCallback(
    (gameId: CoreGameId) => todayRecord.official[gameId],
    [todayRecord]
  );

  const getNextUnplayedOfficialGameRoute = useCallback(
    (excludeGameId?: CoreGameId) => {
      const next = GAMES.find(
        (g) => g.id !== excludeGameId && !todayRecord.official[g.id]
      );
      return next ? next.route : null;
    },
    [todayRecord]
  );

  const getSevenDayAvg = useCallback(
    (gameId: CoreGameId) => getSevenDayAverageRaw(state.dailyRecords, gameId),
    [state.dailyRecords]
  );

  const recordAttempt = useCallback(
    (gameId: CoreGameId, rawValue: number, mode: "official" | "practice") => {
      const { nextState, summary } = applyGameAttempt(state, gameId, rawValue, mode);
      setState(nextState);
      saveSharpRState(nextState);
      return summary;
    },
    [state]
  );

  const resetTodayOfficialRuns = useCallback(() => {
    const key = getTodayKey();
    const nextDailyRecords = { ...state.dailyRecords };
    delete nextDailyRecords[key];
    const nextState: SharpRState = {
      ...state,
      dailyRecords: nextDailyRecords,
    };
    setState(nextState);
    saveSharpRState(nextState);
  }, [state]);

  const resetAllDemoData = useCallback(() => {
    const fresh = createSeededInitialState();
    setState(fresh);
    saveSharpRState(fresh);
  }, []);

  const openUpgradeModal = useCallback((source = "Pro Analytics") => {
    setUpgradeModalSource(source);
    setUpgradeModalOpen(true);
  }, []);

  const closeUpgradeModal = useCallback(() => {
    setUpgradeModalOpen(false);
  }, []);

  const toggleProPreview = useCallback(
    (tier: PlanTier = "pro_lifetime") => {
      const unlocking = !state.proPreviewUnlocked;
      const nextState: SharpRState = {
        ...state,
        proPreviewUnlocked: unlocking,
        planTier: unlocking ? tier : "free",
      };
      setState(nextState);
      saveSharpRState(nextState);
    },
    [state]
  );

  const value = useMemo<SharpRContextValue>(
    () => ({
      isHydrated,
      state,
      todayRecord,
      todaysOfficialCount,
      todaysCompositeScore,
      latestBaselineScore,
      displayBrainScore,
      currentStreak,
      bestStreak,
      chart30Days,
      heatmapWeeks,
      hasPlayedOfficialToday,
      getTodaysOfficialAttempt,
      getNextUnplayedOfficialGameRoute,
      getSevenDayAvg,
      recordAttempt,
      resetTodayOfficialRuns,
      resetAllDemoData,
      upgradeModalOpen,
      upgradeModalSource,
      openUpgradeModal,
      closeUpgradeModal,
      toggleProPreview,
    }),
    [
      isHydrated,
      state,
      todayRecord,
      todaysOfficialCount,
      todaysCompositeScore,
      latestBaselineScore,
      displayBrainScore,
      currentStreak,
      bestStreak,
      chart30Days,
      heatmapWeeks,
      hasPlayedOfficialToday,
      getTodaysOfficialAttempt,
      getNextUnplayedOfficialGameRoute,
      getSevenDayAvg,
      recordAttempt,
      resetTodayOfficialRuns,
      resetAllDemoData,
      upgradeModalOpen,
      upgradeModalSource,
      openUpgradeModal,
      closeUpgradeModal,
      toggleProPreview,
    ]
  );

  return <SharpRContext.Provider value={value}>{children}</SharpRContext.Provider>;
}

export function useSharpR() {
  const ctx = useContext(SharpRContext);
  if (!ctx) {
    throw new Error("useSharpR must be used within a SharpRProvider");
  }
  return ctx;
}
