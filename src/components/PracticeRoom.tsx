"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Bell,
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Timer,
  Users,
  Volume2,
  VolumeX,
} from "lucide-react";
import { playBeadClickSound, playTempleBellSound, playWoodenFishSound } from "@/lib/audio";
import { getInitialSanghaMembers, MAX_ROOM_CAPACITY, SanghaActivity } from "@/lib/sangha";
import type { LunarDateInfo, PracticeRewardFeedback, PublicUser } from "@/types/app";

interface PracticeRoomProps {
  user: PublicUser | null;
  todayLunar: LunarDateInfo;
  onOpenAuth: () => void;
  onPracticeRecorded: (user: PublicUser, feedback: PracticeRewardFeedback) => void;
}

const TARGET_OPTIONS = [18, 27, 54, 108] as const;
const MEDITATION_PRESETS = [5, 10, 15, 20, 30, 45] as const;

function formatTime(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function PracticeRoom({ user, todayLunar, onOpenAuth, onPracticeRecorded }: PracticeRoomProps) {
  // Global sound setting
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [dedicationNote, setDedicationNote] = useState("");

  // --- 1. Digital Mala State ---
  const [targetBeads, setTargetBeads] = useState<number>(108);
  const [currentBead, setCurrentBead] = useState<number>(0);
  const [totalSessionBeads, setTotalSessionBeads] = useState<number>(0);
  const [roundsCompleted, setRoundsCompleted] = useState<number>(0);
  const [malaSoundType, setMalaSoundType] = useState<"bead" | "mo">("bead");
  const [autoLogMalaRound, setAutoLogMalaRound] = useState<boolean>(true);
  const [beadPulse, setBeadPulse] = useState<number>(0);
  const [malaSubmitting, setMalaSubmitting] = useState<boolean>(false);
  const malaStartRef = useRef<number | null>(null);

  // --- 2. Wooden Fish & Bell State ---
  const [moTapCount, setMoTapCount] = useState<number>(0);
  const [moRippleKey, setMoRippleKey] = useState<number>(0);
  const [bellRippleKey, setBellRippleKey] = useState<number>(0);
  const [autoMoBpm, setAutoMoBpm] = useState<number>(0); // 0 = off, 60 or 80 bpm

  // --- 3. Meditation Timer State ---
  const [timerMode, setTimerMode] = useState<"countdown" | "countup">("countdown");
  const [durationMinutes, setDurationMinutes] = useState<number>(15);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [isMeditating, setIsMeditating] = useState<boolean>(false);
  const [breathGuide, setBreathGuide] = useState<boolean>(true);
  const [meditationSubmitting, setMeditationSubmitting] = useState<boolean>(false);
  const meditationCompletedRef = useRef<boolean>(false);

  // --- 4. Sangha Room (Max 50 practitioners) ---
  const [sanghaMembers] = useState(() => getInitialSanghaMembers(34));
  const [joinedSangha, setJoinedSangha] = useState<boolean>(true);
  const [sanghaFilter, setSanghaFilter] = useState<"all" | SanghaActivity>("all");
  const [showAllMembers, setShowAllMembers] = useState<boolean>(false);

  const currentUserActivity: { type: SanghaActivity; label: string } = isMeditating
    ? { type: "meditation", label: "Đang ngồi thiền" }
    : totalSessionBeads > 0
    ? { type: "mala", label: `Đang lần tràng (${totalSessionBeads} hạt)` }
    : { type: "scripture", label: "Đang tịnh tâm" };

  const totalInRoom = Math.min(MAX_ROOM_CAPACITY, sanghaMembers.length + (joinedSangha ? 1 : 0));
  const filteredSangha = sanghaMembers.filter(
    (m) => sanghaFilter === "all" || m.activity === sanghaFilter
  );
  const visibleSangha = showAllMembers ? filteredSangha : filteredSangha.slice(0, 14);

  const submitPracticeLog = useCallback(
    async (
      practiceType: "mala" | "meditation",
      payload: { beadCount?: number; durationSeconds: number; fallbackTitle: string }
    ) => {
      if (!user) {
        onOpenAuth();
        return;
      }

      if (practiceType === "mala") setMalaSubmitting(true);
      else setMeditationSubmitting(true);

      try {
        const res = await fetch("/api/practice", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            practiceType,
            beadCount: payload.beadCount,
            durationSeconds: payload.durationSeconds,
            dedicationNote,
          }),
        });
        const data = (await res.json()) as {
          user?: PublicUser;
          breakdown?: {
            totalPoints: number;
            basePoints: number;
            multiplier: number;
            streakBonus: number;
            multiplierReason: string | null;
            wasResetGently: boolean;
          };
        };

        if (res.ok && data.user && data.breakdown) {
          onPracticeRecorded(data.user, {
            title: payload.fallbackTitle,
            ...data.breakdown,
          });
        }
      } finally {
        if (practiceType === "mala") setMalaSubmitting(false);
        else setMeditationSubmitting(false);
      }
    },
    [dedicationNote, onOpenAuth, onPracticeRecorded, user]
  );

  // Advance Mala Bead
  const handleAdvanceBead = useCallback(() => {
    if (!malaStartRef.current) {
      malaStartRef.current = Date.now();
    }

    if (soundEnabled) {
      if (malaSoundType === "mo") playWoodenFishSound();
      else playBeadClickSound();
    }
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate(14);
    }

    setBeadPulse((k) => k + 1);
    setTotalSessionBeads((t) => t + 1);

    setCurrentBead((prev) => {
      const next = prev + 1;
      if (next >= targetBeads) {
        // Completed 1 full round!
        if (soundEnabled) {
          playTempleBellSound(false);
        }
        setRoundsCompleted((r) => r + 1);
        const durationSeconds = malaStartRef.current
          ? Math.max(15, Math.round((Date.now() - malaStartRef.current) / 1000))
          : targetBeads * 2;
        malaStartRef.current = Date.now();

        if (autoLogMalaRound && user) {
          void submitPracticeLog("mala", {
            beadCount: targetBeads,
            durationSeconds,
            fallbackTitle: `Lần tràng hạt (${targetBeads} hạt)`,
          });
        }
        return 0;
      }
      return next;
    });
  }, [autoLogMalaRound, malaSoundType, soundEnabled, submitPracticeLog, targetBeads, user]);

  // Keyboard shortcut (Space) for counting beads smoothly
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.code !== "Space") return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || tag === "BUTTON") return;
      e.preventDefault();
      handleAdvanceBead();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleAdvanceBead]);

  // Auto rhythm Wooden Fish (Mõ nhịp đều)
  useEffect(() => {
    if (autoMoBpm <= 0) return;
    const intervalMs = Math.round(60000 / autoMoBpm);
    const id = window.setInterval(() => {
      if (soundEnabled) playWoodenFishSound();
      setMoTapCount((c) => c + 1);
      setMoRippleKey((k) => k + 1);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [autoMoBpm, soundEnabled]);

  // Meditation Timer Tick
  useEffect(() => {
    if (!isMeditating) return;
    const targetSeconds = durationMinutes * 60;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => {
        const next = prev + 1;
        if (timerMode === "countdown" && next >= targetSeconds && !meditationCompletedRef.current) {
          meditationCompletedRef.current = true;
          setIsMeditating(false);
          if (soundEnabled) playTempleBellSound(true);
          if (user) {
            void submitPracticeLog("meditation", {
              durationSeconds: targetSeconds,
              fallbackTitle: `Thiền định ${durationMinutes} phút`,
            });
          }
          return targetSeconds;
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [durationMinutes, isMeditating, soundEnabled, submitPracticeLog, timerMode, user]);

  function handleStartOrPauseMeditation() {
    if (!isMeditating) {
      if (elapsedSeconds === 0) {
        meditationCompletedRef.current = false;
        if (soundEnabled) playTempleBellSound(false);
      }
      setIsMeditating(true);
    } else {
      setIsMeditating(false);
    }
  }

  function handleResetMeditation() {
    setIsMeditating(false);
    setElapsedSeconds(0);
    meditationCompletedRef.current = false;
  }

  async function handleFinishMeditationManually() {
    if (elapsedSeconds < 60) return;
    setIsMeditating(false);
    if (soundEnabled) playTempleBellSound(true);
    const secs = elapsedSeconds;
    const mins = Math.floor(secs / 60);
    await submitPracticeLog("meditation", {
      durationSeconds: secs,
      fallbackTitle: `Thiền định ${mins} phút`,
    });
    setElapsedSeconds(0);
    meditationCompletedRef.current = false;
  }

  // Generate SVG bead coordinates for circular mala ring
  const beadPositions = useMemo(() => {
    const cx = 130;
    const cy = 130;
    const radius = 104;
    const items: { x: number; y: number; index: number }[] = [];
    for (let i = 0; i < targetBeads; i++) {
      const angle = (i / targetBeads) * Math.PI * 2 - Math.PI / 2;
      items.push({
        index: i,
        x: cx + radius * Math.cos(angle),
        y: cy + radius * Math.sin(angle),
      });
    }
    return items;
  }, [targetBeads]);

  // Breath guide phase (12-second cycle: 4s inhale, 2s hold, 6s exhale)
  const breathCycle = elapsedSeconds % 12;
  const breathLabel =
    !isMeditating
      ? "Sẵn sàng tĩnh tọa"
      : breathCycle < 4
      ? "Hít vào nhẹ nhàng..."
      : breathCycle < 6
      ? "Giữ hơi êm dịu..."
      : "Thở ra buông thư...";

  const targetSeconds = durationMinutes * 60;
  const displayedMeditationTime =
    timerMode === "countdown" ? Math.max(0, targetSeconds - elapsedSeconds) : elapsedSeconds;

  return (
    <div className="space-y-6">
      {/* Top Sound & Serene Buddha / Lotus Banner */}
      <div className="relative flex min-h-[190px] items-end overflow-hidden rounded-3xl border border-[#d4a017]/50 bg-[#2b1a17] text-[#faf6ee] shadow-md sm:min-h-[220px]">
        <img
          src="/images/practice-banner.jpg"
          alt="Không gian thiền đường thanh tịnh"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-75"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#241512]/95 via-[#2b1a17]/65 to-[#2b1a17]/20" />
        <div className="relative z-10 flex w-full flex-col justify-between gap-4 p-5 sm:flex-row sm:items-end sm:p-7">
          <div>
            <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-[#d4a017]/50 bg-[#241512]/80 px-3 py-1 text-[11px] font-semibold text-[#f6e7c1] backdrop-blur-xs">
              <span>🪷</span>
              <span>Không gian Thiền Đường & Trì Niệm</span>
            </span>
            <h1 className="flex flex-wrap items-center gap-2 text-xl font-bold text-[#f6e7c1] sm:text-2xl">
              <Sparkles className="h-5 w-5 text-[#d4a017]" />
              <span>Phòng Tu Tập Chánh Niệm</span>
              <span className="rounded-full bg-[#d4a017] px-2.5 py-0.5 text-[11px] font-bold text-[#2b1a17]">
                {totalInRoom}/{MAX_ROOM_CAPACITY} người
              </span>
            </h1>
            <p className="mt-1 text-xs text-[#e5d8c3] sm:text-sm">
              Tràng hạt điện tử, mõ & chuông gia trì và đồng hồ thiền định giữa đạo tràng thanh tịnh.
              {todayLunar.isAuspiciousDay && (
                <span className="ml-1 font-semibold text-[#f4b942]">
                  Hôm nay ({todayLunar.lunarLabel}) đang nhân đôi công đức x2!
                </span>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={dedicationNote}
              onChange={(e) => setDedicationNote(e.target.value)}
              placeholder="Lời hồi hướng cho phiên này (tùy chọn)..."
              className="w-full rounded-xl border border-[#d4a017]/50 bg-[#241512]/85 px-3 py-2 text-xs text-[#faf6ee] placeholder:text-[#e5d8c3]/65 focus:border-[#d4a017] focus:outline-none sm:w-60"
            />
            <button
              type="button"
              onClick={() => setSoundEnabled((v) => !v)}
              className={`flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                soundEnabled
                  ? "border-[#d4a017]/60 bg-[#d4a017] text-[#2b1a17]"
                  : "border-[#e5d8c3]/40 bg-[#2b1a17]/75 text-[#e5d8c3]"
              }`}
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              <span>{soundEnabled ? "Âm thanh: Bật" : "Âm thanh: Tắt"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main 3-Module Practice Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* MODULE 1: DIGITAL MALA (TRÀNG HẠT ĐIỆN TỬ) */}
        <section className="flex flex-col justify-between rounded-2xl border border-[#e5d8c3] bg-[#fffdf8] p-5 shadow-xs">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#3e2723]">📿 Tràng Hạt Điện Tử</h2>
              <span className="rounded-full bg-[#f6e7c1] px-2.5 py-0.5 text-xs font-bold text-[#9c5700]">
                {roundsCompleted} vòng
              </span>
            </div>

            {/* Bead count presets */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1 rounded-lg bg-[#f3ead9] p-1">
                {TARGET_OPTIONS.map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => {
                      setTargetBeads(count);
                      setCurrentBead(0);
                    }}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-all ${
                      targetBeads === count ? "bg-[#3e2723] text-[#faf6ee]" : "text-[#5d4037]"
                    }`}
                  >
                    {count}
                  </button>
                ))}
              </div>

              <select
                value={malaSoundType}
                onChange={(e) => setMalaSoundType(e.target.value as "bead" | "mo")}
                className="rounded-lg border border-[#d9c7ad] bg-[#faf6ee] px-2 py-1 text-xs font-medium text-[#5d4037]"
              >
                <option value="bead">Âm: Tiếng hạt gỗ</option>
                <option value="mo">Âm: Tiếng mõ nhẹ</option>
              </select>
            </div>

            {/* Interactive Circular Mala Ring */}
            <div className="relative mx-auto my-4 flex h-[260px] w-[260px] items-center justify-center">
              <svg viewBox="0 0 260 260" className="h-full w-full">
                {/* Inner wooden thread */}
                <circle cx="130" cy="130" r="104" fill="none" stroke="#e5d8c3" strokeWidth="2" />
                {/* Guru Bead at top */}
                <circle cx="130" cy="20" r="7" fill="#c68b17" stroke="#3e2723" strokeWidth="1.5" />
                {/* Beads */}
                {beadPositions.map((b) => {
                  const isPassed = b.index < currentBead;
                  const isCurrent = b.index === currentBead;
                  const beadRadius = targetBeads === 108 ? 2.8 : targetBeads === 54 ? 4 : 5.5;
                  return (
                    <circle
                      key={b.index}
                      cx={b.x}
                      cy={b.y}
                      r={isCurrent ? beadRadius + 1.5 : beadRadius}
                      fill={isPassed ? "#c68b17" : isCurrent ? "#3e2723" : "#d8c4a6"}
                      className="transition-colors duration-150"
                    />
                  );
                })}
              </svg>

              {/* Center Tap Button */}
              <button
                type="button"
                onClick={handleAdvanceBead}
                className="group absolute flex h-36 w-36 flex-col items-center justify-center rounded-full border-2 border-[#d4a017]/60 bg-gradient-to-b from-[#fffaf0] to-[#f3ead9] shadow-md transition-transform active:scale-95"
              >
                {beadPulse > 0 && (
                  <span
                    key={beadPulse}
                    className="animate-ripple-glow pointer-events-none absolute inset-0 rounded-full border-2 border-[#d4a017]"
                  />
                )}
                <span className="text-3xl font-bold text-[#3e2723]">
                  {currentBead}
                  <span className="text-base font-medium text-[#8d6e63]">/{targetBeads}</span>
                </span>
                <span className="mt-1 text-xs font-semibold text-[#9c5700]">Chạm hoặc Space</span>
              </button>
            </div>
          </div>

          <div className="space-y-2.5 border-t border-[#efe5d5] pt-3">
            <label className="flex cursor-pointer items-center justify-between text-xs text-[#5d4037]">
              <span>Tự ghi nhận khi đủ {targetBeads} hạt</span>
              <input
                type="checkbox"
                checked={autoLogMalaRound}
                onChange={(e) => setAutoLogMalaRound(e.target.checked)}
                className="h-4 w-4 accent-[#3e2723]"
              />
            </label>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={malaSubmitting || totalSessionBeads < 18}
                onClick={() => {
                  const beadsToLog = currentBead >= 18 ? currentBead : targetBeads;
                  if (currentBead < 18 && roundsCompleted === 0) return;
                  void submitPracticeLog("mala", {
                    beadCount: beadsToLog,
                    durationSeconds: Math.max(20, beadsToLog * 2),
                    fallbackTitle: `Lần tràng hạt (${beadsToLog} hạt)`,
                  }).then(() => {
                    if (currentBead >= 18) setCurrentBead(0);
                  });
                }}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#3e2723] py-2 text-xs font-semibold text-[#f6e7c1] transition-colors hover:bg-[#5d4037] disabled:opacity-45"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-[#d4a017]" />
                <span>
                  {currentBead >= 18
                    ? `Ghi nhận ${currentBead} hạt`
                    : `Tổng phiên: ${totalSessionBeads} hạt`}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setCurrentBead(0);
                  setTotalSessionBeads(0);
                  setRoundsCompleted(0);
                  malaStartRef.current = null;
                }}
                className="rounded-xl border border-[#d9c7ad] p-2 text-[#6d4c41] hover:bg-[#f3ead9]"
                title="Đặt lại tràng hạt"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>

        {/* MODULE 2: WOODEN FISH & TEMPLE BELL (GÕ MÕ & ĐÁNH CHUÔNG) */}
        <section className="flex flex-col justify-between rounded-2xl border border-[#e5d8c3] bg-[#fffdf8] p-5 shadow-xs">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#3e2723]">🪵 Mõ & Chuông Gia Trì</h2>
              <span className="text-xs font-medium text-[#8d6e63]">Đã gõ: {moTapCount} tiếng</span>
            </div>
            <p className="mt-1 text-xs text-[#6d4c41]">
              Âm thanh được tổng hợp êm dịu bằng Web Audio API giúp giữ nhịp tụng kinh và định tâm.
            </p>

            {/* Wooden Fish Tactile Pad */}
            <div className="mt-5 flex flex-col items-center">
              <button
                type="button"
                onClick={() => {
                  if (soundEnabled) playWoodenFishSound();
                  if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(12);
                  setMoTapCount((c) => c + 1);
                  setMoRippleKey((k) => k + 1);
                }}
                className="relative flex h-36 w-full max-w-[240px] flex-col items-center justify-center rounded-2xl border-2 border-[#8d5b2d]/60 bg-gradient-to-b from-[#6d4c41] to-[#3e2723] text-[#f6e7c1] shadow-md transition-transform active:scale-95"
              >
                {moRippleKey > 0 && (
                  <span
                    key={moRippleKey}
                    className="animate-ripple-glow pointer-events-none absolute inset-0 rounded-2xl border-2 border-[#d4a017]"
                  />
                )}
                <span className="text-3xl">🪵</span>
                <span className="mt-1.5 text-sm font-bold tracking-wide">Gõ Mõ</span>
                <span className="text-[11px] text-[#e5d8c3]/80">Cốc · Cốc · Thanh tịnh</span>
              </button>

              {/* Auto-rhythm selector */}
              <div className="mt-4 flex w-full items-center justify-between rounded-xl border border-[#e5d8c3] bg-[#faf6ee] px-3 py-2">
                <span className="text-xs font-semibold text-[#5d4037]">Nhịp mõ tự động:</span>
                <div className="flex gap-1">
                  {[
                    { bpm: 0, label: "Tắt" },
                    { bpm: 60, label: "Chậm" },
                    { bpm: 84, label: "Vừa" },
                  ].map((opt) => (
                    <button
                      key={opt.bpm}
                      type="button"
                      onClick={() => setAutoMoBpm(opt.bpm)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                        autoMoBpm === opt.bpm
                          ? "bg-[#3e2723] text-[#faf6ee]"
                          : "bg-white text-[#5d4037] hover:bg-[#e5d8c3]/60"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Bell Controls */}
          <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[#efe5d5] pt-4">
            <button
              type="button"
              onClick={() => {
                if (soundEnabled) playTempleBellSound(false);
                setBellRippleKey((k) => k + 1);
              }}
              className="relative flex flex-col items-center justify-center rounded-xl border border-[#d4a017]/60 bg-[#f6e7c1]/55 px-3 py-3.5 text-[#3e2723] transition-transform hover:bg-[#f6e7c1] active:scale-95"
            >
              {bellRippleKey > 0 && (
                <span
                  key={`b1-${bellRippleKey}`}
                  className="animate-ripple-glow pointer-events-none absolute inset-0 rounded-xl border border-[#c68b17]"
                />
              )}
              <Bell className="h-5 w-5 text-[#9c5700]" />
              <span className="mt-1 text-xs font-bold">Chuông Gia Trì</span>
              <span className="text-[10px] text-[#6d4c41]">Âm thanh vừa</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (soundEnabled) playTempleBellSound(true);
                setBellRippleKey((k) => k + 1);
              }}
              className="relative flex flex-col items-center justify-center rounded-xl border border-[#c68b17]/60 bg-gradient-to-b from-[#f6e7c1] to-[#edd393] px-3 py-3.5 text-[#3e2723] transition-transform hover:brightness-95 active:scale-95"
            >
              <Bell className="h-5 w-5 text-[#7c4300]" />
              <span className="mt-1 text-xs font-bold">Đại Hồng Chung</span>
              <span className="text-[10px] text-[#5d4037]">Âm trầm ngân vang</span>
            </button>
          </div>
        </section>

        {/* MODULE 3: MEDITATION TIMER (ĐẾM GIỜ THIỀN ĐỊNH) */}
        <section className="flex flex-col justify-between rounded-2xl border border-[#e5d8c3] bg-[#fffdf8] p-5 shadow-xs">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 text-base font-bold text-[#3e2723]">
                <Timer className="h-4 w-4 text-[#c68b17]" />
                <span>Đếm Giờ Thiền Định</span>
              </h2>
              <div className="flex rounded-lg bg-[#f3ead9] p-0.5 text-[11px] font-semibold">
                <button
                  type="button"
                  disabled={isMeditating}
                  onClick={() => {
                    setTimerMode("countdown");
                    handleResetMeditation();
                  }}
                  className={`rounded-md px-2 py-1 ${
                    timerMode === "countdown" ? "bg-[#3e2723] text-[#faf6ee]" : "text-[#5d4037]"
                  }`}
                >
                  Đếm ngược
                </button>
                <button
                  type="button"
                  disabled={isMeditating}
                  onClick={() => {
                    setTimerMode("countup");
                    handleResetMeditation();
                  }}
                  className={`rounded-md px-2 py-1 ${
                    timerMode === "countup" ? "bg-[#3e2723] text-[#faf6ee]" : "text-[#5d4037]"
                  }`}
                >
                  Đếm xuôi
                </button>
              </div>
            </div>

            {/* Duration Presets */}
            {timerMode === "countdown" && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {MEDITATION_PRESETS.map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    disabled={isMeditating}
                    onClick={() => {
                      setDurationMinutes(mins);
                      setElapsedSeconds(0);
                      meditationCompletedRef.current = false;
                    }}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors disabled:opacity-50 ${
                      durationMinutes === mins
                        ? "bg-[#c68b17] text-white"
                        : "bg-[#f3ead9] text-[#5d4037] hover:bg-[#e5d8c3]"
                    }`}
                  >
                    {mins}p
                  </button>
                ))}
              </div>
            )}

            {/* Timer Circle Display */}
            <div className="my-5 flex flex-col items-center justify-center">
              <div
                className={`flex h-44 w-44 flex-col items-center justify-center rounded-full border-4 transition-all duration-700 ${
                  isMeditating
                    ? "border-[#c68b17] bg-gradient-to-b from-[#fffaf0] to-[#f6e7c1]/60 shadow-lg"
                    : "border-[#d9c7ad] bg-[#faf6ee]"
                }`}
              >
                <span className="font-mono text-4xl font-bold tracking-wider text-[#3e2723]">
                  {formatTime(displayedMeditationTime)}
                </span>
                {breathGuide && (
                  <span className="mt-2 px-3 text-center text-xs font-medium text-[#8d5b2d]">{breathLabel}</span>
                )}
              </div>
            </div>

            <label className="flex cursor-pointer items-center justify-between text-xs text-[#5d4037]">
              <span>Hiển thị nhịp dẫn hơi thở (4-2-6)</span>
              <input
                type="checkbox"
                checked={breathGuide}
                onChange={(e) => setBreathGuide(e.target.checked)}
                className="h-4 w-4 accent-[#3e2723]"
              />
            </label>
          </div>

          <div className="mt-4 space-y-2 border-t border-[#efe5d5] pt-3">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleStartOrPauseMeditation}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#c68b17] py-2.5 text-sm font-bold text-[#2b1a17] shadow-xs transition-colors hover:bg-[#d4a017]"
              >
                {isMeditating ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                <span>{isMeditating ? "Tạm dừng" : elapsedSeconds > 0 ? "Tiếp tục" : "Bắt đầu thiền"}</span>
              </button>
              <button
                type="button"
                onClick={handleResetMeditation}
                className="rounded-xl border border-[#d9c7ad] px-3 py-2.5 text-[#6d4c41] hover:bg-[#f3ead9]"
                title="Đặt lại đồng hồ"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={elapsedSeconds < 60 || meditationSubmitting}
              onClick={handleFinishMeditationManually}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#3e2723] bg-[#3e2723] py-2 text-xs font-semibold text-[#f6e7c1] transition-colors hover:bg-[#5d4037] disabled:opacity-40"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-[#d4a017]" />
              <span>
                {elapsedSeconds < 60
                  ? `Cần tối thiểu 1 phút để ghi công đức (${elapsedSeconds}/60s)`
                  : meditationSubmitting
                  ? "Đang ghi nhận..."
                  : `Hoàn thành & Ghi nhận (${Math.floor(elapsedSeconds / 60)} phút)`}
              </span>
            </button>
          </div>
        </section>
      </div>

      {/* MODULE 4: SANGHA CO-PRACTICE ROOM (MAX 50 PRACTITIONERS) */}
      <section className="rounded-2xl border border-[#e5d8c3] bg-[#fffdf8] p-5 shadow-xs">
        <div className="flex flex-col justify-between gap-3 border-b border-[#efe5d5] pb-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-[#3e2723]">
              <Users className="h-5 w-5 text-[#c68b17]" />
              <span>Đạo Tràng Đồng Tu Trực Tuyến</span>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                ● {totalInRoom} / {MAX_ROOM_CAPACITY} hành giả
              </span>
            </h2>
            <p className="mt-0.5 text-xs text-[#6d4c41]">
              Cùng thực hành trong không gian chung tối đa 50 người để thêm tinh tấn và kết nối đạo hữu.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-lg bg-[#f3ead9] p-1 text-[11px] font-semibold">
              {[
                { id: "all" as const, label: "Tất cả" },
                { id: "meditation" as const, label: "Ngồi thiền" },
                { id: "mala" as const, label: "Lần tràng" },
                { id: "scripture" as const, label: "Tụng kinh" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSanghaFilter(tab.id)}
                  className={`rounded-md px-2.5 py-1 ${
                    sanghaFilter === tab.id ? "bg-[#3e2723] text-[#faf6ee]" : "text-[#5d4037]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setJoinedSangha((v) => !v)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors ${
                joinedSangha
                  ? "border border-[#d9c7ad] bg-[#faf6ee] text-[#5d4037] hover:bg-[#f3ead9]"
                  : "bg-[#c68b17] text-[#2b1a17] hover:bg-[#d4a017]"
              }`}
            >
              {joinedSangha ? "Đang trong phòng (Rời)" : "Tham gia phòng chung"}
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-2.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          {joinedSangha && (sanghaFilter === "all" || sanghaFilter === currentUserActivity.type) && (
            <div className="flex items-center gap-2.5 rounded-xl border-2 border-[#c68b17] bg-[#f6e7c1]/55 p-2.5 shadow-xs">
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                style={{ backgroundColor: user?.avatarColor ?? "#3e2723" }}
              >
                {(user?.dharmaName ?? "Bạn").charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1 truncate text-xs font-bold text-[#3e2723]">
                  <span>{user?.dharmaName ?? "Hành giả (Bạn)"}</span>
                  <span className="rounded bg-[#3e2723] px-1 py-0.5 text-[9px] text-[#f6e7c1]">Bạn</span>
                </div>
                <div className="truncate text-[11px] font-medium text-[#9c5700]">{currentUserActivity.label}</div>
              </div>
            </div>
          )}

          {visibleSangha.map((m) => (
            <div
              key={m.id}
              className="flex items-center gap-2.5 rounded-xl border border-[#efe5d5] bg-[#faf6ee]/80 p-2.5"
            >
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                style={{ backgroundColor: m.avatarColor }}
              >
                {m.dharmaName.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="truncate text-xs font-bold text-[#3e2723]">
                  {m.rankIcon} {m.dharmaName}
                </div>
                <div className="truncate text-[11px] text-[#6d4c41]">
                  {m.activityLabel} · {m.minutesInRoom}p
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredSangha.length > 14 && (
          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={() => setShowAllMembers((v) => !v)}
              className="rounded-xl border border-[#d9c7ad] bg-[#faf6ee] px-4 py-1.5 text-xs font-semibold text-[#5d4037] hover:bg-[#f3ead9]"
            >
              {showAllMembers
                ? "Thu gọn danh sách"
                : `Xem đầy đủ ${filteredSangha.length + (joinedSangha ? 1 : 0)} hành giả trong phòng`}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
