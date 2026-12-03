-- ============================================================================
-- tichphuoconline - PostgreSQL / Supabase Production Schema
-- ============================================================================
-- Dùng cho môi trường production với Supabase Auth hoặc PostgreSQL thuần.
-- (Bản local MVP hiện tại sử dụng SQLite tích hợp qua `node:sqlite` với cấu trúc
-- tương đương để bạn chạy ngay lập tức mà không cần cấu hình server DB rời.)

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Bảng hồ sơ hành giả (Users / Profiles)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT, -- NULL nếu dùng Supabase Auth (liên kết auth.users)
  dharma_name TEXT NOT NULL, -- Pháp danh hoặc tên hiển thị
  avatar_color TEXT NOT NULL DEFAULT '#8D5B2D',
  total_merit INTEGER NOT NULL DEFAULT 0 CHECK (total_merit >= 0),
  current_streak INTEGER NOT NULL DEFAULT 0 CHECK (current_streak >= 0),
  longest_streak INTEGER NOT NULL DEFAULT 0 CHECK (longest_streak >= 0),
  last_practice_date DATE, -- Lưu theo múi giờ Asia/Ho_Chi_Minh (YYYY-MM-DD)
  bio TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Bảng kinh điển & thần chú (Scriptures & Mantras)
CREATE TABLE IF NOT EXISTS public.scriptures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  sanskrit_or_pali TEXT DEFAULT '',
  category TEXT NOT NULL CHECK (category IN ('kinh', 'chu', 'sam_hoi', 'ke')),
  summary TEXT NOT NULL,
  content TEXT NOT NULL,
  estimated_minutes INTEGER NOT NULL DEFAULT 5,
  base_merit INTEGER NOT NULL DEFAULT 20,
  sort_order INTEGER NOT NULL DEFAULT 100,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Bảng nhật ký tu tập (Practice Logs)
CREATE TABLE IF NOT EXISTS public.practice_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  practice_type TEXT NOT NULL CHECK (practice_type IN ('scripture', 'mala', 'meditation')),
  scripture_id UUID REFERENCES public.scriptures(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  duration_seconds INTEGER NOT NULL DEFAULT 0 CHECK (duration_seconds >= 0),
  bead_count INTEGER NOT NULL DEFAULT 0 CHECK (bead_count >= 0),
  base_points INTEGER NOT NULL DEFAULT 0,
  multiplier NUMERIC(3,1) NOT NULL DEFAULT 1.0,
  streak_bonus INTEGER NOT NULL DEFAULT 0,
  points_earned INTEGER NOT NULL DEFAULT 0,
  lunar_date_label TEXT NOT NULL,
  is_auspicious_day BOOLEAN NOT NULL DEFAULT FALSE,
  auspicious_reason TEXT DEFAULT '',
  dedication_note TEXT DEFAULT '', -- Lời hồi hướng tùy chọn
  practiced_date DATE NOT NULL DEFAULT (NOW() AT TIME ZONE 'Asia/Ho_Chi_Minh')::DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_practice_logs_user_date
  ON public.practice_logs(user_id, practiced_date DESC);

CREATE INDEX IF NOT EXISTS idx_practice_logs_created_at
  ON public.practice_logs(created_at DESC);

-- 4. View Bảng Xếp Hạng (Leaderboard Views)
CREATE OR REPLACE VIEW public.leaderboard_all_time AS
SELECT
  u.id,
  u.dharma_name,
  u.total_merit,
  u.current_streak,
  u.longest_streak,
  u.last_practice_date,
  CASE
    WHEN u.total_merit >= 3000 THEN 'Viên Mãn'
    WHEN u.total_merit >= 1500 THEN 'Hộ Pháp'
    WHEN u.total_merit >= 700 THEN 'Tịnh Tâm'
    WHEN u.total_merit >= 300 THEN 'Chánh Niệm'
    WHEN u.total_merit >= 100 THEN 'Tập Sự'
    ELSE 'Sơ Tâm'
  END AS rank_name,
  COUNT(pl.id) AS total_sessions
FROM public.users u
LEFT JOIN public.practice_logs pl ON pl.user_id = u.id
GROUP BY u.id
ORDER BY u.total_merit DESC, u.current_streak DESC, u.created_at ASC;

CREATE OR REPLACE VIEW public.leaderboard_weekly AS
SELECT
  u.id,
  u.dharma_name,
  COALESCE(SUM(pl.points_earned), 0)::INTEGER AS period_merit,
  u.total_merit,
  u.current_streak,
  COUNT(pl.id)::INTEGER AS session_count
FROM public.users u
LEFT JOIN public.practice_logs pl
  ON pl.user_id = u.id
  AND pl.practiced_date >= ((NOW() AT TIME ZONE 'Asia/Ho_Chi_Minh')::DATE - INTERVAL '6 days')
GROUP BY u.id
ORDER BY period_merit DESC, u.current_streak DESC, u.total_merit DESC;

CREATE OR REPLACE VIEW public.leaderboard_monthly AS
SELECT
  u.id,
  u.dharma_name,
  COALESCE(SUM(pl.points_earned), 0)::INTEGER AS period_merit,
  u.total_merit,
  u.current_streak,
  COUNT(pl.id)::INTEGER AS session_count
FROM public.users u
LEFT JOIN public.practice_logs pl
  ON pl.user_id = u.id
  AND DATE_TRUNC('month', pl.practiced_date) = DATE_TRUNC('month', (NOW() AT TIME ZONE 'Asia/Ho_Chi_Minh')::DATE)
GROUP BY u.id
ORDER BY period_merit DESC, u.current_streak DESC, u.total_merit DESC;

-- 5. Gợi ý RLS (Row Level Security) khi dùng Supabase
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scriptures ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.practice_logs ENABLE ROW LEVEL SECURITY;

-- Ai cũng đọc được danh sách kinh điển đã xuất bản
CREATE POLICY "Public read published scriptures"
  ON public.scriptures FOR SELECT
  USING (is_published = TRUE);

-- Người dùng chỉ đọc/ghi nhật ký của chính mình (bảng xếp hạng đọc qua view hoặc RPC)
CREATE POLICY "Users read own practice logs"
  ON public.practice_logs FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users insert own practice logs"
  ON public.practice_logs FOR INSERT
  WITH CHECK (auth.uid() = user_id);
