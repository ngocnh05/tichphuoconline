"use client";

import React, { useState } from "react";
import { Sparkles, X } from "lucide-react";
import { AuthModal } from "./AuthModal";
import { BuddhistHistoryView } from "./BuddhistHistoryView";
import { BuddhistNewsView } from "./BuddhistNewsView";
import { DashboardView } from "./DashboardView";
import { LeaderboardView } from "./LeaderboardView";
import { LunarCalendarView } from "./LunarCalendarView";
import { Navbar } from "./Navbar";
import { PracticeRoom } from "./PracticeRoom";
import { ScriptureReader } from "./ScriptureReader";
import type {
  AppTab,
  HistoryArticleItem,
  LunarDateInfo,
  PracticeLogItem,
  PracticeRewardFeedback,
  PublicUser,
  ScriptureItem,
  UpcomingAuspiciousDay,
} from "@/types/app";

interface TichPhuocAppProps {
  initialUser: PublicUser | null;
  initialLogs: PracticeLogItem[];
  initialScriptures: ScriptureItem[];
  initialHistoryArticles: HistoryArticleItem[];
  todayLunar: LunarDateInfo;
  initialCalendarYear: number;
  initialCalendarMonth: number;
  initialCalendarDays: LunarDateInfo[];
  upcomingAuspicious: UpcomingAuspiciousDay[];
}

export function TichPhuocApp({
  initialUser,
  initialLogs,
  initialScriptures,
  initialHistoryArticles,
  todayLunar,
  initialCalendarYear,
  initialCalendarMonth,
  initialCalendarDays,
  upcomingAuspicious,
}: TichPhuocAppProps) {
  const [activeTab, setActiveTab] = useState<AppTab>("dashboard");
  const [user, setUser] = useState<PublicUser | null>(initialUser);
  const [logs, setLogs] = useState<PracticeLogItem[]>(initialLogs);
  const [scriptures, setScriptures] = useState<ScriptureItem[]>(initialScriptures);
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [rewardToast, setRewardToast] = useState<PracticeRewardFeedback | null>(null);

  async function refreshUserAndLogs() {
    const res = await fetch("/api/auth/me");
    if (!res.ok) return;
    const data = (await res.json()) as { user: PublicUser | null; logs: PracticeLogItem[] };
    setUser(data.user);
    setLogs(data.logs ?? []);
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setLogs([]);
  }

  function handlePracticeRecorded(updatedUser: PublicUser, feedback: PracticeRewardFeedback) {
    setUser(updatedUser);
    setRewardToast(feedback);
    void refreshUserAndLogs();
  }

  return (
    <div className="min-h-screen pb-20 md:pb-10">
      <Navbar
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        user={user}
        todayLunar={todayLunar}
        onOpenAuth={() => setAuthModalOpen(true)}
        onLogout={handleLogout}
      />

      {/* Celebratory Gentle Merit Toast */}
      {rewardToast && (
        <div className="fixed bottom-20 right-4 z-50 w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-[#d4a017] bg-[#3e2723] p-4 text-[#faf6ee] shadow-xl md:bottom-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#d4a017] text-[#2b1a17]">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <div className="text-sm font-bold text-[#f6e7c1]">
                  +{rewardToast.totalPoints} điểm công đức
                </div>
                <p className="text-xs text-[#e5d8c3]">{rewardToast.title}</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5 text-[11px] text-[#f6e7c1]/90">
                  <span>Cơ bản: +{rewardToast.basePoints}</span>
                  {rewardToast.multiplier > 1 && <span>· ×{rewardToast.multiplier} Ngày lành</span>}
                  {rewardToast.streakBonus > 0 && <span>· Chuỗi ngày: +{rewardToast.streakBonus}</span>}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setRewardToast(null)}
              className="rounded-lg p-1 text-[#e5d8c3] hover:bg-[#5d4037]"
              aria-label="Đóng thông báo"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <main className="md:pl-68">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
          {activeTab === "dashboard" && (
            <DashboardView
              user={user}
              logs={logs}
              todayLunar={todayLunar}
              upcomingAuspicious={upcomingAuspicious}
              onNavigate={setActiveTab}
              onOpenAuth={() => setAuthModalOpen(true)}
              onProfileUpdated={(u) => setUser(u)}
            />
          )}

          {activeTab === "scriptures" && (
            <ScriptureReader
              scriptures={scriptures}
              user={user}
              todayLunar={todayLunar}
              onOpenAuth={() => setAuthModalOpen(true)}
              onPracticeRecorded={handlePracticeRecorded}
              onScriptureAdded={(s) => setScriptures((prev) => [...prev, s])}
            />
          )}

          {activeTab === "practice" && (
            <PracticeRoom
              user={user}
              todayLunar={todayLunar}
              onOpenAuth={() => setAuthModalOpen(true)}
              onPracticeRecorded={handlePracticeRecorded}
            />
          )}

          {activeTab === "calendar" && (
            <LunarCalendarView
              initialYear={initialCalendarYear}
              initialMonth={initialCalendarMonth}
              initialDays={initialCalendarDays}
              todayLunar={todayLunar}
              upcomingAuspicious={upcomingAuspicious}
            />
          )}

          {activeTab === "news" && <BuddhistNewsView />}

          {activeTab === "history" && <BuddhistHistoryView initialArticles={initialHistoryArticles} />}

          {activeTab === "leaderboard" && <LeaderboardView currentUser={user} />}
        </div>
      </main>

      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={(u) => {
          setUser(u);
          void refreshUserAndLogs();
        }}
      />
    </div>
  );
}
