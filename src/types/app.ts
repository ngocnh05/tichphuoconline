import type { LunarDateInfo, UpcomingAuspiciousDay } from "@/lib/lunar";
import type { RankProgress } from "@/lib/merit";

export type AppTab = "dashboard" | "scriptures" | "practice" | "calendar" | "leaderboard" | "news" | "history";

export interface PublicUser {
  id: string;
  email: string;
  dharmaName: string;
  avatarColor: string;
  totalMerit: number;
  currentStreak: number;
  longestStreak: number;
  lastPracticeDate: string | null;
  bio: string;
  rank: RankProgress;
  practicedToday: boolean;
  needsGentleRestart: boolean;
}

export interface ScriptureItem {
  id: string;
  slug: string;
  title: string;
  sanskrit_or_pali: string;
  category: "kinh" | "chu" | "sam_hoi" | "ke";
  summary: string;
  content: string;
  estimated_minutes: number;
  base_merit: number;
  view_count: number;
}

export interface PracticeLogItem {
  id: string;
  user_id: string;
  practice_type: "scripture" | "mala" | "meditation";
  scripture_id: string | null;
  title: string;
  duration_seconds: number;
  bead_count: number;
  base_points: number;
  multiplier: number;
  streak_bonus: number;
  points_earned: number;
  lunar_date_label: string;
  is_auspicious_day: number;
  auspicious_reason: string;
  dedication_note: string;
  practiced_date: string;
  created_at: string;
}

export interface LeaderboardEntry {
  id: string;
  dharmaName: string;
  avatarColor: string;
  totalMerit: number;
  periodMerit: number;
  activeStreak: number;
  longestStreak: number;
  sessionCount: number;
  rankName: string;
  rankIcon: string;
}

export interface PracticeRewardFeedback {
  title: string;
  totalPoints: number;
  basePoints: number;
  multiplier: number;
  streakBonus: number;
  multiplierReason: string | null;
  wasResetGently: boolean;
}

export interface HistoryArticleItem {
  id: string;
  title: string;
  era_label: string;
  summary: string;
  content: string;
  image_url: string;
  source_ref: string;
  is_user_created: number;
  sort_order: number;
  created_at: string;
}

export type { LunarDateInfo, UpcomingAuspiciousDay };
