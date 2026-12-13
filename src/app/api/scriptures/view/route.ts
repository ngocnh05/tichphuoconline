import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { scriptureId?: string };
    const scriptureId = (body.scriptureId ?? "").trim();

    if (!scriptureId) {
      return NextResponse.json({ error: "Thiếu mã bài kinh." }, { status: 400 });
    }

    const db = getDb();
    db.prepare("UPDATE scriptures SET view_count = COALESCE(view_count, 0) + 1 WHERE id = ?").run(scriptureId);
    const updated = db
      .prepare("SELECT view_count FROM scriptures WHERE id = ?")
      .get(scriptureId) as { view_count: number } | undefined;

    if (!updated) {
      return NextResponse.json({ error: "Không tìm thấy bài kinh." }, { status: 404 });
    }

    return NextResponse.json({ viewCount: updated.view_count });
  } catch (error) {
    console.error("Increment view count error:", error);
    return NextResponse.json({ error: "Không thể cập nhật lượt xem." }, { status: 500 });
  }
}
