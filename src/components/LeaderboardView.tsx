"use client";

import React, { useEffect, useState } from "react";
import { Flame, Medal, Trophy } from "lucide-react";
import type { LeaderboardEntry, PublicUser } from "@/types/app";

interface LeaderboardViewProps {
  currentUser: PublicUser | null;
}

function LotusPedestalAvatar({
  entry,
  rankPos,
}: {
  entry: LeaderboardEntry;
  rankPos: 1 | 2 | 3;
}) {
  const isFirst = rankPos === 1;
  const avatarSize = isFirst ? "h-16 w-16 text-xl" : "h-12 w-12 text-base";
  // Golden yellow lotus palette for all 3 top positions; Rank 1 glows brightest
  const petalMain = isFirst ? "#ffd646" : rankPos === 2 ? "#f5c43d" : "#e6b032";
  const petalOuter = isFirst ? "#f59e0b" : rankPos === 2 ? "#d49b1a" : "#b88214";
  const petalLight = isFirst ? "#fff8cc" : rankPos === 2 ? "#ffefb0" : "#fae39c";

  return (
    <div className="relative flex flex-col items-center">
      {/* Radiant Golden Glow — brightest for Rank 1 */}
      {isFirst ? (
        <>
          <div className="pointer-events-none absolute -top-4 h-28 w-28 animate-pulse rounded-full bg-[#ffd646]/45 blur-xl" />
          <div className="pointer-events-none absolute bottom-1 h-16 w-36 rounded-full bg-[#f59e0b]/40 blur-lg" />
        </>
      ) : (
        <div className="pointer-events-none absolute bottom-1 h-10 w-24 rounded-full bg-[#f5c43d]/20 blur-md" />
      )}

      {/* Avatar cradled right inside the upward-facing golden lotus */}
      <div
        className={`relative z-10 flex items-center justify-center rounded-full border-2 font-bold text-white shadow-md ${avatarSize} ${
          isFirst
            ? "border-[#fff8cc] ring-4 ring-[#ffd646]/70 shadow-[0_0_24px_rgba(245,158,11,0.7)]"
            : "border-[#fff5d6] ring-2 ring-[#d4a017]/50"
        }`}
        style={{ backgroundColor: entry.avatarColor }}
      >
        {entry.dharmaName.charAt(0).toUpperCase()}
      </div>

      {/* SVG Golden Lotus with upward-pointing petals cradling & lifting the avatar */}
      <svg
        viewBox="0 0 180 86"
        className={`relative z-20 -mt-5 ${
          isFirst
            ? "w-44 drop-shadow-[0_0_16px_rgba(251,191,36,0.85)]"
            : "w-32 drop-shadow-[0_2px_6px_rgba(212,160,23,0.4)]"
        }`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`lotusGold-${rankPos}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={petalLight} />
            <stop offset="55%" stopColor={petalMain} />
            <stop offset="100%" stopColor={petalOuter} />
          </linearGradient>
        </defs>

        {/* Upward-reaching outer golden petals cradling the sides */}
        <path
          d="M90 66 C56 62, 26 42, 16 14 C36 22, 56 36, 74 54 Z"
          fill={`url(#lotusGold-${rankPos})`}
          stroke={petalOuter}
          strokeWidth="1"
        />
        <path
          d="M90 66 C124 62, 154 42, 164 14 C144 22, 124 36, 106 54 Z"
          fill={`url(#lotusGold-${rankPos})`}
          stroke={petalOuter}
          strokeWidth="1"
        />

        {/* Upward inner-side golden petals */}
        <path
          d="M90 68 C64 60, 42 38, 38 10 C56 20, 72 38, 84 58 Z"
          fill={petalMain}
          stroke={petalOuter}
          strokeWidth="1"
        />
        <path
          d="M90 68 C116 60, 138 38, 142 10 C124 20, 108 38, 96 58 Z"
          fill={petalMain}
          stroke={petalOuter}
          strokeWidth="1"
        />

        {/* Center upward-pointing golden front petal */}
        <path
          d="M90 20 C72 34, 68 54, 90 70 C112 54, 108 34, 90 20 Z"
          fill={`url(#lotusGold-${rankPos})`}
          stroke={petalOuter}
          strokeWidth="1.2"
        />

        {/* Golden lotus base */}
        <ellipse cx="90" cy="73" rx="46" ry="7" fill={petalOuter} opacity="0.92" />
        <ellipse cx="90" cy="71" rx="32" ry="4" fill={petalLight} opacity="0.75" />
      </svg>
    </div>
  );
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

        {/* Top 3 Lotus Podium + Remaining Ranks */}
        <div className="mt-6 space-y-5">
          {loading ? (
            <div className="py-10 text-center text-sm text-[#8d6e63]">Đang tải bảng vàng...</div>
          ) : entries.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#8d6e63]">Chưa có dữ liệu xếp hạng.</div>
          ) : (
            <>
              {/* Top 3 Podium Blocks: #2 Left | #1 Largest Center | #3 Right */}
              <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-3">
                {[
                  { entry: entries[1], rankPos: 2 as const },
                  { entry: entries[0], rankPos: 1 as const },
                  { entry: entries[2], rankPos: 3 as const },
                ]
                  .filter((slot): slot is { entry: LeaderboardEntry; rankPos: 1 | 2 | 3 } => Boolean(slot.entry))
                  .map(({ entry, rankPos }) => {
                    const isFirst = rankPos === 1;
                    const isMe = currentUser?.id === entry.id;
                    const orderClass =
                      rankPos === 1 ? "order-1 sm:order-2" : rankPos === 2 ? "order-2 sm:order-1" : "order-3";
                    const blockStyle = isFirst
                      ? "border-[#d4a017] bg-gradient-to-b from-[#fff5d6] via-[#fdf3d7] to-[#f6e7c1] sm:min-h-[310px] shadow-md ring-1 ring-[#d4a017]/50"
                      : rankPos === 2
                      ? "border-[#d9c7ad] bg-gradient-to-b from-[#fffdf8] to-[#f7efe2] sm:min-h-[255px] shadow-xs"
                      : "border-[#e5d8c3] bg-gradient-to-b from-[#fffdf8] to-[#f3ead9]/80 sm:min-h-[230px] shadow-xs";

                    return (
                      <div
                        key={entry.id}
                        className={`relative flex flex-col items-center justify-between rounded-2xl border p-5 text-center transition-all ${orderClass} ${blockStyle} ${
                          isMe ? "ring-2 ring-[#3e2723]" : ""
                        }`}
                      >
                        {/* Top Rank Badge */}
                        <div className="flex w-full items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                              isFirst
                                ? "bg-[#d4a017] text-[#2b1a17]"
                                : rankPos === 2
                                ? "bg-[#c0a080] text-white"
                                : "bg-[#8d5b2d] text-white"
                            }`}
                          >
                            <Medal className="h-3.5 w-3.5" />
                            <span>Hạng {rankPos}</span>
                          </span>
                          {isMe && (
                            <span className="rounded-full bg-[#3e2723] px-2 py-0.5 text-[10px] font-bold text-[#f6e7c1]">
                              Bạn
                            </span>
                          )}
                        </div>

                        {/* Avatar elevated by Lotus Pedestal */}
                        <div className="my-3 flex flex-col items-center">
                          <LotusPedestalAvatar entry={entry} rankPos={rankPos} />
                          <h3 className={`mt-1 font-bold text-[#3e2723] ${isFirst ? "text-lg" : "text-base"}`}>
                            {entry.dharmaName}
                          </h3>
                          <span className="mt-0.5 rounded-full border border-[#d9c7ad] bg-white/80 px-2.5 py-0.5 text-[11px] font-medium text-[#5d4037]">
                            {entry.rankIcon} {entry.rankName}
                          </span>
                        </div>

                        {/* Score & Streak Footer inside Podium Block */}
                        <div className="w-full space-y-1.5 rounded-xl bg-white/75 px-3 py-2.5">
                          <div className={`font-bold text-[#9c5700] ${isFirst ? "text-lg" : "text-base"}`}>
                            {entry.periodMerit.toLocaleString("vi-VN")} điểm
                          </div>
                          <div className="flex items-center justify-center gap-2 text-[11px] text-[#6d4c41]">
                            <span className="inline-flex items-center gap-1 font-semibold">
                              <Flame className="h-3.5 w-3.5 text-[#c68b17]" />
                              {entry.activeStreak} ngày
                            </span>
                            <span>·</span>
                            <span>{entry.sessionCount} phiên</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>

              {/* Remaining Ranks (4+) */}
              {entries.length > 3 && (
                <div className="space-y-2.5 pt-2">
                  {entries.slice(3).map((entry, idx) => {
                    const rankPos = idx + 4;
                    const isMe = currentUser?.id === entry.id;

                    return (
                      <div
                        key={entry.id}
                        className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 transition-all sm:flex-nowrap ${
                          isMe
                            ? "border-[#c68b17] bg-[#f6e7c1]/55 ring-1 ring-[#c68b17]"
                            : "border-[#efe5d5] bg-white"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f3ead9] text-sm font-bold text-[#5d4037]">
                            {rankPos}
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
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
