/**
 * Vietnamese Lunar Calendar Engine (UTC+7 / Ho Chi Minh)
 * Based on the standard astronomical algorithm by Ho Ngoc Duc.
 * Accurately detects Mung Mot (1st), Ngay Ram (15th), and major Buddhist holidays.
 */

export interface LunarDateInfo {
  solarYear: number;
  solarMonth: number;
  solarDay: number;
  solarDateKey: string; // YYYY-MM-DD
  lunarDay: number;
  lunarMonth: number;
  lunarYear: number;
  isLeapMonth: boolean;
  lunarLabel: string;
  lunarShortLabel: string;
  yearCanChi: string;
  isMungMot: boolean;
  isRam: boolean;
  holidayName: string | null;
  holidayDescription: string | null;
  isAuspiciousDay: boolean;
  multiplier: number;
  multiplierReason: string | null;
}

export interface UpcomingAuspiciousDay {
  solarDateKey: string;
  solarLabel: string;
  lunarLabel: string;
  title: string;
  kind: "holiday" | "ram" | "mung1";
  daysUntil: number;
}

const TIMEZONE_OFFSET = 7; // Vietnam UTC+7

const CAN = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
const CHI = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];

interface BuddhistHolidayDef {
  lunarMonth: number;
  lunarDay: number;
  name: string;
  description: string;
}

export const BUDDHIST_HOLIDAYS: BuddhistHolidayDef[] = [
  {
    lunarMonth: 1,
    lunarDay: 1,
    name: "Vía Đức Di Lặc (Tết Nguyên Đán)",
    description: "Ngày đầu năm mới âm lịch, cầu an lành, hỷ xả và gieo duyên thiện lành.",
  },
  {
    lunarMonth: 1,
    lunarDay: 15,
    name: "Rằm Thượng Nguyên",
    description: "Lễ Rằm tháng Giêng — ngày cầu quốc thái dân an, tụng kinh cầu bình an đầu năm.",
  },
  {
    lunarMonth: 2,
    lunarDay: 8,
    name: "Ngày Thái Tử Sĩ Đạt Ta Xuất Gia",
    description: "Tưởng niệm hạnh nguyện buông bỏ vương vị tìm đạo giải thoát.",
  },
  {
    lunarMonth: 2,
    lunarDay: 15,
    name: "Ngày Đức Phật Nhập Niết Bàn",
    description: "Tưởng niệm lời di giáo cuối cùng của Đức Thế Tôn về tinh tấn và tự mình thắp đuốc.",
  },
  {
    lunarMonth: 2,
    lunarDay: 19,
    name: "Vía Đức Quan Thế Âm Đản Sanh",
    description: "Ngày vía Bồ Tát Quán Thế Âm — thực hành từ bi, lắng nghe và trì Chú Đại Bi.",
  },
  {
    lunarMonth: 4,
    lunarDay: 15,
    name: "Đại Lễ Phật Đản (Vesak)",
    description: "Kỷ niệm ngày Đức Phật Thích Ca Mâu Ni đản sanh, thành đạo và nhập Niết Bàn.",
  },
  {
    lunarMonth: 6,
    lunarDay: 19,
    name: "Vía Đức Quan Thế Âm Thành Đạo",
    description: "Ngày kỷ niệm Bồ Tát Quán Thế Âm chứng đắc viên thông diệu hạnh.",
  },
  {
    lunarMonth: 7,
    lunarDay: 15,
    name: "Đại Lễ Vu Lan Báo Hiếu",
    description: "Mùa hiếu hạnh tưởng nhớ công ơn cha mẹ, cửu huyền thất tổ và làm việc thiện.",
  },
  {
    lunarMonth: 7,
    lunarDay: 30,
    name: "Vía Đức Địa Tạng Vương Bồ Tát",
    description: "Hạnh nguyện hiếu đạo và đại bi cứu độ chúng sanh.",
  },
  {
    lunarMonth: 9,
    lunarDay: 19,
    name: "Vía Đức Quan Thế Âm Xuất Gia",
    description: "Ngày vía Bồ Tát Quán Thế Âm phát tâm xuất gia tu tập lợi lạc hữu tình.",
  },
  {
    lunarMonth: 9,
    lunarDay: 30,
    name: "Vía Đức Phật Dược Sư",
    description: "Nguyện cầu thân tâm an khang, tiêu trừ bệnh khổ và phiền não.",
  },
  {
    lunarMonth: 11,
    lunarDay: 17,
    name: "Vía Đức Phật A Di Đà",
    description: "Ngày vía Đức Phật A Di Đà — thực hành niệm Phật, nhiếp tâm thanh tịnh.",
  },
  {
    lunarMonth: 12,
    lunarDay: 8,
    name: "Lễ Thành Đạo (Đức Phật Thích Ca)",
    description: "Kỷ niệm đêm Đức Phật thành tựu Vô thượng Chánh đẳng Chánh giác dưới cội Bồ Đề.",
  },
  {
    lunarMonth: 12,
    lunarDay: 15,
    name: "Rằm Hạ Nguyên",
    description: "Ngày Rằm cuối năm âm lịch, nhìn lại một năm tu tập và hồi hướng công đức.",
  },
];

