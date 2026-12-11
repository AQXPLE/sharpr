import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { CoreGameId } from "./monetization";
import { isBetterRawScore } from "./scoring";
import {
  DailyRecord,
  GameAttempt,
  PersonalBestRecord,
  SharpRState,
} from "./storage";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

export const supabase: SupabaseClient | null =
  supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

export async function upsertCloudProfile(params: {
  userId: string;
  email?: string | null;
  currentStreak: number;
  bestStreak: number;
}) {
  if (!supabase) return;
  const displayName = params.email ? params.email.split("@")[0] : null;
  await supabase.from("profiles").upsert(
    {
      id: params.userId,
      display_name: displayName,
      current_streak: params.currentStreak,
      best_streak: params.bestStreak,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );
}

export async function pushAttemptToCloud(params: {
  userId: string;
  attempt: GameAttempt;
  todayRecord: DailyRecord;
  currentStreak: number;
  bestStreak: number;
}) {
  if (!supabase) return;

  const { userId, attempt, todayRecord, currentStreak, bestStreak } = params;

  // 1. Insert attempt row
  await supabase.from("game_attempts").insert({
    user_id: userId,
    game_id: attempt.gameId,
    play_mode: attempt.mode,
    raw_value: attempt.rawValue,
    normalized_score: attempt.normalizedScore,
    played_date: attempt.dateKey,
  });

  // 2. If an official attempt exists today, upsert daily_brain_scores rollup
  const officialCount = Object.keys(todayRecord.official).length;
  if (officialCount > 0 && todayRecord.compositeScore !== null) {
    await supabase.from("daily_brain_scores").upsert(
      {
        user_id: userId,
        score_date: todayRecord.dateKey,
        reaction_score:
          todayRecord.official["reaction-time"]?.normalizedScore ?? null,
        number_score:
          todayRecord.official["number-memory"]?.normalizedScore ?? null,
        visual_score:
          todayRecord.official["visual-memory"]?.normalizedScore ?? null,
        composite_score: todayRecord.compositeScore,
        games_completed: officialCount,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id,score_date" }
    );
  }

  // 3. Update profile streak stats
  await supabase
    .from("profiles")
    .upsert(
      {
        id: userId,
        current_streak: currentStreak,
        best_streak: bestStreak,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );
}

interface CloudAttemptRow {
  id: number;
  game_id: CoreGameId;
  play_mode: "official" | "practice";
  raw_value: number;
  normalized_score: number;
  played_date: string;
  created_at: string;
}

export async function mergeCloudProgressIntoState(
  userId: string,
  localState: SharpRState
): Promise<SharpRState> {
  if (!supabase) return localState;

  const { data: rows, error } = await supabase
    .from("game_attempts")
    .select(
      "id, game_id, play_mode, raw_value, normalized_score, played_date, created_at"
    )
    .eq("user_id", userId)
    .order("played_date", { ascending: true })
    .limit(400);

  if (error || !rows || rows.length === 0) {
    return localState;
  }

  const nextDailyRecords: Record<string, DailyRecord> = {
    ...localState.dailyRecords,
  };
  const nextPersonalBests: Record<CoreGameId, PersonalBestRecord | null> = {
    ...localState.personalBests,
  };

  for (const row of rows as CloudAttemptRow[]) {
    const rawNum = Number(row.raw_value);
    const attempt: GameAttempt = {
      id: `cloud-${row.id}`,
      gameId: row.game_id,
      rawValue: rawNum,
      normalizedScore: row.normalized_score,
      mode: row.play_mode,
      timestamp: new Date(row.created_at).getTime(),
      dateKey: row.played_date,
    };

    const existingDay: DailyRecord = nextDailyRecords[row.played_date] ?? {
      dateKey: row.played_date,
      official: {},
      practiceRuns: 0,
      compositeScore: null,
    };

    if (row.play_mode === "official") {
      const updatedOfficial = {
        ...existingDay.official,
        [row.game_id]: attempt,
      };
      const vals = Object.values(updatedOfficial);
      const compositeScore =
        vals.length > 0
          ? Math.round(
              vals.reduce((sum, item) => sum + item.normalizedScore, 0) /
                vals.length
            )
          : null;

      nextDailyRecords[row.played_date] = {
        ...existingDay,
        official: updatedOfficial,
        compositeScore,
      };
    }

    const pb = nextPersonalBests[row.game_id];
    if (!pb || isBetterRawScore(row.game_id, rawNum, pb.rawValue)) {
      nextPersonalBests[row.game_id] = {
        rawValue: rawNum,
        normalizedScore: row.normalized_score,
        dateKey: row.played_date,
      };
    }
  }

  return {
    ...localState,
    dailyRecords: nextDailyRecords,
    personalBests: nextPersonalBests,
  };
}
