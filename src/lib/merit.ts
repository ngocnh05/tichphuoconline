/**
 * Merit Scoring, Gentle Streak & Rank Progression System
 * Designed to encourage steady mindfulness without harsh penalties.
 */

export interface RankTier {
  level: number;
  name: string;
  minPoints: number;
  badgeIcon: string;
  description: string;
  accentColor: string;
}

export const RANK_TIERS: RankTier[] = [
  {
    level: 1,
    name: "Sơ Tâm",
    minPoints: 0,
    badgeIcon: "🌱",
    description: "Hạt giống chánh niệm vừa nảy mầm nơi tâm.",
    accentColor: "#8D6E63",
  },
  {
    level: 2,
    name: "Tập Sự",
    minPoints: 100,
    badgeIcon: "🪷",
    description: "Bước đầu giữ nhịp tụng kinh, niệm Phật đều đặn.",
    accentColor: "#A1887F",
  },
  {
    level: 3,
    name: "Chánh Niệm",
    minPoints: 300,
    badgeIcon: "🕯️",
    description: "Nhận biết hơi thở và giữ tâm an trú trong từng việc làm.",
    accentColor: "#B7791F",
  },
  {
    level: 4,
    name: "Tịnh Tâm",
    minPoints: 700,
    badgeIcon: "☸️",
    description: "Tâm lắng dịu trước biến động, giữ giới và thiền tập vững vàng.",
    accentColor: "#C68B17",
  },
  {
    level: 5,
    name: "Hộ Pháp",
    minPoints: 1500,
    badgeIcon: "🏮",
    description: "Lan tỏa năng lượng bình an và truyền cảm hứng cho đạo tràng.",
    accentColor: "#9C5700",
  },
  {
    level: 6,
    name: "Viên Mãn",
    minPoints: 3000,
    badgeIcon: "✨",
    description: "Công đức viên dung, an nhiên tự tại giữa đời thường.",
    accentColor: "#D4A017",
  },
];

export interface RankProgress {
  current: RankTier;
  next: RankTier | null;
  pointsInTier: number;
  pointsNeededForNext: number;
  progressPercent: number;
}

export function getRankProgress(totalMerit: number): RankProgress {
  const safeMerit = Math.max(0, Math.floor(totalMerit));
  let current = RANK_TIERS[0];
  let next: RankTier | null = RANK_TIERS[1] ?? null;

  for (let i = 0; i < RANK_TIERS.length; i++) {
    if (safeMerit >= RANK_TIERS[i].minPoints) {
      current = RANK_TIERS[i];
      next = RANK_TIERS[i + 1] ?? null;
    }
  }

  if (!next) {
    return {
      current,
      next: null,
      pointsInTier: safeMerit - current.minPoints,
      pointsNeededForNext: 0,
      progressPercent: 100,
    };
  }

  const span = next.minPoints - current.minPoints;
  const pointsInTier = safeMerit - current.minPoints;
  const progressPercent = Math.min(100, Math.max(0, Math.round((pointsInTier / span) * 100)));

  return {
    current,
    next,
    pointsInTier,
    pointsNeededForNext: Math.max(0, next.minPoints - safeMerit),
    progressPercent,
  };
}

export type PracticeType = "scripture" | "mala" | "meditation";

export interface ComputePointsInput {
  practiceType: PracticeType;
  scriptureBaseMerit?: number;
  beadCount?: number;
  durationSeconds?: number;
  multiplier: number;
  isFirstPracticeToday: boolean;
  newStreak: number;
}

export interface ComputePointsResult {
  basePoints: number;
  multipliedPoints: number;
  streakBonus: number;
  totalPoints: number;
}

/**
 * Pure scoring rules:
 * - Scripture reading: uses scripture's base_merit (default 20).
 * - Mala beads: 15 points per full 108 beads (proportional for >= 18 beads, min 5 pts).
 * - Meditation: 2 points per completed minute + 5 completion bonus (min 1 minute).
 * - Lunar multiplier (x2 on Mung 1, Ram, Buddhist holidays) applies to basePoints.
 * - Streak bonus: +5 * min(streak, 7) on first valid practice of the day.
 */
