"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Minus,
  Plus,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
} from "lucide-react";
import { playTempleBellSound, playWoodenBeadMoSound } from "@/lib/audio";
import type { LunarDateInfo, PracticeRewardFeedback, PublicUser, ScriptureItem } from "@/types/app";

interface ScriptureReaderProps {
  scriptures: ScriptureItem[];
  user: PublicUser | null;
  todayLunar: LunarDateInfo;
  onOpenAuth: () => void;
  onPracticeRecorded: (user: PublicUser, feedback: PracticeRewardFeedback) => void;
  onScriptureAdded: (scripture: ScriptureItem) => void;
}

const CATEGORY_LABELS: Record<ScriptureItem["category"], string> = {
  kinh: "Kinh điển",
  chu: "Thần chú",
  sam_hoi: "Sám hối",
  ke: "Kệ tụng",
};

export function ScriptureReader({
  scriptures,
  user,
  todayLunar,
  onOpenAuth,
  onPracticeRecorded,
  onScriptureAdded,
}: ScriptureReaderProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [activeId, setActiveId] = useState<string>(scriptures[0]?.id ?? "");
  const [fontSize, setFontSize] = useState<number>(19);
  const [lineHeight, setLineHeight] = useState<number>(1.95);
  const [focusMode, setFocusMode] = useState<boolean>(false);
  const [wakeLockActive, setWakeLockActive] = useState<boolean>(false);
  const [wakeLockNote, setWakeLockNote] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [dedicationNote, setDedicationNote] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [readingStartedAt, setReadingStartedAt] = useState<number>(() => Date.now());
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [watermark, setWatermark] = useState<"buddha" | "assembly" | "lotus" | "none">("buddha");
  const [moTapCount, setMoTapCount] = useState<number>(0);
  const [moRippleKey, setMoRippleKey] = useState<number>(0);
  const [viewCounts, setViewCounts] = useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    for (const s of scriptures) {
      map[s.id] = s.view_count ?? 0;
    }
    return map;
  });
  const viewedIdsRef = useRef<Set<string>>(new Set());

  const WATERMARK_IMAGES: Record<"buddha" | "assembly" | "lotus", string> = {
    buddha: "/images/ommani/img-4.jpg",
    assembly: "/images/ommani/img-8.jpg",
    lotus: "/images/ommani/img-2.jpg",
  };

  // Add Scripture form fields
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState<ScriptureItem["category"]>("kinh");
  const [newSummary, setNewSummary] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newBaseMerit, setNewBaseMerit] = useState(20);
  const [addError, setAddError] = useState<string | null>(null);

  const wakeLockRef = useRef<WakeLockSentinel | null>(null);

  const filtered = scriptures.filter((s) => selectedCategory === "all" || s.category === selectedCategory);
  const activeScripture = scriptures.find((s) => s.id === activeId) ?? filtered[0] ?? scriptures[0];

  useEffect(() => {
    setReadingStartedAt(Date.now());
    const id = activeScripture?.id;
    if (!id || viewedIdsRef.current.has(id)) return;
    viewedIdsRef.current.add(id);

    void fetch("/api/scriptures/view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ scriptureId: id }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { viewCount?: number } | null) => {
        if (data && typeof data.viewCount === "number") {
          setViewCounts((prev) => ({ ...prev, [id]: data.viewCount! }));
        }
      })
      .catch(() => {});
  }, [activeScripture?.id]);

  // Manage Screen Wake Lock cleanly
  useEffect(() => {
    return () => {
      if (wakeLockRef.current) {
        void wakeLockRef.current.release();
        wakeLockRef.current = null;
      }
    };
  }, []);

  async function toggleWakeLock() {
    setWakeLockNote(null);
    if (wakeLockActive && wakeLockRef.current) {
      await wakeLockRef.current.release();
      wakeLockRef.current = null;
      setWakeLockActive(false);
      return;
    }

    if (typeof navigator !== "undefined" && "wakeLock" in navigator) {
      try {
        const sentinel = await navigator.wakeLock.request("screen");
        wakeLockRef.current = sentinel;
        sentinel.addEventListener("release", () => {
          setWakeLockActive(false);
        });
        setWakeLockActive(true);
      } catch {
        setWakeLockNote("Trình duyệt chưa cấp quyền giữ sáng màn hình lúc này.");
      }
    } else {
      setWakeLockNote("Thiết bị/trình duyệt này không hỗ trợ Wake Lock API.");
    }
  }

  async function handleCompleteReading() {
    if (!activeScripture) return;
    if (!user) {
      onOpenAuth();
      return;
    }

    setSubmitting(true);
    try {
      if (soundEnabled) {
        playTempleBellSound(false);
      }
      const durationSeconds = Math.max(20, Math.round((Date.now() - readingStartedAt) / 1000));
      const res = await fetch("/api/practice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          practiceType: "scripture",
          scriptureId: activeScripture.id,
          durationSeconds,
          dedicationNote,
        }),
      });
      const data = (await res.json()) as {
        user?: PublicUser;
        breakdown?: {
          totalPoints: number;
          basePoints: number;
          multiplier: number;
          streakBonus: number;
          multiplierReason: string | null;
          wasResetGently: boolean;
        };
        error?: string;
      };

      if (res.ok && data.user && data.breakdown) {
        onPracticeRecorded(data.user, {
          title: `Hoàn thành: ${activeScripture.title}`,
          ...data.breakdown,
        });
        setDedicationNote("");
        setReadingStartedAt(Date.now());
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCreateScripture(e: React.FormEvent) {
    e.preventDefault();
    setAddError(null);
    if (!user) {
      onOpenAuth();
      return;
    }

    const res = await fetch("/api/scriptures", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: newTitle,
        category: newCategory,
        summary: newSummary,
        content: newContent,
        baseMerit: newBaseMerit,
      }),
    });
    const data = (await res.json()) as { scripture?: ScriptureItem; error?: string };
    if (!res.ok || !data.scripture) {
      setAddError(data.error || "Không thể thêm bài mới.");
      return;
    }
    onScriptureAdded(data.scripture);
    setActiveId(data.scripture.id);
    setNewTitle("");
    setNewSummary("");
    setNewContent("");
    setShowAddForm(false);
  }

  return (
    <div className="space-y-5">
      {/* Library Selector (hidden in Focus Mode) */}
      {!focusMode && (
        <div className="rounded-2xl border border-[#e5d8c3] bg-[#fffdf8] p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="flex items-center gap-2 text-lg font-bold text-[#3e2723]">
                <BookOpen className="h-5 w-5 text-[#c68b17]" />
                <span>Thư viện Kinh & Thần Chú</span>
              </h1>
              <p className="text-xs text-[#6d4c41]">
                Chọn bài tụng phù hợp. Hoàn thành bài đọc sẽ cộng điểm công đức
                {todayLunar.isAuspiciousDay ? " (hôm nay đang được x2 ngày lành!)" : "."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(["all", "kinh", "chu", "sam_hoi"] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    selectedCategory === cat
                      ? "bg-[#3e2723] text-[#faf6ee]"
                      : "bg-[#f3ead9] text-[#5d4037] hover:bg-[#e5d8c3]"
                  }`}
                >
                  {cat === "all" ? "Tất cả" : CATEGORY_LABELS[cat]}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setShowAddForm(!showAddForm)}
                className="rounded-lg border border-[#c68b17]/50 bg-[#f6e7c1]/60 px-3 py-1.5 text-xs font-semibold text-[#5d4037] hover:bg-[#f6e7c1]"
              >
                + Thêm bài mới
              </button>
            </div>
          </div>

          {showAddForm && (
            <form
              onSubmit={handleCreateScripture}
              className="mt-4 space-y-3 rounded-xl border border-[#d9c7ad] bg-[#faf6ee] p-4"
            >
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-[#5d4037]">Tên bài kinh / thần chú</label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Ví dụ: Kinh Phổ Môn (trích), Niệm Danh Hiệu Quán Thế Âm..."
                    className="w-full rounded-lg border border-[#d9c7ad] bg-white px-3 py-2 text-sm text-[#3e2723]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#5d4037]">Phân loại</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as ScriptureItem["category"])}
                    className="w-full rounded-lg border border-[#d9c7ad] bg-white px-3 py-2 text-sm text-[#3e2723]"
                  >
                    <option value="kinh">Kinh điển</option>
                    <option value="chu">Thần chú</option>
                    <option value="sam_hoi">Sám hối</option>
                    <option value="ke">Kệ tụng</option>
                  </select>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-4">
                <div className="sm:col-span-3">
                  <label className="mb-1 block text-xs font-semibold text-[#5d4037]">Mô tả ngắn</label>
                  <input
                    type="text"
                    value={newSummary}
                    onChange={(e) => setNewSummary(e.target.value)}
                    placeholder="Ý nghĩa tóm tắt của bài tụng..."
                    className="w-full rounded-lg border border-[#d9c7ad] bg-white px-3 py-2 text-sm text-[#3e2723]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#5d4037]">Điểm cơ bản</label>
                  <input
                    type="number"
                    min={10}
                    max={50}
                    value={newBaseMerit}
                    onChange={(e) => setNewBaseMerit(Number(e.target.value))}
                    className="w-full rounded-lg border border-[#d9c7ad] bg-white px-3 py-2 text-sm text-[#3e2723]"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#5d4037]">Văn bản bài tụng</label>
                <textarea
                  required
                  rows={4}
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="Nhập nội dung kinh văn hoặc thần chú..."
                  className="w-full rounded-lg border border-[#d9c7ad] bg-white px-3 py-2 text-sm text-[#3e2723]"
                />
              </div>
              {addError && <p className="text-xs font-medium text-red-700">{addError}</p>}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="rounded-lg px-3 py-1.5 text-xs font-semibold text-[#6d4c41]"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#3e2723] px-4 py-1.5 text-xs font-semibold text-[#faf6ee]"
                >
                  Lưu vào thư viện
                </button>
              </div>
            </form>
          )}

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {filtered.map((item) => {
              const selected = activeScripture?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveId(item.id)}
                  className={`rounded-xl border p-3.5 text-left transition-all ${
                    selected
                      ? "border-[#c68b17] bg-[#f6e7c1]/55 shadow-xs"
                      : "border-[#e5d8c3] bg-[#faf6ee]/70 hover:border-[#c8b59a]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-[#3e2723]/10 px-2 py-0.5 text-[10px] font-bold uppercase text-[#5d4037]">
                      {CATEGORY_LABELS[item.category]}
                    </span>
                    <span className="text-xs font-bold text-[#9c5700]">+{item.base_merit} điểm</span>
                  </div>
                  <h3 className="mt-2 line-clamp-1 text-sm font-bold text-[#3e2723]">{item.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-[#6d4c41]">{item.summary}</p>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-[#8d6e63]">
                    <span className="inline-flex items-center gap-1">
                      <Eye className="h-3 w-3 text-[#c68b17]" />
                      {(viewCounts[item.id] ?? item.view_count ?? 0).toLocaleString("vi-VN")} lượt xem
                    </span>
                    <span>~{item.estimated_minutes} phút</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Scripture Reader Canvas */}
      {activeScripture && (
        <article
          className={`rounded-2xl border transition-all ${
            focusMode
              ? "border-[#c68b17]/60 bg-[#fdf8ed] p-6 shadow-xl sm:p-10"
              : "border-[#e5d8c3] bg-[#fffdf8] p-5 shadow-xs sm:p-8"
          }`}
        >
          {/* Reader Toolbar */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#e5d8c3] pb-4">
            <div>
              <h2 className="text-xl font-bold text-[#3e2723] sm:text-2xl">{activeScripture.title}</h2>
              <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[#8d6e63]">
                {activeScripture.sanskrit_or_pali && (
                  <span className="italic">{activeScripture.sanskrit_or_pali}</span>
                )}
                <span className="inline-flex items-center gap-1 rounded-full bg-[#f3ead9] px-2.5 py-0.5 font-semibold text-[#5d4037]">
                  <Eye className="h-3.5 w-3.5 text-[#c68b17]" />
                  {(viewCounts[activeScripture.id] ?? activeScripture.view_count ?? 0).toLocaleString("vi-VN")} lượt xem
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Font size controls */}
              <div className="flex items-center gap-1 rounded-lg border border-[#e5d8c3] bg-[#faf6ee] px-2 py-1">
                <button
                  type="button"
                  onClick={() => setFontSize((v) => Math.max(15, v - 1))}
                  className="rounded p-1 text-[#5d4037] hover:bg-[#e5d8c3]/60"
                  title="Giảm cỡ chữ"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="px-1 text-xs font-semibold text-[#3e2723]">{fontSize}px</span>
                <button
                  type="button"
                  onClick={() => setFontSize((v) => Math.min(28, v + 1))}
                  className="rounded p-1 text-[#5d4037] hover:bg-[#e5d8c3]/60"
                  title="Tăng cỡ chữ"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Line height toggle */}
              <button
                type="button"
                onClick={() => setLineHeight((v) => (v >= 2.25 ? 1.75 : Number((v + 0.25).toFixed(2))))}
                className="rounded-lg border border-[#e5d8c3] bg-[#faf6ee] px-2.5 py-1.5 text-xs font-semibold text-[#5d4037] hover:bg-[#f3ead9]"
              >
                Giãn dòng: {lineHeight}
              </button>

              {/* Wake lock */}
              <button
                type="button"
                onClick={toggleWakeLock}
                className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  wakeLockActive
                    ? "border-[#c68b17] bg-[#f6e7c1] text-[#3e2723]"
                    : "border-[#e5d8c3] bg-[#faf6ee] text-[#5d4037] hover:bg-[#f3ead9]"
                }`}
              >
                <Sun className="h-3.5 w-3.5" />
                <span>{wakeLockActive ? "Đang giữ sáng" : "Giữ sáng"}</span>
              </button>

              {/* Focus mode */}
              <button
                type="button"
                onClick={() => setFocusMode((v) => !v)}
                className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  focusMode
                    ? "border-[#3e2723] bg-[#3e2723] text-[#faf6ee]"
                    : "border-[#e5d8c3] bg-[#faf6ee] text-[#5d4037] hover:bg-[#f3ead9]"
                }`}
              >
                {focusMode ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                <span>{focusMode ? "Thoát Tập trung" : "Tập trung"}</span>
              </button>

              {/* Watermark selector */}
              <select
                value={watermark}
                onChange={(e) => setWatermark(e.target.value as "buddha" | "assembly" | "lotus" | "none")}
                className="rounded-lg border border-[#e5d8c3] bg-[#faf6ee] px-2.5 py-1.5 text-xs font-semibold text-[#5d4037]"
                title="Chọn hình nền mờ dưới trang kinh"
              >
                <option value="buddha">Nền mờ: Phật & Hoa sen</option>
                <option value="assembly">Nền mờ: Hội Thượng Chư Phật</option>
                <option value="lotus">Nền mờ: Sen Vàng</option>
                <option value="none">Không dùng ảnh nền</option>
              </select>

              <button
                type="button"
                onClick={() => setSoundEnabled((v) => !v)}
                className="rounded-lg border border-[#e5d8c3] bg-[#faf6ee] p-1.5 text-[#5d4037]"
                title={soundEnabled ? "Tắt âm thanh" : "Bật âm thanh"}
              >
                {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {wakeLockNote && (
            <p className="mb-4 rounded-lg bg-[#f3ead9] px-3 py-2 text-xs text-[#6d4c41]">{wakeLockNote}</p>
          )}

          {/* Scripture Text with Subtle Buddha / Lotus Watermark scoped strictly to text area */}
          <div className="relative min-h-[460px] overflow-hidden rounded-2xl px-2 py-6 sm:px-6">
            {watermark !== "none" && (
              <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center">
                <img
                  src={WATERMARK_IMAGES[watermark]}
                  alt=""
                  aria-hidden="true"
                  className="h-full w-full max-w-4xl rounded-3xl object-cover object-center opacity-[0.14] mix-blend-multiply select-none"
                />
              </div>
            )}

            <div
              className="font-serif-scripture relative z-10 mx-auto max-w-3xl whitespace-pre-line text-[#2f1d19]"
              style={{ fontSize: `${fontSize}px`, lineHeight }}
            >
              {activeScripture.content}
            </div>
          </div>

          {/* Floating Wooden Bead Mõ (Gõ mõ hạt gỗ) fixed at middle-right while scrolling */}
          <div className="fixed right-3 top-1/2 z-40 flex -translate-y-1/2 flex-col items-center gap-1.5 sm:right-6">
            <button
              type="button"
              onClick={() => {
                if (soundEnabled) playWoodenBeadMoSound();
                if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(12);
                setMoTapCount((c) => c + 1);
                setMoRippleKey((k) => k + 1);
              }}
              title="Gõ mõ hạt gỗ giữ nhịp khi tụng kinh"
              className="relative flex h-16 w-16 flex-col items-center justify-center rounded-2xl border-2 border-[#d4a017]/80 bg-gradient-to-b from-[#5d4037] to-[#3e2723] text-[#f6e7c1] shadow-xl transition-transform hover:scale-105 active:scale-95 sm:h-20 sm:w-20"
            >
              {moRippleKey > 0 && (
                <span
                  key={moRippleKey}
                  className="animate-ripple-glow pointer-events-none absolute inset-0 rounded-2xl border-2 border-[#d4a017]"
                />
              )}
              <span className="text-2xl sm:text-3xl">📿</span>
              <span className="mt-0.5 text-[10px] font-bold tracking-wide sm:text-xs">Mõ hạt gỗ</span>
            </button>
            <div className="rounded-full border border-[#d9c7ad] bg-[#fffdf8]/95 px-2.5 py-0.5 text-[10px] font-bold text-[#5d4037] shadow-xs">
              {moTapCount} tiếng
            </div>
          </div>

          {/* Completion & Dedication Footer */}
          <div className="mx-auto mt-8 max-w-3xl space-y-3 rounded-2xl border border-[#e5d8c3] bg-[#faf6ee] p-4 sm:p-5">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#5d4037]">
                Lời hồi hướng (tùy chọn)
              </label>
              <input
                type="text"
                value={dedicationNote}
                onChange={(e) => setDedicationNote(e.target.value)}
                placeholder="Nguyện đem công đức này hồi hướng cho gia đình bình an, chúng sanh an lạc..."
                className="w-full rounded-xl border border-[#d9c7ad] bg-white px-3.5 py-2 text-sm text-[#3e2723] focus:border-[#c68b17] focus:outline-none"
              />
            </div>

            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2 text-xs text-[#6d4c41]">
                <Sparkles className="h-4 w-4 text-[#c68b17]" />
                <span>
                  Hoàn thành bài tụng: <strong>+{activeScripture.base_merit} điểm</strong>
                  {todayLunar.isAuspiciousDay && (
                    <strong className="ml-1 text-[#9c5700]">(×2 = +{activeScripture.base_merit * 2} điểm!)</strong>
                  )}
                </span>
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={handleCompleteReading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#3e2723] px-5 py-2.5 text-sm font-semibold text-[#f6e7c1] shadow-sm transition-colors hover:bg-[#5d4037] disabled:opacity-60"
              >
                <CheckCircle2 className="h-4 w-4 text-[#d4a017]" />
                <span>{submitting ? "Đang ghi nhận..." : "Hoàn thành bài đọc & Tích phước"}</span>
              </button>
            </div>
          </div>
        </article>
      )}
    </div>
  );
}
