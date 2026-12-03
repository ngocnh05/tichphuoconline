import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getDb, hashPassword, UserRow } from "@/lib/db";
import { setSessionCookie, toPublicUser } from "@/lib/auth";

const AVATAR_PALETTE = ["#8D5B2D", "#6D4C41", "#B7791F", "#9C5700", "#5D4037", "#795548"];

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
      dharmaName?: string;
      bio?: string;
    };

    const email = (body.email ?? "").trim().toLowerCase();
    const password = body.password ?? "";
    const dharmaName = (body.dharmaName ?? "").trim();
    const bio = (body.bio ?? "").trim().slice(0, 200);

    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Vui lòng nhập địa chỉ email hợp lệ." }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ error: "Mật khẩu cần tối thiểu 6 ký tự." }, { status: 400 });
    }
    if (dharmaName.length < 2 || dharmaName.length > 40) {
      return NextResponse.json({ error: "Pháp danh / tên hiển thị cần từ 2 đến 40 ký tự." }, { status: 400 });
    }

    const db = getDb();
    const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email) as { id: string } | undefined;
    if (existing) {
      return NextResponse.json({ error: "Email này đã được đăng ký trước đó." }, { status: 409 });
    }

    const id = `usr-${crypto.randomUUID()}`;
    const passwordHash = hashPassword(password);
    const avatarColor = AVATAR_PALETTE[Math.floor(Math.random() * AVATAR_PALETTE.length)];
    const createdAt = new Date().toISOString();

    db.prepare(`
      INSERT INTO users (
        id, email, password_hash, dharma_name, avatar_color,
        total_merit, current_streak, longest_streak, last_practice_date, bio, created_at
      ) VALUES (?, ?, ?, ?, ?, 0, 0, 0, NULL, ?, ?)
    `).run(id, email, passwordHash, dharmaName, avatarColor, bio, createdAt);

    const userRow = db.prepare("SELECT * FROM users WHERE id = ?").get(id) as unknown as UserRow;
    await setSessionCookie(id);

    return NextResponse.json({ user: toPublicUser(userRow) }, { status: 201 });
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json({ error: "Không thể đăng ký tài khoản lúc này." }, { status: 500 });
  }
}
