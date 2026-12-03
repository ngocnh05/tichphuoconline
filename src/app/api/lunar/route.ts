import { NextResponse } from "next/server";
import {
  BUDDHIST_HOLIDAYS,
  getMonthCalendarGrid,
  getTodayLunarInfo,
  getUpcomingAuspiciousDays,
  getVietnamDateParts,
} from "@/lib/lunar";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const nowParts = getVietnamDateParts();

  const year = Number(searchParams.get("year")) || nowParts.year;
  const month = Number(searchParams.get("month")) || nowParts.month;
  const safeYear = Math.max(1950, Math.min(2099, year));
  const safeMonth = Math.max(1, Math.min(12, month));

  const today = getTodayLunarInfo();
  const days = getMonthCalendarGrid(safeYear, safeMonth);
  const upcoming = getUpcomingAuspiciousDays(new Date(), 90, 8);

  return NextResponse.json({
    year: safeYear,
    month: safeMonth,
    today,
    days,
    upcoming,
    holidays: BUDDHIST_HOLIDAYS,
  });
}
