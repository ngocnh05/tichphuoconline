import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getVietnamDateParts } from "@/lib/lunar";
import { getEffectiveDisplayStreak, getRankProgress } from "@/lib/merit";

interface LeaderboardQueryRow {
  id: string;
  dharma_name: string;
  avatar_color: string;
  total_merit: number;
  current_streak: number;
  longest_streak: number;
  last_practice_date: string | null;
  period_merit: number;
  session_count: number;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const period = searchParams.get("period") || "all"; // week | month | all
  const sort = searchParams.get("sort") || "merit"; // merit | streak

  const { year, month, day, dateKey: todayKey } = getVietnamDateParts();
  const db = getDb();

  let rows: LeaderboardQueryRow[] = [];

  if (period === "week") {
    const startUtc = Date.UTC(year, month - 1, day) - 6 * 86400000;
    const startDt = new Date(startUtc);
    const weekStartKey = `${startDt.getUTCFullYear()}-${String(startDt.getUTCMonth() + 1).padStart(2, "0")}-${String(startDt.getUTCDate()).padStart(2, "0")}`;

    rows = db
      .prepare(`
        SELECT
          u.id, u.dharma_name, u.avatar_color, u.total_merit,
          u.current_streak, u.longest_streak, u.last_practice_date,
          COALESCE(SUM(CASE WHEN pl.practiced_date >= ? THEN pl.points_earned ELSE 0 END), 0) AS period_merit,
          COUNT(CASE WHEN pl.practiced_date >= ? THEN pl.id ELSE NULL END) AS session_count
        FROM users u
        LEFT JOIN practice_logs pl ON pl.user_id = u.id
        GROUP BY u.id
      `)
      .all(weekStartKey, weekStartKey) as unknown as LeaderboardQueryRow[];
  } else if (period === "month") {
    const monthPrefix = `${year}-${String(month).padStart(2, "0")}%`;
    rows = db
      .prepare(`
        SELECT
          u.id, u.dharma_name, u.avatar_color, u.total_merit,
          u.current_streak, u.longest_streak, u.last_practice_date,
          COALESCE(SUM(CASE WHEN pl.practiced_date LIKE ? THEN pl.points_earned ELSE 0 END), 0) AS period_merit,
          COUNT(CASE WHEN pl.practiced_date LIKE ? THEN pl.id ELSE NULL END) AS session_count
        FROM users u
        LEFT JOIN practice_logs pl ON pl.user_id = u.id
        GROUP BY u.id
      `)
      .all(monthPrefix, monthPrefix) as unknown as LeaderboardQueryRow[];
  } else {
    rows = db
      .prepare(`
        SELECT
          u.id, u.dharma_name, u.avatar_color, u.total_merit,
          u.current_streak, u.longest_streak, u.last_practice_date,
          u.total_merit AS period_merit,
          COUNT(pl.id) AS session_count
        FROM users u
        LEFT JOIN practice_logs pl ON pl.user_id = u.id
        GROUP BY u.id
      `)
      .all() as unknown as LeaderboardQueryRow[];
  }

  const enriched = rows.map((row) => {
    const activeStreak = getEffectiveDisplayStreak(row.last_practice_date, row.current_streak, todayKey);
    const rank = getRankProgress(row.total_merit);
    return {
      id: row.id,
      dharmaName: row.dharma_name,
      avatarColor: row.avatar_color,
      totalMerit: row.total_merit,
      periodMerit: row.period_merit,
      activeStreak,
      longestStreak: row.longest_streak,
      sessionCount: row.session_count,
      rankName: rank.current.name,
      rankIcon: rank.current.badgeIcon,
    };
  });

  enriched.sort((a, b) => {
    if (sort === "streak") {
      if (b.activeStreak !== a.activeStreak) return b.activeStreak - a.activeStreak;
      return b.periodMerit - a.periodMerit;
    }
    if (b.periodMerit !== a.periodMerit) return b.periodMerit - a.periodMerit;
    if (b.activeStreak !== a.activeStreak) return b.activeStreak - a.activeStreak;
    return b.totalMerit - a.totalMerit;
  });

  return NextResponse.json({
    period,
    sort,
    entries: enriched.slice(0, 50),
  });
}
