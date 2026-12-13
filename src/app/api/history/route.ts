import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { getDb, HistoryArticleRow } from "@/lib/db";

export async function GET() {
  const db = getDb();
  const articles = db
    .prepare("SELECT * FROM history_articles ORDER BY sort_order ASC, created_at DESC")
    .all() as unknown as HistoryArticleRow[];

  return NextResponse.json({ articles });
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const title = String(formData.get("title") ?? "").trim();
    const eraLabel = String(formData.get("eraLabel") ?? "").trim() || "Bài viết đóng góp";
    const summary = String(formData.get("summary") ?? "").trim();
    const content = String(formData.get("content") ?? "").trim();
    const sourceRef = String(formData.get("sourceRef") ?? "").trim() || "Người dùng đóng góp";
    const imageUrlInput = String(formData.get("imageUrl") ?? "").trim();
    const imageFile = formData.get("imageFile");

    if (title.length < 4 || title.length > 160) {
      return NextResponse.json({ error: "Tiêu đề bài viết cần từ 4 đến 160 ký tự." }, { status: 400 });
    }
    if (content.length < 20) {
      return NextResponse.json({ error: "Nội dung bài viết cần tối thiểu 20 ký tự." }, { status: 400 });
    }

    let finalImageUrl = imageUrlInput || "/images/ommani/buddhist-teachings.jpg";

    if (imageFile && imageFile instanceof File && imageFile.size > 0) {
      if (imageFile.size > 5 * 1024 * 1024) {
        return NextResponse.json({ error: "Ảnh tải lên không được vượt quá 5MB." }, { status: 400 });
      }
      const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
      if (!allowedTypes.includes(imageFile.type)) {
        return NextResponse.json({ error: "Chỉ hỗ trợ định dạng ảnh JPG, PNG, WEBP hoặc GIF." }, { status: 400 });
      }

      const ext =
        imageFile.type === "image/png"
          ? "png"
          : imageFile.type === "image/webp"
          ? "webp"
          : imageFile.type === "image/gif"
          ? "gif"
          : "jpg";
      const fileName = `history-${crypto.randomUUID().slice(0, 10)}.${ext}`;
      const uploadDir = path.join(process.cwd(), "public", "uploads");
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
      const buffer = Buffer.from(await imageFile.arrayBuffer());
      fs.writeFileSync(path.join(uploadDir, fileName), buffer);
      finalImageUrl = `/uploads/${fileName}`;
    }

    const id = `hist-${crypto.randomUUID().slice(0, 8)}`;
    const createdAt = new Date().toISOString();
    const resolvedSummary = summary || content.slice(0, 140) + (content.length > 140 ? "..." : "");

    const db = getDb();
    db.prepare(`
      INSERT INTO history_articles (
        id, title, era_label, summary, content, image_url, source_ref, is_user_created, sort_order, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 1, 200, ?)
    `).run(id, title, eraLabel, resolvedSummary, content, finalImageUrl, sourceRef, createdAt);

    const created = db
      .prepare("SELECT * FROM history_articles WHERE id = ?")
      .get(id) as unknown as HistoryArticleRow;

    return NextResponse.json({ article: created }, { status: 201 });
  } catch (error) {
    console.error("Create history article error:", error);
    return NextResponse.json({ error: "Không thể đăng tải bài viết lúc này." }, { status: 500 });
  }
}
