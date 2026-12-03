import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb, PracticeLogRow, UserRow } from "@/lib/db";
import { toPublicUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ user: null, logs: [] });
  }

  const db = getDb();
  const logs = db
    .prepare(
      `SELECT * FROM practice_logs
       WHERE user_id = ?
       ORDER BY created_at DESC
       LIMIT 30`
    )
    .all(user.id) as unknown as PracticeLogRow[];

  return NextResponse.json({ user, logs });
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Vui lòng đăng nhập để cập nhật hồ sơ." }, { status: 401 });
  }

  const body = (await request.json()) as { dharmaName?: string; bio?: string };
  const dharmaName = (body.dharmaName ?? user.dharmaName).trim();
  const bio = (body.bio ?? user.bio).trim().slice(0, 200);

  if (dharmaName.length < 2 || dharmaName.length > 40) {
    return NextResponse.json({ error: "Pháp danh / tên hiển thị cần từ 2 đến 40 ký tự." }, { status: 400 });
  }

  const db = getDb();
  db.prepare("UPDATE users SET dharma_name = ?, bio = ? WHERE id = ?").run(dharmaName, bio, user.id);
  const updated = db.prepare("SELECT * FROM users WHERE id = ?").get(user.id) as unknown as UserRow;
  return NextResponse.json({ user: toPublicUser(updated) });
}
