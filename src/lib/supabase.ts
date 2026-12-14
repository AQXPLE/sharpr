import { CoreGameId } from "./types";
import { isBetterRawScore } from "./scoring";
import {
  createEmptyState,
  DailyRecord,
  GameAttempt,
  PersonalBestRecord,
  SharpRState,
} from "./storage";
import {
  getSupabaseBrowserClient,
  isSupabaseConfigured,
} from "./supabase/client";

export { isSupabaseConfigured };
export const supabase = getSupabaseBrowserClient();

export async function upsertCloudProfile(params: {
  userId: string;
  email?: string | null;
  currentStreak: number;
  bestStreak: number;
}): Promise<boolean> {
  const client = getSupabaseBrowserClient();
  if (!client) return false;
  const displayName = params.email ? params.email.split("@")[0] : null;
  const { error } = await client.from("profiles").upsert(
    {
      id: params.userId,
      display_name: displayName,
      current_streak: params.currentStreak,
      best_streak: params.bestStreak,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );
  return !error;
}

export async function pushAttemptToCloud(params: {
  userId: string;
  attempt: GameAttempt;
  todayRecord: DailyRecord;
  currentStreak: number;
  bestStreak: number;
}): Promise<{ ok: boolean; error?: string }> {
  const client = getSupabaseBrowserClient();
  if (!client) return { ok: false, error: "Supabase not configured" };

  const { userId, attempt, todayRecord, currentStreak, bestStreak } = params;

  const { error: attemptErr } = await client.from("game_attempts").insert({
    user_id: userId,
    game_id: attempt.gameId,
    play_mode: attempt.mode,
    raw_value: attempt.rawValue,
    normalized_score: attempt.normalizedScore,
    played_date: attempt.dateKey,
  });

  if (attemptErr) {
    return { ok: false, error: attemptErr.message };
  }

  const officialCount = Object.keys(todayRecord.official).length;
  if (officialCount > 0 && todayRecord.compositeScore !== null) {
    const { error: dailyErr } = await client.from("daily_brain_scores").upsert(
      {
        user_id: userId,
        score_date: todayRecord.dateKey,
        reaction_score:
          todayRecord.official["reaction-time"]?.normalizedScore ?? null,
        number_score:
          todayRecord.official["number-memory"]?.normalizedScore ?? null,
        visual_score:
          todayRecord.official["visual-memory"]?.normalizedScore ?? null,
        typing_score:
          todayRecord.official["typing-speed"]?.normalizedScore ?? null,
        color_clash_score:
          todayRecord.official["color-clash"]?.normalizedScore ?? null,
        speed_math_score:
          todayRecord.official["speed-math"]?.normalizedScore ?? null,
        composite_score: todayRecord.compositeScore,
        games_completed: officialCount,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id,score_date" }
    );

    if (dailyErr) {
      return { ok: false, error: dailyErr.message };
    }
  }

  const { error: profileErr } = await client.from("profiles").upsert(
    {
      id: userId,
      current_streak: currentStreak,
      best_streak: bestStreak,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );

  if (profileErr) {
    return { ok: false, error: profileErr.message };
  }

  return { ok: true };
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

export async function loadCloudProgressState(
  userId: string
): Promise<SharpRState> {
  const fresh = createEmptyState();
  const client = getSupabaseBrowserClient();
  if (!client) return fresh;

  // Fetch newest 400 real attempts strictly belonging to this user
  const { data: rows, error } = await client
    .from("game_attempts")
    .select(
      "id, game_id, play_mode, raw_value, normalized_score, played_date, created_at"
    )
    .eq("user_id", userId)
    .order("played_date", { ascending: false })
    .limit(400);

  if (error || !rows || rows.length === 0) {
    return fresh;
  }

  const chronological = [...(rows as CloudAttemptRow[])].reverse();
  const nextDailyRecords: Record<string, DailyRecord> = {};
  const nextPersonalBests: Record<CoreGameId, PersonalBestRecord | null> = {
    ...fresh.personalBests,
  };
  const recentAttempts: GameAttempt[] = [];
  let totalPracticeRuns = 0;

  for (const row of chronological) {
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

    recentAttempts.push(attempt);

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
    } else {
      totalPracticeRuns++;
      nextDailyRecords[row.played_date] = {
        ...existingDay,
        practiceRuns: existingDay.practiceRuns + 1,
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
    ...fresh,
    hasRealAttempts: true,
    dailyRecords: nextDailyRecords,
    personalBests: nextPersonalBests,
    recentAttempts: recentAttempts.slice(-40).reverse(),
    totalPracticeRuns,
  };
}
