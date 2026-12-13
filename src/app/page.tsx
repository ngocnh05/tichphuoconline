import React from "react";
import { getCurrentUser } from "@/lib/auth";
import { getDb, HistoryArticleRow, PracticeLogRow, ScriptureRow } from "@/lib/db";
import {
  getMonthCalendarGrid,
  getTodayLunarInfo,
  getUpcomingAuspiciousDays,
  getVietnamDateParts,
} from "@/lib/lunar";
import { TichPhuocApp } from "@/components/TichPhuocApp";
import type { HistoryArticleItem, PracticeLogItem, ScriptureItem } from "@/types/app";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getCurrentUser();
  const db = getDb();

  const scriptures = (
    db
      .prepare("SELECT * FROM scriptures ORDER BY sort_order ASC, created_at ASC")
      .all() as unknown as ScriptureRow[]
  ).map((row) => ({ ...row })) as ScriptureItem[];

  const historyArticles = (
    db
      .prepare("SELECT * FROM history_articles ORDER BY sort_order ASC, created_at DESC")
      .all() as unknown as HistoryArticleRow[]
  ).map((row) => ({ ...row })) as HistoryArticleItem[];

  let logs: PracticeLogItem[] = [];
  if (user) {
    logs = (
      db
        .prepare("SELECT * FROM practice_logs WHERE user_id = ? ORDER BY created_at DESC LIMIT 30")
        .all(user.id) as unknown as PracticeLogRow[]
    ).map((row) => ({ ...row }));
  }

  const now = new Date();
  const { year, month } = getVietnamDateParts(now);
  const todayLunar = getTodayLunarInfo(now);
  const calendarDays = getMonthCalendarGrid(year, month);
  const upcomingAuspicious = getUpcomingAuspiciousDays(now, 90, 8);

  return (
    <TichPhuocApp
      initialUser={user}
      initialLogs={logs}
      initialScriptures={scriptures as ScriptureRow[]}
      initialHistoryArticles={historyArticles}
      todayLunar={todayLunar}
      initialCalendarYear={year}
      initialCalendarMonth={month}
      initialCalendarDays={calendarDays}
      upcomingAuspicious={upcomingAuspicious}
    />
  );
}
