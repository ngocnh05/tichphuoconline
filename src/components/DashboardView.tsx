"use client";

import React, { useState } from "react";
import {
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Edit3,
  Flame,
  Heart,
  Sparkles,
  Timer,
  Trophy,
} from "lucide-react";
import { RANK_TIERS } from "@/lib/merit";
import type { AppTab, LunarDateInfo, PracticeLogItem, PublicUser, UpcomingAuspiciousDay } from "@/types/app";

interface DashboardViewProps {
  user: PublicUser | null;
  logs: PracticeLogItem[];
  todayLunar: LunarDateInfo;
  upcomingAuspicious: UpcomingAuspiciousDay[];
  onNavigate: (tab: AppTab) => void;
  onOpenAuth: () => void;
  onProfileUpdated: (user: PublicUser) => void;
}

export function DashboardView({
  user,
  logs,
  todayLunar,
  upcomingAuspicious,
  onNavigate,
  onOpenAuth,
  onProfileUpdated,
}: DashboardViewProps) {
  const [editingProfile, setEditingProfile] = useState(false);
  const [dharmaName, setDharmaName] = useState(user?.dharmaName ?? "");
  const [bio, setBio] = useState(user?.bio ?? "");
  const [saving, setSaving] = useState(false);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dharmaName, bio }),
      });
      const data = (await res.json()) as { user?: PublicUser };
      if (res.ok && data.user) {
        onProfileUpdated(data.user);
        setEditingProfile(false);
      }
    } finally {
      setSaving(false);
    }
  }

  const nextAuspicious = upcomingAuspicious[0];

  return (
    <div className="space-y-6">
      {/* Buddha & Lotus Hero Banner (2-column: text left, full-frame image right at half height) */}
      <section className="overflow-hidden rounded-3xl border border-[#d4a017]/50 bg-gradient-to-r from-[#241512] via-[#2b1a17] to-[#3e2723] text-[#faf6ee] shadow-md">
        <div className="grid items-center gap-5 p-5 sm:p-7 md:grid-cols-2">
          <div className="space-y-3">
            <div className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#d4a017]/50 bg-[#2b1a17]/80 px-3 py-1 text-[11px] font-semibold text-[#f6e7c1]">
              <span>🪷</span>
              <span>Không gian Chánh Niệm & Tích Phước Online</span>
            </div>

            <h2 className="text-xl font-bold leading-snug text-[#f6e7c1] sm:text-2xl">
              Tâm an vạn sự an · Mỗi niệm lành một đóa sen nở
            </h2>
            <p className="text-xs leading-relaxed text-[#e5d8c3]/95 sm:text-sm">
              Dành vài phút mỗi ngày tụng một biến kinh, lần tràng hạt hay tĩnh tọa giữa đời thường để nuôi dưỡng bình an.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onNavigate("scriptures")}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#d4a017] px-4 py-2 text-xs font-bold text-[#2b1a17] shadow-sm transition-colors hover:bg-[#e1b12c]"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Đọc Kinh & Chú</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate("practice")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#d4a017]/60 bg-[#3e2723]/85 px-4 py-2 text-xs font-semibold text-[#f6e7c1] transition-colors hover:bg-[#5d4037]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#f4b942]" />
                <span>Vào Phòng Tu Tập</span>
              </button>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#d4a017]/40 bg-[#1e120f] shadow-lg">
            <img
              src="/images/dashboard-buddha-lotus.jpg"
              alt="Đức Phật và Hoa Sen thanh tịnh"
              className="block h-auto w-full object-contain"
            />
          </div>
        </div>
      </section>

      {/* Today Lunar & Auspicious Day Banner */}
      <section
        className={`rounded-2xl border p-5 shadow-xs transition-all ${
          todayLunar.isAuspiciousDay
            ? "border-[#d4a017] bg-gradient-to-r from-[#f6e7c1]/90 via-[#fff9ea] to-[#f6e7c1]/75"
            : "border-[#e5d8c3] bg-[#fffdf8]"
        }`}
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3e2723] px-3 py-1 text-xs font-semibold text-[#f6e7c1]">
                <CalendarDays className="h-3.5 w-3.5" />
                Hôm nay: {String(todayLunar.solarDay).padStart(2, "0")}/
                {String(todayLunar.solarMonth).padStart(2, "0")}/{todayLunar.solarYear} (DL)
              </span>
              <span className="inline-flex items-center rounded-full border border-[#d4a017]/50 bg-[#f6e7c1]/70 px-3 py-1 text-xs font-semibold text-[#5d4037]">
                Âm lịch: {todayLunar.lunarLabel} · Năm {todayLunar.yearCanChi}
              </span>
              {todayLunar.isAuspiciousDay && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#c68b17] px-3 py-1 text-xs font-bold text-white shadow-xs">
                  <Sparkles className="h-3.5 w-3.5" />
                  Nhân đôi công đức (x2)
                </span>
              )}
            </div>

            {todayLunar.isAuspiciousDay ? (
              <p className="pt-1 text-sm font-medium text-[#3e2723]">
                {todayLunar.multiplierReason}. {todayLunar.holidayDescription || "Ngày lành thích hợp tụng kinh, giữ giới và hồi hướng bình an."}
              </p>
            ) : (
              <p className="pt-1 text-sm text-[#6d4c41]">
                {nextAuspicious
                  ? `Ngày cát tường sắp tới: ${nextAuspicious.title} (${nextAuspicious.lunarLabel} — ${nextAuspicious.solarLabel}, còn ${nextAuspicious.daysUntil} ngày) sẽ được nhân đôi công đức x2.`
                  : "Mỗi hơi thở chánh niệm hôm nay đều gieo thêm hạt giống bình an."}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigate("calendar")}
            className="shrink-0 rounded-xl border border-[#d9c7ad] bg-[#fffdf8] px-4 py-2 text-xs font-semibold text-[#5d4037] transition-colors hover:bg-[#f3ead9]"
          >
            Xem Lịch Âm & Lễ
          </button>
        </div>
      </section>

      {/* Personal Merit Profile OR Guest Onboarding */}
      {user ? (
        <section className="grid gap-5 lg:grid-cols-3">
          {/* Main Rank & Merit Card */}
          <div className="rounded-2xl border border-[#e5d8c3] bg-[#fffdf8] p-6 shadow-xs lg:col-span-2">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div
                  className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#d4a017]/60 text-2xl font-bold text-white shadow-sm"
                  style={{ backgroundColor: user.avatarColor }}
                >
                  {user.dharmaName.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-xl font-bold text-[#3e2723] sm:text-2xl">{user.dharmaName}</h1>
                    <button
                      type="button"
                      onClick={() => {
                        setDharmaName(user.dharmaName);
                        setBio(user.bio);
                        setEditingProfile(!editingProfile);
                      }}
                      className="rounded-lg p-1.5 text-[#8d6e63] hover:bg-[#f3ead9] hover:text-[#3e2723]"
                      title="Chỉnh sửa hồ sơ"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="text-sm text-[#6d4c41]">
                    {user.bio || "Thực hành chánh niệm và tích lũy công đức mỗi ngày."}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#d4a017]/40 bg-[#f6e7c1]/45 px-4 py-2.5 text-right">
                <div className="text-xs font-medium uppercase tracking-wide text-[#6d4c41]">Tổng công đức</div>
                <div className="text-2xl font-bold text-[#9c5700]">{user.totalMerit.toLocaleString("vi-VN")} điểm</div>
              </div>
            </div>

            {editingProfile && (
              <form
                onSubmit={handleSaveProfile}
                className="mt-4 space-y-3 rounded-xl border border-[#e5d8c3] bg-[#faf6ee] p-4"
              >
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#5d4037]">Pháp danh / Tên hiển thị</label>
                    <input
                      type="text"
                      required
                      value={dharmaName}
                      onChange={(e) => setDharmaName(e.target.value)}
                      className="w-full rounded-lg border border-[#d9c7ad] bg-white px-3 py-2 text-sm text-[#3e2723]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#5d4037]">Tâm nguyện</label>
                    <input
                      type="text"
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      className="w-full rounded-lg border border-[#d9c7ad] bg-white px-3 py-2 text-sm text-[#3e2723]"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingProfile(false)}
                    className="rounded-lg px-3 py-1.5 text-xs font-semibold text-[#6d4c41] hover:bg-[#e5d8c3]/50"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-lg bg-[#3e2723] px-4 py-1.5 text-xs font-semibold text-[#faf6ee]"
                  >
                    {saving ? "Đang lưu..." : "Lưu thay đổi"}
                  </button>
                </div>
              </form>
            )}

            {/* Rank Progress Bar */}
            <div className="mt-6 rounded-xl border border-[#e5d8c3] bg-[#faf6ee] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{user.rank.current.badgeIcon}</span>
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wide text-[#8d6e63]">Bậc hiện tại: </span>
                    <span className="text-sm font-bold text-[#3e2723]">{user.rank.current.name}</span>
                    <p className="text-xs text-[#6d4c41]">{user.rank.current.description}</p>
                  </div>
                </div>
                {user.rank.next ? (
                  <div className="text-right text-xs text-[#5d4037]">
                    Còn <strong className="text-[#9c5700]">{user.rank.pointsNeededForNext}</strong> điểm lên{" "}
                    <strong>
                      {user.rank.next.badgeIcon} {user.rank.next.name}
                    </strong>
                  </div>
                ) : (
                  <span className="rounded-full bg-[#d4a017]/20 px-3 py-1 text-xs font-bold text-[#9c5700]">
                    Đã đạt bậc Viên Mãn
                  </span>
                )}
              </div>

              <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-[#e5d8c3]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#8d5b2d] via-[#c68b17] to-[#e0af2d] transition-all duration-500"
                  style={{ width: `${user.rank.progressPercent}%` }}
                />
              </div>

              {/* Rank Ladder */}
              <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6">
                {RANK_TIERS.map((tier) => {
                  const unlocked = user.totalMerit >= tier.minPoints;
                  const isCurrent = user.rank.current.level === tier.level;
                  return (
                    <div
                      key={tier.level}
                      className={`rounded-lg border px-2 py-2 text-center transition-all ${
                        isCurrent
                          ? "border-[#c68b17] bg-[#f6e7c1]/70 shadow-xs"
                          : unlocked
                          ? "border-[#d9c7ad] bg-white/80"
                          : "border-dashed border-[#e5d8c3] bg-transparent opacity-60"
                      }`}
                    >
                      <div className="text-base">{tier.badgeIcon}</div>
                      <div className="mt-0.5 text-[11px] font-bold text-[#3e2723]">{tier.name}</div>
                      <div className="text-[10px] text-[#8d6e63]">{tier.minPoints}+</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Streak & Gentle Motivation Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#e5d8c3] bg-[#fffdf8] p-6 shadow-xs">
            <div>
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-base font-bold text-[#3e2723]">
                  <Flame className="h-5 w-5 text-[#c68b17]" />
                  <span>Chuỗi ngày tu tập</span>
                </h2>
                {user.practicedToday && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Đã thực hành hôm nay
                  </span>
                )}
              </div>

              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-4xl font-bold text-[#3e2723]">{user.currentStreak}</span>
                <span className="text-sm font-medium text-[#6d4c41]">ngày liên tiếp</span>
              </div>
              <p className="mt-1 text-xs text-[#8d6e63]">Kỷ lục cá nhân: {user.longestStreak} ngày</p>

              <div className="mt-4 rounded-xl border border-[#e5d8c3] bg-[#faf6ee] p-3.5 text-xs leading-relaxed text-[#5d4037]">
                {user.needsGentleRestart ? (
                  <p>
                    🌿 Bạn vừa nghỉ ngơi vài ngày. Không sao cả — toàn bộ{" "}
                    <strong>{user.totalMerit} điểm công đức</strong> vẫn được giữ nguyên vẹn. Hãy bắt đầu lại hôm nay
                    với một bài kinh ngắn hoặc vài phút thở nhẹ!
                  </p>
                ) : user.practicedToday ? (
                  <p>
                    ✨ Hôm nay bạn đã gieo hạt lành và nhận thưởng chuỗi ngày. Duy trì đều đặn để cộng thêm tới{" "}
                    <strong>+35 điểm/ngày</strong>!
                  </p>
                ) : (
                  <p>
                    🕯️ Hoàn thành một phiên đọc kinh, lần tràng hạt hoặc ngồi thiền hôm nay để nối tiếp chuỗi{" "}
                    <strong>{user.currentStreak > 0 ? `${user.currentStreak} ngày` : "khởi đầu mới"}</strong> nhé.
                  </p>
                )}
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2 text-[11px] text-[#8d6e63]">
              <Heart className="h-3.5 w-3.5 shrink-0 text-[#c68b17]" />
              <span>Nguyên tắc tichphuoconline: Khuyến khích nhẹ nhàng, tuyệt đối không trừ điểm phạt.</span>
            </div>
          </div>
        </section>
      ) : (
        <section className="rounded-2xl border border-[#d4a017]/50 bg-gradient-to-br from-[#3e2723] via-[#4e342e] to-[#5d4037] p-6 text-[#faf6ee] shadow-md sm:p-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl space-y-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d4a017]/50 bg-[#d4a017]/20 px-3 py-1 text-xs font-semibold text-[#f6e7c1]">
                🪷 Không gian Chánh Niệm Trực Tuyến
              </span>
              <h1 className="text-2xl font-bold tracking-tight text-[#fffdf8] sm:text-3xl">
                Tĩnh tâm mỗi ngày, gieo phước lành bền bỉ
              </h1>
              <p className="text-sm leading-relaxed text-[#e5d8c3]">
                Đọc Bát Nhã Tâm Kinh, trì Chú Đại Bi, lần tràng hạt 108 hạt, lắng nghe tiếng mõ & chuông gia trì, và
                theo dõi lịch âm Rằm – Mùng Một nhân đôi công đức.
              </p>
            </div>
            <div className="flex flex-col gap-2.5 sm:flex-row md:flex-col">
              <button
                type="button"
                onClick={onOpenAuth}
                className="rounded-xl bg-[#d4a017] px-5 py-3 text-sm font-bold text-[#2b1a17] shadow-sm transition-colors hover:bg-[#e5b52b]"
              >
                Đăng nhập / Tạo Hồ Sơ
              </button>
              <button
                type="button"
                onClick={() => onNavigate("practice")}
                className="rounded-xl border border-[#e5d8c3]/40 bg-white/10 px-5 py-2.5 text-xs font-semibold text-[#faf6ee] transition-colors hover:bg-white/20"
              >
                Vào Phòng Tu Tập ngay →
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Quick Action Modules with OmMani Visuals */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigate("scriptures")}
          className="group overflow-hidden rounded-2xl border border-[#e5d8c3] bg-[#fffdf8] text-left shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#c68b17]"
        >
          <div className="relative h-28 w-full overflow-hidden bg-[#3e2723]">
            <img
              src="/images/ommani/img-8.jpg"
              alt="Đọc Kinh & Thần Chú"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <span className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-lg bg-[#3e2723]/80 text-[#f6e7c1]">
              <BookOpen className="h-4 w-4" />
            </span>
          </div>
          <div className="p-4">
            <h3 className="text-sm font-bold text-[#3e2723]">Đọc Kinh & Thần Chú</h3>
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#6d4c41]">
              Bát Nhã Tâm Kinh, Chú Đại Bi, nền hoa sen & gõ mõ tiện lợi.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("practice")}
          className="group overflow-hidden rounded-2xl border border-[#e5d8c3] bg-[#fffdf8] text-left shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#c68b17]"
        >
          <div className="relative h-28 w-full overflow-hidden bg-[#3e2723]">
            <img
              src="/images/ommani/img-4.jpg"
              alt="Phòng Tu Tập"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <span className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-lg bg-[#3e2723]/80 text-[#f6e7c1]">
              <Timer className="h-4 w-4" />
            </span>
          </div>
          <div className="p-4">
            <h3 className="text-sm font-bold text-[#3e2723]">Phòng Tu Tập (50 người)</h3>
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#6d4c41]">
              Tràng hạt 108 hạt, mõ chuông & đạo tràng đồng tu trực tuyến.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("news")}
          className="group overflow-hidden rounded-2xl border border-[#e5d8c3] bg-[#fffdf8] text-left shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#c68b17]"
        >
          <div className="relative h-28 w-full overflow-hidden bg-[#3e2723]">
            <img
              src="/images/ommani/buddhist-teachings.jpg"
              alt="Tin Tức Phật Giáo"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <span className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-lg bg-[#3e2723]/80 text-[#f6e7c1]">
              <Sparkles className="h-4 w-4" />
            </span>
          </div>
          <div className="p-4">
            <h3 className="text-sm font-bold text-[#3e2723]">Tin Tức Phật Giáo</h3>
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#6d4c41]">
              Đọc pháp thoại, tin Phật sự và hướng dẫn thực hành chánh niệm.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("leaderboard")}
          className="group overflow-hidden rounded-2xl border border-[#e5d8c3] bg-[#fffdf8] text-left shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#c68b17]"
        >
          <div className="relative h-28 w-full overflow-hidden bg-[#3e2723]">
            <img
              src="/images/ommani/img-7.jpg"
              alt="Bảng Xếp Hạng Đạo Tràng"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <span className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-lg bg-[#3e2723]/80 text-[#f6e7c1]">
              <Trophy className="h-4 w-4" />
            </span>
          </div>
          <div className="p-4">
            <h3 className="text-sm font-bold text-[#3e2723]">Bảng Xếp Hạng</h3>
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#6d4c41]">
              Tùy hỷ công đức theo tuần, tháng và tổng tích lũy đạo tràng.
            </p>
          </div>
        </button>
      </section>

      {/* Recent Activity History */}
      <section className="rounded-2xl border border-[#e5d8c3] bg-[#fffdf8] p-6 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-bold text-[#3e2723]">
            <Award className="h-5 w-5 text-[#c68b17]" />
            <span>Nhật ký tu tập gần đây</span>
          </h2>
          {user && <span className="text-xs text-[#8d6e63]">{logs.length} hoạt động gần nhất</span>}
        </div>

        {!user ? (
          <div className="rounded-xl border border-dashed border-[#d9c7ad] bg-[#faf6ee] p-6 text-center text-sm text-[#6d4c41]">
            Đăng nhập để lưu lại lịch sử tụng kinh, lần tràng hạt và thiền định của riêng bạn.
          </div>
        ) : logs.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#d9c7ad] bg-[#faf6ee] p-6 text-center text-sm text-[#6d4c41]">
            Chưa có phiên tu tập nào được ghi nhận. Hãy mở một bài kinh hoặc vào Phòng Tu Tập để bắt đầu!
          </div>
        ) : (
          <div className="divide-y divide-[#efe5d5]">
            {logs.slice(0, 10).map((log) => (
              <div key={log.id} className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-[#3e2723]">{log.title}</span>
                    {log.multiplier > 1 && (
                      <span className="rounded-full bg-[#f6e7c1] px-2 py-0.5 text-[11px] font-bold text-[#9c5700]">
                        x{log.multiplier} Ngày lành
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[#8d6e63]">
                    <span>{log.practiced_date}</span>
                    <span>·</span>
                    <span>{log.lunar_date_label}</span>
                    {log.dedication_note && (
                      <>
                        <span>·</span>
                        <span className="italic text-[#5d4037]">“{log.dedication_note}”</span>
                      </>
                    )}
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <span className="inline-block rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800">
                    +{log.points_earned} điểm
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