function jdFromDate(dd: number, mm: number, yy: number): number {
  const a = Math.floor((14 - mm) / 12);
  const y = yy + 4800 - a;
  const m = mm + 12 * a - 3;
  let jd =
    dd +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045;
  if (jd < 2299161) {
    jd = dd + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - 32083;
  }
  return jd;
}

function getNewMoonDay(k: number, timeZone: number): number {
  const T = k / 1236.85;
  const T2 = T * T;
  const T3 = T2 * T;
  const dr = Math.PI / 180;
  let Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
  Jd1 = Jd1 + 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
  const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
  const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
  const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
  let C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
  C1 = C1 - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
  C1 = C1 - 0.0004 * Math.sin(dr * 3 * Mpr);
  C1 = C1 + 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
  C1 = C1 - 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
  C1 = C1 - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
  C1 = C1 + 0.001 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
  let deltat: number;
  if (T < -11) {
    deltat = 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3;
  } else {
    deltat = -0.000278 + 0.000265 * T + 0.000262 * T2;
  }
  const JdNew = Jd1 + C1 - deltat;
  return Math.floor(JdNew + 0.5 + timeZone / 24);
}

function getSunLongitude(jdn: number, timeZone: number): number {
  const T = (jdn - 2451545.5 - timeZone / 24) / 36525;
  const T2 = T * T;
  const dr = Math.PI / 180;
  const M = 357.5291 + 35999.0503 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
  const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
  let DL = (1.9146 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
  DL = DL + (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.00029 * Math.sin(dr * 3 * M);
  let L = L0 + DL;
  L = L * dr;
  L = L - Math.PI * 2 * Math.floor(L / (Math.PI * 2));
  return Math.floor((L / Math.PI) * 6);
}

function getLunarMonth11(yy: number, timeZone: number): number {
  const off = jdFromDate(31, 12, yy) - 2415021;
  const k = Math.floor(off / 29.530588853);
  let nm = getNewMoonDay(k, timeZone);
  const sunLong = getSunLongitude(nm, timeZone);
  if (sunLong >= 9) {
    nm = getNewMoonDay(k - 1, timeZone);
  }
  return nm;
}

function getLeapMonthOffset(a11: number, timeZone: number): number {
  const k = Math.floor((a11 - 2415021.076998695) / 29.530588853 + 0.5);
  let last = 0;
  let i = 1;
  let arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
  do {
    last = arc;
    i++;
    arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
  } while (arc !== last && i < 14);
  return i - 1;
}

export function convertSolarToLunar(dd: number, mm: number, yy: number): [number, number, number, boolean] {
  const dayNumber = jdFromDate(dd, mm, yy);
  const k = Math.floor((dayNumber - 2415021.076998695) / 29.530588853);
  let monthStart = getNewMoonDay(k + 1, TIMEZONE_OFFSET);
  if (monthStart > dayNumber) {
    monthStart = getNewMoonDay(k, TIMEZONE_OFFSET);
  }
  let a11 = getLunarMonth11(yy, TIMEZONE_OFFSET);
  let b11 = a11;
  let lunarYear: number;
  if (a11 >= monthStart) {
    lunarYear = yy;
    a11 = getLunarMonth11(yy - 1, TIMEZONE_OFFSET);
  } else {
    lunarYear = yy + 1;
    b11 = getLunarMonth11(yy + 1, TIMEZONE_OFFSET);
  }
  const lunarDay = dayNumber - monthStart + 1;
  const diff = Math.floor((monthStart - a11) / 29);
  let lunarLeap = false;
  let lunarMonth = diff + 11;
  if (b11 - a11 > 365) {
    const leapMonthDiff = getLeapMonthOffset(a11, TIMEZONE_OFFSET);
    if (diff >= leapMonthDiff) {
      lunarMonth = diff + 10;
      if (diff === leapMonthDiff) {
        lunarLeap = true;
      }
    }
  }
  if (lunarMonth > 12) {
    lunarMonth = lunarMonth - 12;
  }
  if (lunarMonth >= 11 && diff < 4) {
    lunarYear -= 1;
  }
  return [lunarDay, lunarMonth, lunarYear, lunarLeap];
}

export function getVietnamDateParts(date: Date = new Date()): { year: number; month: number; day: number; dateKey: string } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const year = Number(parts.find((p) => p.type === "year")?.value ?? date.getFullYear());
  const month = Number(parts.find((p) => p.type === "month")?.value ?? date.getMonth() + 1);
  const day = Number(parts.find((p) => p.type === "day")?.value ?? date.getDate());
  const dateKey = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  return { year, month, day, dateKey };
}

export function getLunarDateInfo(solarYear: number, solarMonth: number, solarDay: number): LunarDateInfo {
  const [lunarDay, lunarMonth, lunarYear, isLeapMonth] = convertSolarToLunar(solarDay, solarMonth, solarYear);
  const solarDateKey = `${solarYear}-${String(solarMonth).padStart(2, "0")}-${String(solarDay).padStart(2, "0")}`;
  const leapSuffix = isLeapMonth ? " (Nhuận)" : "";
  const lunarLabel = `${lunarDay}/${lunarMonth}${leapSuffix} ÂL`;
  const lunarShortLabel = lunarDay === 1 ? `1/${lunarMonth}${isLeapMonth ? "N" : ""}` : `${lunarDay}/${lunarMonth}`;

  const yearCanChi = `${CAN[(lunarYear + 6) % 10]} ${CHI[(lunarYear + 8) % 12]}`;
  const isMungMot = lunarDay === 1;
  const isRam = lunarDay === 15;

  const holiday = !isLeapMonth
    ? BUDDHIST_HOLIDAYS.find((h) => h.lunarMonth === lunarMonth && h.lunarDay === lunarDay) ?? null
    : null;

  const isAuspiciousDay = isMungMot || isRam || holiday !== null;

  let multiplier = 1;
  let multiplierReason: string | null = null;

  if (holiday && isRam) {
    multiplier = 2;
    multiplierReason = `Ngày Rằm & ${holiday.name} (Nhân đôi công đức x2)`;
  } else if (holiday && isMungMot) {
    multiplier = 2;
    multiplierReason = `Mùng Một & ${holiday.name} (Nhân đôi công đức x2)`;
  } else if (holiday) {
    multiplier = 2;
    multiplierReason = `${holiday.name} (Nhân đôi công đức x2)`;
  } else if (isRam) {
    multiplier = 2;
    multiplierReason = "Ngày Rằm (15 Âm lịch — Nhân đôi công đức x2)";
  } else if (isMungMot) {
    multiplier = 2;
    multiplierReason = "Ngày Mùng Một (1 Âm lịch — Nhân đôi công đức x2)";
  }

  return {
    solarYear,
    solarMonth,
    solarDay,
    solarDateKey,
    lunarDay,
    lunarMonth,
    lunarYear,
    isLeapMonth,
    lunarLabel,
    lunarShortLabel,
    yearCanChi,
    isMungMot,
    isRam,
    holidayName: holiday?.name ?? null,
    holidayDescription: holiday?.description ?? null,
    isAuspiciousDay,
    multiplier,
    multiplierReason,
  };
}

export function getTodayLunarInfo(now: Date = new Date()): LunarDateInfo {
  const { year, month, day } = getVietnamDateParts(now);
  return getLunarDateInfo(year, month, day);
}

export function getMonthCalendarGrid(year: number, month: number): LunarDateInfo[] {
  const daysInMonth = new Date(year, month, 0).getDate();
  const result: LunarDateInfo[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    result.push(getLunarDateInfo(year, month, d));
  }
  return result;
}

export function getUpcomingAuspiciousDays(fromDate: Date = new Date(), lookaheadDays = 60, limit = 8): UpcomingAuspiciousDay[] {
  const base = getVietnamDateParts(fromDate);
  const startUtc = Date.UTC(base.year, base.month - 1, base.day);
  const results: UpcomingAuspiciousDay[] = [];

  for (let offset = 0; offset <= lookaheadDays && results.length < limit; offset++) {
    const dt = new Date(startUtc + offset * 86400000);
    const y = dt.getUTCFullYear();
    const m = dt.getUTCMonth() + 1;
    const d = dt.getUTCDate();
    const info = getLunarDateInfo(y, m, d);
    if (!info.isAuspiciousDay) continue;

    let kind: "holiday" | "ram" | "mung1" = "mung1";
    let title = "Ngày Mùng Một";
    if (info.holidayName) {
      kind = "holiday";
      title = info.holidayName;
    } else if (info.isRam) {
      kind = "ram";
      title = "Ngày Rằm";
    }

    results.push({
      solarDateKey: info.solarDateKey,
      solarLabel: `${String(d).padStart(2, "0")}/${String(m).padStart(2, "0")}/${y}`,
      lunarLabel: info.lunarLabel,
      title,
      kind,
      daysUntil: offset,
    });
  }
  return results;
}
