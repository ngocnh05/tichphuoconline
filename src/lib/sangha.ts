export type SanghaActivity = "meditation" | "mala" | "scripture";

export interface SanghaMember {
  id: string;
  dharmaName: string;
  avatarColor: string;
  rankIcon: string;
  activity: SanghaActivity;
  activityLabel: string;
  minutesInRoom: number;
}

const DHARMA_NAMES = [
  "Thiện An",
  "Tịnh Như",
  "Minh Dũng",
  "Liên Hoa",
  "An Lạc",
  "Huệ Khải",
  "Diệu Tâm",
  "Chân Tín",
  "Phước Hậu",
  "Quảng Minh",
  "Thanh Tịnh",
  "Từ Bi",
  "Hạnh Nguyên",
  "Ngọc Mai",
  "Bình An",
  "Tuệ Đăng",
  "Giác Ngộ",
  "Thiện Phước",
  "Tâm Hỷ",
  "Minh Nguyệt",
  "Chơn Như",
  "Phổ Hiền",
  "Hải Triều",
  "Tịnh Độ",
  "Viên Giác",
  "Diệu Hạnh",
  "An Nhiên",
  "Khánh Vân",
  "Trí Tuệ",
  "Bồ Đề",
  "Thiện Đức",
  "Liên Tâm",
  "Huệ Mẫn",
  "Minh Trí",
  "Tâm An",
  "Quảng Đức",
  "Diệu Âm",
  "Thanh Lương",
  "Phước Thiện",
  "Chánh Kiến",
  "Tịnh Hạnh",
  "Hòa Ái",
  "Như Ý",
  "Thiện Hảo",
  "Tâm Đạo",
  "Minh Châu",
  "Ngọc Bích",
  "Trúc Lâm",
  "Sen Hồng",
];

const COLORS = ["#8D5B2D", "#5D4037", "#B7791F", "#9C5700", "#6D4C41", "#795548"];
const RANK_ICONS = ["🌱", "🪷", "🕯️", "☸️", "🏮", "✨"];
const ACTIVITIES: { type: SanghaActivity; label: string }[] = [
  { type: "meditation", label: "Đang ngồi thiền" },
  { type: "mala", label: "Đang lần 108 hạt" },
  { type: "scripture", label: "Đang tụng kinh" },
];

export const MAX_ROOM_CAPACITY = 50;

export function getInitialSanghaMembers(count = 32): SanghaMember[] {
  const safeCount = Math.min(MAX_ROOM_CAPACITY - 1, Math.max(1, count));
  return DHARMA_NAMES.slice(0, safeCount).map((name, idx) => {
    const act = ACTIVITIES[idx % ACTIVITIES.length];
    return {
      id: `sangha-${idx + 1}`,
      dharmaName: name,
      avatarColor: COLORS[idx % COLORS.length],
      rankIcon: RANK_ICONS[idx % RANK_ICONS.length],
      activity: act.type,
      activityLabel: act.label,
      minutesInRoom: ((idx * 7) % 38) + 2,
    };
  });
}
