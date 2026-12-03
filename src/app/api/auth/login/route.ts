import { NextResponse } from "next/server";
import { getDb, UserRow, verifyPassword } from "@/lib/db";
import { setSessionCookie, toPublicUser } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string; password?: string };
    const email = (body.email ?? "").trim().toLowerCase();
    const password = body.password ?? "";

    if (!email || !password) {
      return NextResponse.json({ error: "Vui lòng nhập đầy đủ email và mật khẩu." }, { status: 400 });
    }

    const db = getDb();
    const userRow = db.prepare("SELECT * FROM users WHERE email = ?").get(email) as UserRow | undefined;
    if (!userRow || !verifyPassword(password, userRow.password_hash)) {
      return NextResponse.json({ error: "Email hoặc mật khẩu chưa đúng." }, { status: 401 });
    }

    await setSessionCookie(userRow.id);
    return NextResponse.json({ user: toPublicUser(userRow) });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ error: "Không thể đăng nhập lúc này." }, { status: 500 });
  }
}
