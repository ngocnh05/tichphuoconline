# tichphuoconline 🪷

Nền tảng web thực hành chánh niệm, đọc kinh – thần chú, lần tràng hạt điện tử, gõ mõ – đánh chuông, đếm giờ thiền định, tra cứu lịch âm/ngày lễ Phật giáo và tích điểm – leo rank công đức nhiều người dùng.

---

## 1. Kiến trúc & Tech Stack đề xuất

- **Frontend + Backend Full-stack:** **Next.js 15 (App Router)** + **React 19** + **TypeScript** + **Tailwind CSS v4**
- **Database chạy ngay (Local MVP):** SQLite tích hợp qua `node:sqlite` (không cần cài thêm PostgreSQL/Docker để chạy thử, tự động khởi tạo `data/tichphuoc.db` cùng dữ liệu kinh văn & đạo tràng mẫu).
- **Database Production (Đa người dùng quy mô lớn):** File schema chuẩn PostgreSQL / Supabase đã được đặt sẵn tại `database/schema.postgres.sql` (bao gồm `users`, `scriptures`, `practice_logs`, các view `leaderboard_all_time`, `leaderboard_weekly`, `leaderboard_monthly` và gợi ý RLS).
- **Âm thanh thiền tập:** **Web Audio API** (`src/lib/audio.ts`) tổng hợp trực tiếp tiếng **Mõ**, **Chuông Gia Trì**, **Đại Hồng Chung** và **Hạt tràng** không phụ thuộc file MP3 ngoài.
- **Lịch Âm & Lễ Phật giáo:** Thuật toán lịch âm Việt Nam (UTC+7) trong `src/lib/lunar.ts` tự động nhận diện **Mùng Một**, **Ngày Rằm** và các đại lễ (Phật Đản, Vu Lan, Vía Quan Âm, Thành Đạo, Rằm Thượng/Hạ Nguyên...).

---

## 2. Quy tắc tính điểm công đức & Hệ thống Bậc (Rank)

### Các bậc Rank (`src/lib/merit.ts`)
1. 🌱 **Sơ Tâm**: `0 – 99` điểm
2. 🪷 **Tập Sự**: `100 – 299` điểm
3. 🕯️ **Chánh Niệm**: `300 – 699` điểm
4. ☸️ **Tịnh Tâm**: `700 – 1,499` điểm
5. 🏮 **Hộ Pháp**: `1,500 – 2,999` điểm
6. ✨ **Viên Mãn**: `3,000+` điểm

### Quy tắc cộng điểm (Khuyến khích nhẹ nhàng, không trừ điểm phạt)
- **Đọc kinh / thần chú:** cộng theo `base_merit` của từng bài (ví dụ: *Bát Nhã Tâm Kinh* `+20`, *Chú Đại Bi* `+30`).
- **Lần tràng hạt điện tử:** `+15` điểm cho mỗi vòng `108` hạt (tính tỉ lệ thuận từ `18` hạt trở lên).
- **Ngồi thiền:** `+2` điểm/phút + `5` điểm hoàn thành phiên (tối thiểu `1` phút).
- **Nhân đôi ngày lành (`x2`):** vào **Mùng Một (1 ÂL)**, **Ngày Rằm (15 ÂL)** hoặc **Ngày lễ Phật giáo**, điểm cơ bản của phiên tu tập được **nhân đôi (`x2`)**.
- **Thưởng chuỗi ngày (`streak`):** lần thực hành hợp lệ đầu tiên trong ngày cộng thêm `min(streak, 7) × 5` điểm (tối đa `+35` điểm/ngày).
- **Không trừng phạt:** nếu nghỉ vài ngày, điểm công đức tích lũy vẫn giữ nguyên vẹn; chuỗi ngày chỉ nhẹ nhàng đặt lại khi bạn quay lại thực hành.

---

## 3. Cấu trúc thư mục chính

```text
D:\tichphuoconline\
├── database/
│   └── schema.postgres.sql        # Schema chuẩn PostgreSQL / Supabase + Leaderboard views + RLS
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/              # register, login, logout, me
│   │   │   ├── scriptures/        # Danh sách & thêm bài kinh/thần chú
│   │   │   ├── practice/          # Ghi nhận công đức, streak, x2 ngày lành
│   │   │   ├── leaderboard/       # Bảng xếp hạng tuần / tháng / tổng
│   │   │   └── lunar/             # Lịch âm theo tháng & ngày lễ sắp tới
│   │   ├── globals.css            # Tông màu nâu gỗ đàn hương – vàng Phật giáo – nền kem
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── AuthModal.tsx          # Đăng nhập / Đăng ký / Nút dùng thử tài khoản mẫu
│   │   ├── DashboardView.tsx      # Hồ sơ công đức, rank progress, nhật ký tu tập
│   │   ├── ScriptureReader.tsx    # Đọc kinh (cỡ chữ, giãn dòng, Focus Mode, Wake Lock, Gõ mõ)
│   │   ├── PracticeRoom.tsx       # Tràng hạt 108 hạt + Mõ/Chuông + Đếm giờ thiền
│   │   ├── LunarCalendarView.tsx  # Lịch Âm/Dương tương tác & ngày lễ sắp tới
│   │   ├── LeaderboardView.tsx    # Bảng xếp hạng nhiều người dùng
│   │   └── TichPhuocApp.tsx
│   └── lib/
│       ├── audio.ts               # Web Audio API (Tiếng mõ, chuông, hạt tràng)
│       ├── auth.ts                # Session cookie ký HMAC-SHA256
│       ├── db.ts                  # Kết nối SQLite + Seed dữ liệu ban đầu
│       ├── lunar.ts               # Tính lịch âm Việt Nam UTC+7 & ngày lễ
│       └── merit.ts               # Logic tính điểm, x2 ngày lành, streak & rank
└── package.json
```

---

## 4. Hướng dẫn chạy thử trên máy

Mở terminal (CMD hoặc PowerShell) tại thư mục `D:\tichphuoconline`:

```powershell
# 1. Cài dependencies (nếu chưa cài)
npm.cmd install

# 2. Chạy môi trường phát triển
npm.cmd run dev
```

Sau đó mở trình duyệt tại `http://localhost:3000`.
Bạn có thể **đăng ký tài khoản mới** hoặc bấm nút **"Dùng nhanh tài khoản trải nghiệm (Thiện An)"** trong hộp thoại Đăng nhập để trải nghiệm ngay toàn bộ tính năng.
