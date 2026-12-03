"use client";

import React, { useEffect, useState } from "react";
import { Flame, Medal, Trophy } from "lucide-react";
import type { LeaderboardEntry, PublicUser } from "@/types/app";

interface LeaderboardViewProps {
  currentUser: PublicUser | null;
}

export function LeaderboardView({ currentUser }: LeaderboardViewProps) {
  const [period, setPeriod] = useState<"week" | "month" | "all">("all");
  const [sort, setSort] = useState<"merit" | "streak">("merit");
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    void fetch(`/api/leaderboard?period=${period}&sort=${sort}`)
      .then((res) => res.json())
      .then((data: { entries?: LeaderboardEntry[] }) => {
        if (!cancelled && data.entries) {
          setEntries(data.entries);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [period, sort]);

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-[#e5d8c3] bg-[#fffdf8] p-5 shadow-xs sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="flex items-center gap-2 text-lg font-bold text-[#3e2723]">
              <Trophy className="h-5 w-5 text-[#c68b17]" />
              <span>Bảng Xếp Hạng Đạo Tràng</span>
            </h1>
            <p className="text-xs text-[#6d4c41]">
              Tùy hỷ công đức và cùng nhau sách tấn giữ tâm chánh niệm bền bỉ mỗi ngày.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-xl bg-[#f3ead9] p-1 text-xs font-semibold">
              {[
                { id: "week" as const, label: "Tuần này" },
                { id: "month" as const, label: "Tháng này" },
                { id: "all" as const, label: "Tích lũy tổng" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPeriod(tab.id)}
                  className={`rounded-lg px-3 py-1.5 transition-all ${
                    period === tab.id ? "bg-[#3e2723] text-[#faf6ee]" : "text-[#5d4037]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex rounded-xl border border-[#d9c7ad] bg-[#faf6ee] p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setSort("merit")}
                className={`rounded-lg px-2.5 py-1 ${
                  sort === "merit" ? "bg-[#c68b17] text-white" : "text-[#5d4037]"
                }`}
              >
                Theo điểm
              </button>
              <button
                type="button"
                onClick={() => setSort("streak")}
                className={`rounded-lg px-2.5 py-1 ${
                  sort === "streak" ? "bg-[#c68b17] text-white" : "text-[#5d4037]"
                }`}
              >
                Theo chuỗi ngày
              </button>
            </div>
          </div>
        </div>

        {/* Entries List */}
        <div className="mt-6 space-y-2.5">
          {loading ? (
            <div className="py-10 text-center text-sm text-[#8d6e63]">Đang tải bảng vàng...</div>
          ) : entries.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#8d6e63]">Chưa có dữ liệu xếp hạng.</div>
          ) : (
            entries.map((entry, idx) => {
              const rankPos = idx + 1;
              const isMe = currentUser?.id === entry.id;
              const isTop3 = rankPos <= 3;

              return (
                <div
                  key={entry.id}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 transition-all sm:flex-nowrap ${
                    isMe
                      ? "border-[#c68b17] bg-[#f6e7c1]/55 ring-1 ring-[#c68b17]"
                      : isTop3
                      ? "border-[#e5d8c3] bg-[#faf6ee]"
                      : "border-[#efe5d5] bg-white"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${
                        rankPos === 1
                          ? "bg-[#d4a017] text-[#2b1a17]"
                          : rankPos === 2
                          ? "bg-[#c0a080] text-white"
                          : rankPos === 3
                          ? "bg-[#8d5b2d] text-white"
                          : "bg-[#f3ead9] text-[#5d4037]"
                      }`}
                    >
                      {rankPos <= 3 ? <Medal className="h-4 w-4" /> : rankPos}
                    </div>

                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                      style={{ backgroundColor: entry.avatarColor }}
                    >
                      {entry.dharmaName.charAt(0).toUpperCase()}
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-[#3e2723]">{entry.dharmaName}</span>
                        {isMe && (
                          <span className="rounded-full bg-[#3e2723] px-2 py-0.5 text-[10px] font-bold text-[#f6e7c1]">
                            Bạn
                          </span>
                        )}
                        <span className="rounded-full border border-[#d9c7ad] bg-[#faf6ee] px-2 py-0.5 text-[11px] font-medium text-[#5d4037]">
                          {entry.rankIcon} {entry.rankName}
                        </span>
                      </div>
                      <p className="text-xs text-[#8d6e63]">
                        {entry.sessionCount} phiên trong kỳ · Kỷ lục {entry.longestStreak} ngày
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 pl-12 sm:pl-0">
                    <div className="flex items-center gap-1 rounded-lg bg-[#faf6ee] px-2.5 py-1 text-xs font-semibold text-[#6d4c41]">
                      <Flame className="h-3.5 w-3.5 text-[#c68b17]" />
                      <span>{entry.activeStreak} ngày</span>
                    </div>

                    <div className="min-w-[95px] text-right">
                      <div className="text-base font-bold text-[#9c5700]">
                        {entry.periodMerit.toLocaleString("vi-VN")} điểm
                      </div>
                      {period !== "all" && (
                        <div className="text-[11px] text-[#8d6e63]">
                          Tổng: {entry.totalMerit.toLocaleString("vi-VN")}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
