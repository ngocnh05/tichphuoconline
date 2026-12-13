"use client";

import React from "react";
import {
  BookOpen,
  CalendarDays,
  Flame,
  Home,
  Landmark,
  LogIn,
  LogOut,
  Newspaper,
  Sparkles,
  Trophy,
  User,
} from "lucide-react";
import type { AppTab, LunarDateInfo, PublicUser } from "@/types/app";

interface NavbarProps {
  activeTab: AppTab;
  onChangeTab: (tab: AppTab) => void;
  user: PublicUser | null;
  todayLunar: LunarDateInfo;
  onOpenAuth: () => void;
  onLogout: () => void;
}

const NAV_ITEMS: {
  id: AppTab;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "dashboard", label: "Hồ sơ & Tổng quan", shortLabel: "Hồ sơ", icon: Home },
  { id: "news", label: "Tin Tức Phật Giáo", shortLabel: "Tin tức", icon: Newspaper },
  { id: "history", label: "Lịch Sử Phật Giáo", shortLabel: "Lịch sử", icon: Landmark },
  { id: "scriptures", label: "Đọc Kinh & Chú", shortLabel: "Kinh", icon: BookOpen },
  { id: "practice", label: "Phòng Tu Tập", shortLabel: "Tu tập", icon: Sparkles },
  { id: "calendar", label: "Lịch Âm & Lễ", shortLabel: "Lịch Âm", icon: CalendarDays },
  { id: "leaderboard", label: "Bảng Xếp Hạng", shortLabel: "Xếp hạng", icon: Trophy },
];

export function Navbar({ activeTab, onChangeTab, user, todayLunar, onOpenAuth, onLogout }: NavbarProps) {
  return (
    <>
      {/* Desktop Left Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-68 flex-col justify-between border-r border-[#5d4037] bg-[#3e2723] text-[#faf6ee] shadow-lg md:flex">
        <div className="flex flex-col overflow-y-auto">
          {/* Brand Header with subtle OmMani temple visual */}
          <div className="relative overflow-hidden border-b border-[#5d4037] p-4">
            <img
              src="/images/ommani/img-3.jpg"
              alt="Chánh điện tichphuoconline"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
            />
            <div className="relative z-10">
              <button
                type="button"
                onClick={() => onChangeTab("dashboard")}
                className="flex items-center gap-3 text-left transition-opacity hover:opacity-90"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#d4a017]/60 bg-[#5d4037]/90 text-xl shadow-inner">
                  🪷
                </span>
                <div>
                  <div className="text-lg font-bold tracking-wide text-[#f6e7c1]">tichphuoconline</div>
                  <div className="text-[11px] text-[#e5d8c3]/90">Chánh niệm & Công đức</div>
                </div>
              </button>

              <div className="mt-3 flex flex-wrap items-center gap-1.5 rounded-xl border border-[#d4a017]/30 bg-[#2b1a17]/75 px-3 py-2 text-xs">
                <span className="text-[#e5d8c3]">Âm lịch:</span>
                <strong className="text-[#f6e7c1]">{todayLunar.lunarLabel}</strong>
                {todayLunar.isAuspiciousDay && (
                  <span className="ml-auto rounded-full bg-[#d4a017] px-2 py-0.5 text-[10px] font-bold text-[#2b1a17]">
                    x2 Phước
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Vertical Menu */}
          <nav className="space-y-1 p-3" aria-label="Menu chính bên trái">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeTab(item.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                    isActive
                      ? "bg-[#d4a017] font-semibold text-[#2b1a17] shadow-sm"
                      : "text-[#f3ead9]/90 hover:bg-[#5d4037]/80 hover:text-[#faf6ee]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Card at Sidebar Bottom */}
        <div className="border-t border-[#5d4037] bg-[#331f1b] p-3.5">
          {user ? (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2.5">
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#d4a017]/50 text-sm font-bold text-white"
                  style={{ backgroundColor: user.avatarColor }}
                >
                  {user.dharmaName.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-bold text-[#f6e7c1]">{user.dharmaName}</div>
                  <div className="flex items-center gap-2 text-[11px] text-[#e5d8c3]/85">
                    <span>{user.rank.current.badgeIcon} {user.rank.current.name}</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-0.5 text-[#f4b942]">
                      <Flame className="h-3 w-3" /> {user.currentStreak}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onLogout}
                  title="Đăng xuất"
                  className="rounded-lg p-1.5 text-[#e5d8c3] hover:bg-[#5d4037] hover:text-white"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#d4a017] px-3.5 py-2.5 text-xs font-bold text-[#2b1a17] transition-colors hover:bg-[#e1b12c]"
            >
              <LogIn className="h-4 w-4" />
              <span>Đăng nhập / Đăng ký</span>
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Compact Header */}
      <header className="sticky top-0 z-40 border-b border-[#d9c7ad] bg-[#3e2723] text-[#faf6ee] shadow-sm md:hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-2.5">
          <button
            type="button"
            onClick={() => onChangeTab("dashboard")}
            className="flex items-center gap-2 text-left"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#d4a017]/50 bg-[#5d4037] text-base">
              🪷
            </span>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-bold text-[#f6e7c1]">tichphuoconline</span>
                {todayLunar.isAuspiciousDay && (
                  <span className="rounded-full bg-[#d4a017] px-1.5 py-0.5 text-[10px] font-bold text-[#2b1a17]">
                    x2
                  </span>
                )}
              </div>
              <p className="text-[10px] text-[#e5d8c3]/85">Âm lịch: {todayLunar.lunarLabel}</p>
            </div>
          </button>

          {user ? (
            <div className="flex items-center gap-1.5">
              <span className="rounded-full bg-[#5d4037] px-2.5 py-1 text-xs font-semibold text-[#f6e7c1]">
                {user.dharmaName}
              </span>
              <button type="button" onClick={onLogout} className="rounded-lg p-1.5 text-[#e5d8c3]">
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="flex items-center gap-1 rounded-lg bg-[#d4a017] px-3 py-1.5 text-xs font-bold text-[#2b1a17]"
            >
              <User className="h-3.5 w-3.5" />
              <span>Đăng nhập</span>
            </button>
          )}
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav
        className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-[#d9c7ad] bg-[#3e2723] px-1 py-1.5 text-[#faf6ee] md:hidden"
        aria-label="Điều hướng di động"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeTab(item.id)}
              className={`flex flex-1 flex-col items-center gap-0.5 rounded-lg py-1.5 text-[10px] font-medium transition-colors ${
                isActive ? "text-[#f4b942]" : "text-[#e5d8c3]/80"
              }`}
            >
              <Icon className={`h-4 w-4 ${isActive ? "text-[#f4b942]" : ""}`} />
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
