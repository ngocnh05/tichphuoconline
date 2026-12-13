"use client";

import React, { useEffect, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import type { LunarDateInfo, UpcomingAuspiciousDay } from "@/types/app";

interface LunarCalendarViewProps {
  initialYear: number;
  initialMonth: number;
  initialDays: LunarDateInfo[];
  todayLunar: LunarDateInfo;
  upcomingAuspicious: UpcomingAuspiciousDay[];
}

const WEEKDAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

export function LunarCalendarView({
  initialYear,
  initialMonth,
  initialDays,
  todayLunar,
  upcomingAuspicious,
}: LunarCalendarViewProps) {
  const [year, setYear] = useState(initialYear);
  const [month, setMonth] = useState(initialMonth);
  const [days, setDays] = useState<LunarDateInfo[]>(initialDays);
  const [selectedDay, setSelectedDay] = useState<LunarDateInfo>(todayLunar);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (year === initialYear && month === initialMonth) {
      setDays(initialDays);
      return;
    }
    let cancelled = false;
    setLoading(true);
    void fetch(`/api/lunar?year=${year}&month=${month}`)
      .then((res) => res.json())
      .then((data: { days?: LunarDateInfo[] }) => {
        if (!cancelled && data.days) {
          setDays(data.days);
          setSelectedDay(data.days[0]);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [initialDays, initialMonth, initialYear, month, year]);

  function prevMonth() {
    if (month === 1) {
      setMonth(12);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (month === 12) {
      setMonth(1);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  }

  // Monday-first leading empty cells
  const firstDayJs = new Date(year, month - 1, 1).getDay(); // 0=Sun..6=Sat
  const leadingEmpty = firstDayJs === 0 ? 6 : firstDayJs - 1;

  return (
    <div className="space-y-6">
      {/* Banner Lịch Âm & Ngày Lễ (Chiều ngang gọn gàng, không cắt hình vị sư) */}
      <section className="overflow-hidden rounded-2xl border border-[#d4a017]/50 bg-gradient-to-r from-[#2b1a17] via-[#3e2723] to-[#2b1a17] text-[#faf6ee] shadow-sm">
        <div className="flex flex-col items-center justify-between gap-4 px-5 py-3.5 sm:flex-row sm:px-6">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#d4a017]/50 bg-[#241512]/80 px-2.5 py-0.5 text-[11px] font-semibold text-[#f6e7c1]">
              <CalendarDays className="h-3.5 w-3.5 text-[#d4a017]" />
              <span>Lịch Âm Việt Nam & Đại Lễ Phật Giáo</span>
            </div>
            <h2 className="text-base font-bold text-[#f6e7c1] sm:text-lg">
              Ghi nhớ ngày Rằm, Mùng Một & các ngày Vía lớn
            </h2>
            <p className="text-xs text-[#e5d8c3]">
              Thực hành tụng kinh, niệm Phật hay ngồi thiền vào các ngày cát tường đều được nhân đôi công đức (×2).
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <div className="h-24 w-36 overflow-hidden rounded-xl border border-[#d4a017]/60 bg-[#241512] shadow-sm">
              <img
                src="/images/ommani/img-5.jpg"
                alt="Vị sư hành trì thanh tịnh"
                className="h-full w-full object-contain object-center"
              />
            </div>
            <div className="hidden h-24 w-28 overflow-hidden rounded-xl border border-[#d4a017]/60 bg-[#241512] shadow-sm md:block">
              <img
                src="/images/ommani/img-2.jpg"
                alt="Hoa sen cát tường"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
      {/* Main Monthly Solar + Lunar Grid */}
      <section className="rounded-2xl border border-[#e5d8c3] bg-[#fffdf8] p-5 shadow-xs lg:col-span-2">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 text-lg font-bold text-[#3e2723]">
              <CalendarDays className="h-5 w-5 text-[#c68b17]" />
              <span>Lịch Âm & Ngày Lễ Phật Giáo</span>
            </h1>
            <p className="text-xs text-[#6d4c41]">
              Ngày <strong>Mùng Một</strong>, <strong>Ngày Rằm</strong> và <strong>Ngày Lễ</strong> được nhân đôi
              công đức (×2).
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prevMonth}
              className="rounded-lg border border-[#d9c7ad] bg-[#faf6ee] p-2 text-[#5d4037] hover:bg-[#f3ead9]"
              aria-label="Tháng trước"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="min-w-[130px] text-center text-sm font-bold text-[#3e2723]">
              Tháng {month} / {year}
            </span>
            <button
              type="button"
              onClick={nextMonth}
              className="rounded-lg border border-[#d9c7ad] bg-[#faf6ee] p-2 text-[#5d4037] hover:bg-[#f3ead9]"
              aria-label="Tháng sau"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Legend */}
        <div className="mb-3 flex flex-wrap items-center gap-3 text-[11px] text-[#5d4037]">
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#c68b17]" /> Ngày Lễ Phật giáo (×2)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#d4a017]/60 ring-1 ring-[#c68b17]" /> Ngày Rằm (15 ÂL · ×2)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#8d5b2d]/40 ring-1 ring-[#8d5b2d]" /> Mùng Một (1 ÂL · ×2)
          </span>
        </div>

        {/* Weekday Headers */}
        <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-bold text-[#8d6e63]">
          {WEEKDAYS.map((w) => (
            <div key={w} className="py-1.5">
              {w}
            </div>
          ))}
        </div>

        {/* Calendar Days */}
        <div className={`grid grid-cols-7 gap-1.5 ${loading ? "opacity-60" : ""}`}>
          {Array.from({ length: leadingEmpty }).map((_, idx) => (
            <div key={`empty-${idx}`} className="h-16 rounded-xl bg-[#faf6ee]/40 sm:h-20" />
          ))}

          {days.map((d) => {
            const isToday = d.solarDateKey === todayLunar.solarDateKey;
            const isSelected = d.solarDateKey === selectedDay.solarDateKey;

            let cellStyle = "border-[#efe5d5] bg-[#faf6ee]/60 hover:border-[#c8b59a]";
            if (d.holidayName) {
              cellStyle = "border-[#c68b17] bg-[#f6e7c1]/75 hover:bg-[#f6e7c1]";
            } else if (d.isRam) {
              cellStyle = "border-[#d4a017]/60 bg-[#fff7dc] hover:bg-[#f6e7c1]/55";
            } else if (d.isMungMot) {
              cellStyle = "border-[#8d5b2d]/50 bg-[#f3ead9]/85 hover:bg-[#efe1c8]";
            }

            return (
              <button
                key={d.solarDateKey}
                type="button"
                onClick={() => setSelectedDay(d)}
                className={`relative flex h-16 flex-col justify-between rounded-xl border p-1.5 text-left transition-all sm:h-20 sm:p-2 ${cellStyle} ${
                  isSelected ? "ring-2 ring-[#3e2723]" : ""
                }`}
              >
                <div className="flex items-start justify-between">
                  <span
                    className={`text-xs font-bold sm:text-sm ${
                      isToday
                        ? "flex h-6 w-6 items-center justify-center rounded-full bg-[#3e2723] text-[#f6e7c1]"
                        : "text-[#3e2723]"
                    }`}
                  >
                    {d.solarDay}
                  </span>
                  {d.isAuspiciousDay && (
                    <span className="rounded bg-[#c68b17] px-1 text-[9px] font-bold text-white">x2</span>
                  )}
                </div>

                <div className="truncate text-[10px] font-medium text-[#6d4c41] sm:text-[11px]">
                  {d.holidayName ? (
                    <span className="font-bold text-[#9c5700]">🪷 {d.lunarShortLabel}</span>
                  ) : d.isRam ? (
                    <span className="font-bold text-[#9c5700]">Rằm ({d.lunarShortLabel})</span>
                  ) : d.isMungMot ? (
                    <span className="font-bold text-[#5d4037]">M1 ({d.lunarShortLabel})</span>
                  ) : (
                    d.lunarShortLabel
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Right Column: Selected Day Inspector & Upcoming Auspicious Days */}
      <aside className="space-y-5">
        <div className="rounded-2xl border border-[#e5d8c3] bg-[#fffdf8] p-5 shadow-xs">
          <div className="text-xs font-semibold uppercase tracking-wide text-[#8d6e63]">Chi tiết ngày đang chọn</div>
          <div className="mt-2 flex items-baseline justify-between">
            <h2 className="text-xl font-bold text-[#3e2723]">
              {String(selectedDay.solarDay).padStart(2, "0")}/
              {String(selectedDay.solarMonth).padStart(2, "0")}/{selectedDay.solarYear}
            </h2>
            <span className="rounded-full bg-[#f3ead9] px-3 py-1 text-xs font-bold text-[#5d4037]">
              {selectedDay.lunarLabel}
            </span>
          </div>
          <p className="mt-1 text-xs text-[#6d4c41]">Năm âm lịch: {selectedDay.yearCanChi}</p>

          {selectedDay.isAuspiciousDay ? (
            <div className="mt-4 rounded-xl border border-[#d4a017] bg-[#f6e7c1]/60 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#9c5700]">
                <Sparkles className="h-4 w-4" />
                <span>{selectedDay.multiplierReason}</span>
              </div>
              {selectedDay.holidayDescription && (
                <p className="mt-1.5 text-xs leading-relaxed text-[#3e2723]">{selectedDay.holidayDescription}</p>
              )}
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-[#e5d8c3] bg-[#faf6ee] p-3.5 text-xs text-[#6d4c41]">
              Ngày bình thường — thực hành chánh niệm đều đặn để giữ chuỗi ngày (streak) và tích lũy công đức.
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#e5d8c3] bg-[#fffdf8] p-5 shadow-xs">
          <h3 className="text-sm font-bold text-[#3e2723]">Ngày lành sắp tới (×2 công đức)</h3>
          <div className="mt-3 space-y-2.5">
            {upcomingAuspicious.map((item) => (
              <div
                key={`${item.solarDateKey}-${item.title}`}
                className="flex items-start justify-between gap-2 rounded-xl border border-[#efe5d5] bg-[#faf6ee] p-3"
              >
                <div>
                  <div className="text-xs font-bold text-[#3e2723]">{item.title}</div>
                  <div className="mt-0.5 text-[11px] text-[#6d4c41]">
                    {item.solarLabel} · {item.lunarLabel}
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-[#f6e7c1] px-2 py-0.5 text-[10px] font-bold text-[#9c5700]">
                  {item.daysUntil === 0 ? "Hôm nay" : `Còn ${item.daysUntil} ngày`}
                </span>
              </div>
            ))}
          </div>
        </div>
      </aside>
      </div>
    </div>
  );
}