export function computeMeritPoints(input: ComputePointsInput): ComputePointsResult {
  let basePoints = 0;

  if (input.practiceType === "scripture") {
    basePoints = Math.max(10, Math.min(100, Math.round(input.scriptureBaseMerit ?? 20)));
  } else if (input.practiceType === "mala") {
    const beads = Math.max(18, Math.min(1080, Math.round(input.beadCount ?? 108)));
    basePoints = Math.max(5, Math.round((beads / 108) * 15));
  } else if (input.practiceType === "meditation") {
    const minutes = Math.max(1, Math.min(180, Math.floor((input.durationSeconds ?? 60) / 60)));
    basePoints = minutes * 2 + 5;
  }

  const mult = Math.max(1, input.multiplier);
  const multipliedPoints = Math.round(basePoints * mult);

  // First practice of the day gets gentle daily streak encouragement
  const streakBonus = input.isFirstPracticeToday ? Math.min(7, Math.max(1, input.newStreak)) * 5 : 0;

  return {
    basePoints,
    multipliedPoints,
    streakBonus,
    totalPoints: multipliedPoints + streakBonus,
  };
}

/**
 * Date difference in days between two YYYY-MM-DD keys.
 */
export function diffDaysYYYYMMDD(prevKey: string | null | undefined, currentKey: string): number | null {
  if (!prevKey) return null;
  const [py, pm, pd] = prevKey.split("-").map(Number);
  const [cy, cm, cd] = currentKey.split("-").map(Number);
  if (!py || !pm || !pd || !cy || !cm || !cd) return null;
  const prevMs = Date.UTC(py, pm - 1, pd);
  const currMs = Date.UTC(cy, cm - 1, cd);
  return Math.round((currMs - prevMs) / 86400000);
}

/**
 * Gentle streak update:
 * - Never deducts merit points on missed days.
 * - Same day: keeps current streak.
 * - Consecutive day: increments streak.
 * - Missed >= 1 day: resets streak to 1 gently when user returns to practice.
 */
export function calculateNextStreak(
  lastPracticeDate: string | null,
  currentStreak: number,
  longestStreak: number,
  todayKey: string
): {
  newStreak: number;
  newLongestStreak: number;
  isFirstPracticeToday: boolean;
  wasResetGently: boolean;
} {
  const diff = diffDaysYYYYMMDD(lastPracticeDate, todayKey);
  if (diff === 0) {
    const safeCurrent = Math.max(1, currentStreak);
    return {
      newStreak: safeCurrent,
      newLongestStreak: Math.max(longestStreak, safeCurrent),
      isFirstPracticeToday: false,
      wasResetGently: false,
    };
  }
  if (diff === 1) {
    const next = Math.max(1, currentStreak + 1);
    return {
      newStreak: next,
      newLongestStreak: Math.max(longestStreak, next),
      isFirstPracticeToday: true,
      wasResetGently: false,
    };
  }
  // Either first practice ever (diff === null) or returning after a break (diff > 1)
  return {
    newStreak: 1,
    newLongestStreak: Math.max(longestStreak, 1),
    isFirstPracticeToday: true,
    wasResetGently: diff !== null && diff > 1,
  };
}

/**
 * Computes effective displayed streak when viewing profile (if user missed yesterday,
 * show 0 with an encouraging message instead of stale streak, while never reducing merit).
 */
export function getEffectiveDisplayStreak(lastPracticeDate: string | null, storedStreak: number, todayKey: string): number {
  if (!lastPracticeDate || storedStreak <= 0) return 0;
  const diff = diffDaysYYYYMMDD(lastPracticeDate, todayKey);
  if (diff === null || diff > 1) return 0;
  return storedStreak;
}
