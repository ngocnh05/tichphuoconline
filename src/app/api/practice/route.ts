import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getDb, PracticeLogRow, ScriptureRow, UserRow } from "@/lib/db";
import { getCurrentUser, toPublicUser } from "@/lib/auth";
import { getTodayLunarInfo, getVietnamDateParts } from "@/lib/lunar";
import { calculateNextStreak, computeMeritPoints, PracticeType } from "@/lib/merit";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Vui lòng đăng nhập." }, { status: 401 });
  }

  const db = getDb();
  const logs = db
    .prepare("SELECT * FROM practice_logs WHERE user_id = ? ORDER BY created_at DESC LIMIT 50")
    .all(user.id) as unknown as PracticeLogRow[];

  return NextResponse.json({ logs });
}

export async function POST(request: Request) {
  const sessionUser = await getCurrentUser();
  if (!sessionUser) {
    return NextResponse.json(
      { error: "Vui lòng đăng nhập để ghi nhận công đức vào hồ sơ." },
      { status: 401 }
    );
  }

  try {
    const body = (await request.json()) as {
      practiceType?: PracticeType;
      scriptureId?: string;
      beadCount?: number;
      durationSeconds?: number;
      dedicationNote?: string;
    };

    const practiceType = body.practiceType;
    if (!practiceType || !["scripture", "mala", "meditation"].includes(practiceType)) {
      return NextResponse.json({ error: "Loại hình tu tập không hợp lệ." }, { status: 400 });
    }

    const db = getDb();
    const dedicationNote = (body.dedicationNote ?? "").trim().slice(0, 240);
    let title = "";
    let scriptureId: string | null = null;
    let scriptureBaseMerit = 20;
    let beadCount = 0;
    let durationSeconds = Math.max(0, Math.round(body.durationSeconds ?? 0));

    if (practiceType === "scripture") {
      if (!body.scriptureId) {
        return NextResponse.json({ error: "Thiếu mã bài kinh đã đọc." }, { status: 400 });
      }
      const scripture = db
        .prepare("SELECT * FROM scriptures WHERE id = ?")
        .get(body.scriptureId) as unknown as ScriptureRow | undefined;

      if (!scripture) {
        return NextResponse.json({ error: "Không tìm thấy bài kinh trong thư viện." }, { status: 404 });
      }
      scriptureId = scripture.id;
      scriptureBaseMerit = scripture.base_merit;
      title = `Hoàn thành: ${scripture.title}`;
      durationSeconds = Math.max(15, durationSeconds || scripture.estimated_minutes * 60);
    } else if (practiceType === "mala") {
      beadCount = Math.round(body.beadCount ?? 0);
      if (beadCount < 18) {
        return NextResponse.json(
          { error: "Cần lần ít nhất 18 hạt để ghi nhận một vòng tràng hạt." },
          { status: 400 }
        );
      }
      title = `Lần tràng hạt (${beadCount} hạt)`;
    } else if (practiceType === "meditation") {
      if (durationSeconds < 60) {
        return NextResponse.json(
          { error: "Phiên thiền cần tối thiểu 1 phút để ghi nhận công đức." },
          { status: 400 }
        );
      }
      const mins = Math.floor(durationSeconds / 60);
      title = `Thiền định ${mins} phút`;
    }

    const now = new Date();
    const { dateKey: todayKey } = getVietnamDateParts(now);
    const lunarInfo = getTodayLunarInfo(now);

    const userRow = db.prepare("SELECT * FROM users WHERE id = ?").get(sessionUser.id) as unknown as UserRow;

    const streakResult = calculateNextStreak(
      userRow.last_practice_date,
      userRow.current_streak,
      userRow.longest_streak,
      todayKey
    );

    const pointsBreakdown = computeMeritPoints({
      practiceType,
      scriptureBaseMerit,
      beadCount,
      durationSeconds,
      multiplier: lunarInfo.multiplier,
      isFirstPracticeToday: streakResult.isFirstPracticeToday,
      newStreak: streakResult.newStreak,
    });

    const logId = `log-${crypto.randomUUID()}`;
    const createdAt = now.toISOString();

    db.exec("BEGIN");
    try {
      db.prepare(`
        INSERT INTO practice_logs (
          id, user_id, practice_type, scripture_id, title,
          duration_seconds, bead_count, base_points, multiplier, streak_bonus,
          points_earned, lunar_date_label, is_auspicious_day, auspicious_reason,
          dedication_note, practiced_date, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        logId,
        userRow.id,
        practiceType,
        scriptureId,
        title,
        durationSeconds,
        beadCount,
        pointsBreakdown.basePoints,
        lunarInfo.multiplier,
        pointsBreakdown.streakBonus,
        pointsBreakdown.totalPoints,
        lunarInfo.lunarLabel,
        lunarInfo.isAuspiciousDay ? 1 : 0,
        lunarInfo.multiplierReason ?? "",
        dedicationNote,
        todayKey,
        createdAt
      );

      db.prepare(`
        UPDATE users
        SET total_merit = total_merit + ?,
            current_streak = ?,
            longest_streak = ?,
            last_practice_date = ?
        WHERE id = ?
      `).run(
        pointsBreakdown.totalPoints,
        streakResult.newStreak,
        streakResult.newLongestStreak,
        todayKey,
        userRow.id
      );

      db.exec("COMMIT");
    } catch (txErr) {
      db.exec("ROLLBACK");
      throw txErr;
    }

    const updatedUser = db.prepare("SELECT * FROM users WHERE id = ?").get(userRow.id) as unknown as UserRow;
    const createdLog = db
      .prepare("SELECT * FROM practice_logs WHERE id = ?")
      .get(logId) as unknown as PracticeLogRow;

    return NextResponse.json(
      {
        user: toPublicUser(updatedUser),
        log: createdLog,
        breakdown: {
          ...pointsBreakdown,
          multiplier: lunarInfo.multiplier,
          multiplierReason: lunarInfo.multiplierReason,
          wasResetGently: streakResult.wasResetGently,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Record practice error:", error);
    return NextResponse.json({ error: "Không thể ghi nhận phiên tu tập lúc này." }, { status: 500 });
  }
}
