import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getDb, ScriptureRow } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const db = getDb();
  const scriptures = db
    .prepare("SELECT * FROM scriptures ORDER BY sort_order ASC, created_at ASC")
    .all() as unknown as ScriptureRow[];

  return NextResponse.json({ scriptures });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Vui lòng đăng nhập để thêm kinh/bài tụng mới." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      title?: string;
      sanskritOrPali?: string;
      category?: "kinh" | "chu" | "sam_hoi" | "ke";
      summary?: string;
      content?: string;
      estimatedMinutes?: number;
      baseMerit?: number;
    };

    const title = (body.title ?? "").trim();
    const content = (body.content ?? "").trim();
    const summary = (body.summary ?? "").trim() || "Bài thực hành chánh niệm bổ sung bởi hành giả.";
    const sanskritOrPali = (body.sanskritOrPali ?? "").trim();
    const category = body.category ?? "kinh";
    const estimatedMinutes = Math.max(1, Math.min(60, Math.round(body.estimatedMinutes ?? 5)));
    const baseMerit = Math.max(10, Math.min(50, Math.round(body.baseMerit ?? 20)));

    if (title.length < 3 || title.length > 120) {
      return NextResponse.json({ error: "Tiêu đề kinh cần từ 3 đến 120 ký tự." }, { status: 400 });
    }
    if (content.length < 20) {
      return NextResponse.json({ error: "Nội dung kinh cần tối thiểu 20 ký tự." }, { status: 400 });
    }
    if (!["kinh", "chu", "sam_hoi", "ke"].includes(category)) {
      return NextResponse.json({ error: "Danh mục không hợp lệ." }, { status: 400 });
    }

    const slugBase = title
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const id = `scr-${crypto.randomUUID().slice(0, 8)}`;
    const slug = `${slugBase || "bai-tung"}-${id.slice(-4)}`;
    const createdAt = new Date().toISOString();

    const db = getDb();
    db.prepare(`
      INSERT INTO scriptures (
        id, slug, title, sanskrit_or_pali, category, summary, content,
        estimated_minutes, base_merit, sort_order, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 200, ?)
    `).run(id, slug, title, sanskritOrPali, category, summary, content, estimatedMinutes, baseMerit, createdAt);

    const created = db.prepare("SELECT * FROM scriptures WHERE id = ?").get(id) as unknown as ScriptureRow;
    return NextResponse.json({ scripture: created }, { status: 201 });
  } catch (error) {
    console.error("Create scripture error:", error);
    return NextResponse.json({ error: "Không thể lưu bài kinh mới." }, { status: 500 });
  }
}
