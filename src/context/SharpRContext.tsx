"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { User } from "@supabase/supabase-js";
import { CoreGameId } from "@/lib/types";
import { GAMES } from "@/lib/scoring";
import {
  applyGameAttempt,
  buildHeatmapWeeks,
  buildLast30DaysSeries,
  ChartPoint30D,
  clearSharpRState,
  computeBestStreak,
  computeCurrentStreak,
  createEmptyState,
  DailyRecord,
  GameAttempt,
  getSevenDayAverageRaw,
  HeatmapDayCell,
  loadSharpRState,
  RecordAttemptResult,
  saveSharpRState,
  SharpRState,
} from "@/lib/storage";
import {
  loadCloudProgressState,
  pushAttemptToCloud,
  upsertCloudProfile,
} from "@/lib/supabase";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { getRelativeDateKey, getTodayKey } from "@/lib/utils";
import type { AuthMode } from "@/components/auth/AuthPanel";

export type CloudSyncStatus = "local" | "syncing" | "synced" | "error";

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
  cloudUser: User | null;
  cloudSyncStatus: CloudSyncStatus;
  authModalOpen: boolean;
  authModalMode: AuthMode;
  setAuthModalMode: (mode: AuthMode) => void;
  openAuthModal: (mode?: AuthMode) => void;
  closeAuthModal: () => void;
  signOutCloud: () => Promise<void>;
}

const SharpRContext = createContext<SharpRContextValue | null>(null);

export function SharpRProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<SharpRState>(() => createEmptyState());
  const [isHydrated, setIsHydrated] = useState(false);
  const [cloudUser, setCloudUser] = useState<User | null>(null);
  const [cloudSyncStatus, setCloudSyncStatus] =
    useState<CloudSyncStatus>("local");
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<AuthMode>("login");

  useEffect(() => {
    const loaded = loadSharpRState();
    setState(loaded);
    setIsHydrated(true);

    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    let syncedUserId: string | null = null;
    let activeRequest = 0;

    const syncUserSession = async (
      user: User,
      shouldUpsertProfile: boolean
    ) => {
      setCloudUser(user);

      // Avoid redundant parallel fetches when INITIAL_SESSION and SIGNED_IN fire back-to-back
      if (syncedUserId === user.id && !shouldUpsertProfile) {
        return;
      }

      const reqId = ++activeRequest;
      syncedUserId = user.id;
      setCloudSyncStatus("syncing");
      try {
        // Load strictly this user's real cloud attempts (brand new accounts start at 0)
        const cloudState = await loadCloudProgressState(user.id);
        if (reqId !== activeRequest) return;
        setState(cloudState);
        saveSharpRState(cloudState);

        if (shouldUpsertProfile) {
          const ok = await upsertCloudProfile({
            userId: user.id,
            email: user.email,
            currentStreak: computeCurrentStreak(cloudState.dailyRecords),
            bestStreak: computeBestStreak(cloudState.dailyRecords),
          });
          if (reqId === activeRequest) {
            setCloudSyncStatus(ok ? "synced" : "error");
          }
        } else {
          setCloudSyncStatus("synced");
        }
      } catch {
        if (reqId === activeRequest) {
          setCloudSyncStatus("error");
        }
      }
    };

    const { data: listener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        const nextUser = session?.user ?? null;
        if (!nextUser) {
          syncedUserId = null;
          setCloudUser(null);
          setCloudSyncStatus("local");
          if (event === "SIGNED_OUT") {
            const empty = createEmptyState();
            setState(empty);
            clearSharpRState();
          }
          return;
        }
        // Only write to profiles on explicit sign-in; INITIAL_SESSION & TOKEN_REFRESHED just read
        void syncUserSession(nextUser, event === "SIGNED_IN");
      }
    );

    return () => {
      listener.subscription.unsubscribe();
    };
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
    return 0;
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
      const { nextState, summary } = applyGameAttempt(
        state,
        gameId,
        rawValue,
        mode
      );
      setState(nextState);
      saveSharpRState(nextState);

      if (cloudUser) {
        const updatedToday = nextState.dailyRecords[getTodayKey()];
        setCloudSyncStatus("syncing");
        void pushAttemptToCloud({
          userId: cloudUser.id,
          attempt: summary.attempt,
          todayRecord: updatedToday,
          currentStreak: summary.newStreak,
          bestStreak: computeBestStreak(nextState.dailyRecords),
        }).then((res) => {
          setCloudSyncStatus(res.ok ? "synced" : "error");
        });
      }

      return summary;
    },
    [state, cloudUser]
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
    const fresh = createEmptyState();
    setState(fresh);
    clearSharpRState();
  }, []);

  const openAuthModal = useCallback((mode: AuthMode = "login") => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  }, []);
  const closeAuthModal = useCallback(() => setAuthModalOpen(false), []);

  const signOutCloud = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setCloudUser(null);
    setCloudSyncStatus("local");
    const empty = createEmptyState();
    setState(empty);
    clearSharpRState();
  }, []);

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
      cloudUser,
      cloudSyncStatus,
      authModalOpen,
      authModalMode,
      setAuthModalMode,
      openAuthModal,
      closeAuthModal,
      signOutCloud,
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
      cloudUser,
      cloudSyncStatus,
      authModalOpen,
      authModalMode,
      openAuthModal,
      closeAuthModal,
      signOutCloud,
    ]
  );

  return (
    <SharpRContext.Provider value={value}>{children}</SharpRContext.Provider>
  );
}

export function useSharpR() {
  const ctx = useContext(SharpRContext);
  if (!ctx) {
    throw new Error("useSharpR must be used within a SharpRProvider");
  }
  return ctx;
}
