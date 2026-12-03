import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import { getDb, UserRow } from "./db";
import { getEffectiveDisplayStreak, getRankProgress, RankProgress } from "./merit";
import { getVietnamDateParts } from "./lunar";

const COOKIE_NAME = "tichphuoc_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days

function getAuthSecret(): string {
  return process.env.SESSION_SECRET || "tichphuoconline-local-sandalwood-secret-key";
}

interface SessionPayload {
  uid: string;
  exp: number;
}

export function createSessionToken(userId: string): string {
  const payload: SessionPayload = {
    uid: userId,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", getAuthSecret()).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac("sha256", getAuthSecret()).update(encoded).digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as SessionPayload;
    if (!parsed.uid || typeof parsed.exp !== "number") return null;
    if (parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function setSessionCookie(userId: string): Promise<void> {
  const cookieStore = await cookies();
  const headerList = await headers();
  const proto = headerList.get("x-forwarded-proto");
  const isHttps = proto === "https" || process.env.COOKIE_SECURE === "true";
  const token = createSessionToken(userId);
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
    secure: isHttps,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export interface PublicUserProfile {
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

export function toPublicUser(user: UserRow): PublicUserProfile {
  const todayKey = getVietnamDateParts().dateKey;
  const effectiveStreak = getEffectiveDisplayStreak(user.last_practice_date, user.current_streak, todayKey);
  const practicedToday = user.last_practice_date === todayKey;
  const needsGentleRestart = Boolean(user.last_practice_date && effectiveStreak === 0 && user.total_merit > 0);

  return {
    id: user.id,
    email: user.email,
    dharmaName: user.dharma_name,
    avatarColor: user.avatar_color,
    totalMerit: user.total_merit,
    currentStreak: effectiveStreak,
    longestStreak: user.longest_streak,
    lastPracticeDate: user.last_practice_date,
    bio: user.bio,
    rank: getRankProgress(user.total_merit),
    practicedToday,
    needsGentleRestart,
  };
}

export async function getCurrentUser(): Promise<PublicUserProfile | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  const payload = verifySessionToken(token);
  if (!payload) return null;

  const db = getDb();
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(payload.uid) as UserRow | undefined;
  if (!user) return null;
  return toPublicUser(user);
}
