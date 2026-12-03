import { DatabaseSync } from "node:sqlite";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { getTodayLunarInfo, getVietnamDateParts } from "./lunar";

export interface UserRow {
  id: string;
  email: string;
  password_hash: string;
  dharma_name: string;
  avatar_color: string;
  total_merit: number;
  current_streak: number;
  longest_streak: number;
  last_practice_date: string | null;
  bio: string;
  created_at: string;
}

export interface ScriptureRow {
  id: string;
  slug: string;
  title: string;
  sanskrit_or_pali: string;
  category: "kinh" | "chu" | "sam_hoi" | "ke";
  summary: string;
  content: string;
  estimated_minutes: number;
  base_merit: number;
  sort_order: number;
  created_at: string;
}

export interface PracticeLogRow {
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

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "tichphuoc.db");

declare global {
  var __tichphuocDb: DatabaseSync | undefined;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, originalHash] = stored.split(":");
  if (!salt || !originalHash) return false;
  const hashBuffer = crypto.scryptSync(password, salt, 64);
  const originalBuffer = Buffer.from(originalHash, "hex");
  if (hashBuffer.length !== originalBuffer.length) return false;
  return crypto.timingSafeEqual(hashBuffer, originalBuffer);
}

function createSchema(db: DatabaseSync): void {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      dharma_name TEXT NOT NULL,
      avatar_color TEXT NOT NULL DEFAULT '#8D5B2D',
      total_merit INTEGER NOT NULL DEFAULT 0,
      current_streak INTEGER NOT NULL DEFAULT 0,
      longest_streak INTEGER NOT NULL DEFAULT 0,
      last_practice_date TEXT,
      bio TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS scriptures (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      sanskrit_or_pali TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL CHECK (category IN ('kinh', 'chu', 'sam_hoi', 'ke')),
      summary TEXT NOT NULL,
      content TEXT NOT NULL,
      estimated_minutes INTEGER NOT NULL DEFAULT 5,
      base_merit INTEGER NOT NULL DEFAULT 20,
      sort_order INTEGER NOT NULL DEFAULT 100,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS practice_logs (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      practice_type TEXT NOT NULL CHECK (practice_type IN ('scripture', 'mala', 'meditation')),
      scripture_id TEXT,
      title TEXT NOT NULL,
      duration_seconds INTEGER NOT NULL DEFAULT 0,
      bead_count INTEGER NOT NULL DEFAULT 0,
      base_points INTEGER NOT NULL DEFAULT 0,
      multiplier REAL NOT NULL DEFAULT 1.0,
      streak_bonus INTEGER NOT NULL DEFAULT 0,
      points_earned INTEGER NOT NULL DEFAULT 0,
      lunar_date_label TEXT NOT NULL,
      is_auspicious_day INTEGER NOT NULL DEFAULT 0,
      auspicious_reason TEXT NOT NULL DEFAULT '',
      dedication_note TEXT NOT NULL DEFAULT '',
      practiced_date TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (scripture_id) REFERENCES scriptures(id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS idx_logs_user_date ON practice_logs(user_id, practiced_date DESC);
    CREATE INDEX IF NOT EXISTS idx_logs_date ON practice_logs(practiced_date DESC);
  `);
}

function seedInitialData(db: DatabaseSync): void {
  const scriptureCountRow = db.prepare("SELECT COUNT(*) as cnt FROM scriptures").get() as { cnt: number };
  const nowIso = new Date().toISOString();

  if (scriptureCountRow.cnt === 0) {
    const insertScripture = db.prepare(`
      INSERT INTO scriptures (
        id, slug, title, sanskrit_or_pali, category, summary, content,
        estimated_minutes, base_merit, sort_order, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const scriptures = [
      {
        id: "scr-bat-nha-tam-kinh",
        slug: "bat-nha-tam-kinh",
        title: "Bát Nhã Ba La Mật Đa Tâm Kinh",
        sanskrit_or_pali: "Prajñāpāramitāhṛdaya — Bản dịch HT. Thích Trí Tịnh",
        category: "kinh",
        summary: "Tinh yếu trí tuệ Bát Nhã quán chiếu ngũ uẩn giai không, giúp tâm buông xả phiền não và sợ hãi.",
        estimated_minutes: 4,
        base_merit: 20,
        sort_order: 1,
        content: `Quán Tự Tại Bồ Tát hành thâm Bát Nhã Ba La Mật Đa thời, chiếu kiến ngũ uẩn giai không, độ nhất thiết khổ ách.

Xá Lợi Tử! Sắc bất dị không, không bất dị sắc; sắc tức thị không, không tức thị sắc. Thọ, tưởng, hành, thức diệc phục như thị.

Xá Lợi Tử! Thị chư pháp không tướng: bất sanh bất diệt, bất cấu bất tịnh, bất tăng bất giảm. Thị cố không trung vô sắc, vô thọ, tưởng, hành, thức; vô nhãn, nhĩ, tỷ, thiệt, thân, ý; vô sắc, thanh, hương, vị, xúc, pháp; vô nhãn giới, nãi chí vô ý thức giới; vô vô minh, diệc vô vô minh tận; nãi chí vô lão tử, diệc vô lão tử tận; vô khổ, tập, diệt, đạo; vô trí diệc vô đắc.

Dĩ vô sở đắc cố, Bồ Đề Tát Đỏa y Bát Nhã Ba La Mật Đa cố, tâm vô quái ngại. Vô quái ngại cố, vô hữu khủng bố, viễn ly điên đảo mộng tưởng, cứu cánh Niết Bàn.

Tam thế chư Phật y Bát Nhã Ba La Mật Đa cố, đắc A Nậu Đa La Tam Miệu Tam Bồ Đề.

Cố tri Bát Nhã Ba La Mật Đa, thị đại thần chú, thị đại minh chú, thị vô thượng chú, thị vô đẳng đẳng chú, năng trừ nhất thiết khổ, chân thật bất hư.

Cố thuyết Bát Nhã Ba La Mật Đa chú, tức thuyết chú viết:
Yết đế, yết đế, ba la yết đế, ba la tăng yết đế, bồ đề tát bà ha. (3 lần)

Ma Ha Bát Nhã Ba La Mật Đa.`,
      },
      {
        id: "scr-chu-dai-bi",
        slug: "chu-dai-bi",
        title: "Chú Đại Bi (Thiên Thủ Thiên Nhãn Vô Ngại Đại Bi Tâm Đà La Ni)",
        sanskrit_or_pali: "Nīlakaṇṭha Dhāraṇī — Trì tụng tâm từ bi bình an",
        category: "chu",
        summary: "Thần chú đại bi của Đức Quán Thế Âm Bồ Tát gồm 84 câu, nuôi dưỡng lòng từ bi và sự che chở an lành.",
        estimated_minutes: 6,
        base_merit: 30,
        sort_order: 2,
        content: `Nam mô Đại Bi Hội Thượng Phật Bồ Tát. (3 lần)

Thiên thủ thiên nhãn vô ngại Đại Bi tâm Đà La Ni.

1. Nam mô hắc ra đát na đa ra dạ da.
2. Nam mô a rị da, bà lô yết đế thước bát ra da, Bồ Đề tát đỏa bà da, Ma ha tát đỏa bà da, Ma ha ca lô ni ca da.
3. Án, tát bàn ra phạt duệ, số đát na đát tỏa.
4. Nam mô tất kiết lật đỏa, y mông a rị da, bà lô kiết đế thất Phật ra lăng đà bà.
5. Nam mô na ra cẩn trì, hê rị ma ha bàn đa sa mế, tát bà a tha đậu du bằng, a thệ dựng, tát bà tát đa, na ma bà già, ma phạt đạt đậu, đát điệt tha.
6. Án, a bà lô hê, lô ca đế, ca ra đế, di hê rị, ma ha bồ đề tát đỏa, tát bà tát bà, ma ra ma ra, ma hê ma hê rị đà dựng, cu lô cu lô kiết mông, độ lô độ lô phạt xà da đế, ma ha phạt xà da đế, đà ra đà ra, địa rị ni, thất Phật ra da, dá ra dá ra.
7. Mạ mạ phạt ma ra, mục đế lệ, y hê y hê, thất na thất na, a ra sâm Phật ra xá lợi, phạt sa phạt sâm, Phật ra xá da.
8. Hô lô hô lô ma ra, hô lô hô lô hê rị, ta ra ta ra, tất rị tất rị, tô rô tô rô, bồ đề dạ bồ đề dạ, bồ đà dạ bồ đà dạ, di đế rị dạ, na ra cẩn trì, địa rị sắc ni na, ba dạ ma na, ta bà ha.
9. Tất đà dạ, ta bà ha. Ma ha tất đà dạ, ta bà ha. Tất đà du nghệ, thất bàn ra dạ, ta bà ha.
10. Na ra cẩn trì, ta bà ha. Ma ra na ra, ta bà ha. Tất ra tăng a mục khê da, ta bà ha.
11. Ta bà ma ha a tất đà dạ, ta bà ha. Giả kiết ra a tất đà dạ, ta bà ha. Ba đà ma yết tất đà dạ, ta bà ha.
12. Na ra cẩn trì bàn đà ra dạ, ta bà ha. Ma bà lị thắng yết ra dạ, ta bà ha.
13. Nam mô hắc ra đát na đa ra dạ da.
14. Nam mô a rị da, bà lô kiết đế, thước bàn ra dạ, ta bà ha.
15. Án, tất điện đô, mạn đa ra, bạt đà dạ, ta bà ha. (3 lần)`,
      },
      {
        id: "scr-kinh-tu-tam",
        slug: "kinh-tu-tam",
        title: "Kinh Từ Tâm (Kinh Thương Yêu)",
        sanskrit_or_pali: "Karaṇīya Mettā Sutta — Kinh Bộ Tiểu Tụng",
        category: "kinh",
        summary: "Lời Phật dạy về tâm từ bi rộng mở không bờ bến, sống hiền hòa, khiêm cung và an tịnh.",
        estimated_minutes: 4,
        base_merit: 20,
        sort_order: 3,
        content: `Người muốn đạt đến cảnh giới an bình tối thượng cần thực hành những điều thiện lành sau đây:

Hãy siêng năng, ngay thẳng và thật thà,
Biết nói lời nhu hòa, không kiêu mạn.
Biết sống tri túc, dễ nuôi, ít bận rộn,
Nếp sống giản dị, các căn lắng dịu,
Sáng suốt, khiêm cung và không tham luyến gia đình hay danh lợi.

Đừng làm bất cứ điều gì nhỏ nhặt đáng chê trách,
Mà người trí có thể quở trách được.

Nguyện cho mọi loài được an vui và hạnh phúc,
Nguyện cho tất cả chúng sanh được tâm tư an lạc.
Bất luận loài hữu tình nào: yếu đuối hay mạnh mẽ,
Dài, lớn, trung bình, ngắn, nhỏ hay thô,
Hữu hình hay vô hình, ở gần hay ở xa,
Đã sanh hay sắp sanh —
Nguyện cho tất cả đều được an lạc!

Đừng ai lừa dối ai, đừng khinh miệt bất cứ ai ở bất cứ nơi đâu.
Đừng vì giận hờn hay ác tâm mà mong cho người khác chịu khổ đau.

Như người mẹ hiền đem cả thân mạng che chở cho đứa con duy nhất của mình,
Cũng vậy, đối với tất cả chúng sanh, hãy mở rộng tâm từ vô lượng,
Trên khắp thế gian, hướng lên trên, hướng xuống dưới, tỏa khắp bốn phương,
Không ngăn ngại, không oán hờn, không thù địch.

Khi đi, khi đứng, khi ngồi hay khi nằm,
Bao lâu còn tỉnh thức, hãy an trú trong chánh niệm từ bi ấy.
Đó gọi là Phạm Trú — nếp sống cao quý ngay trong đời này.`,
      },
      {
        id: "scr-sam-hoi-hoi-huong",
        slug: "sam-hoi-hoi-huong",
        title: "Bài Sám Hối & Kệ Hồi Hướng Công Đức",
        sanskrit_or_pali: "Nghi thức tịnh tâm cuối ngày",
        category: "sam_hoi",
        summary: "Lời sám hối nhẹ nhàng chuyển hóa lỗi lầm trong ngày và hồi hướng công đức cho muôn loài.",
        estimated_minutes: 3,
        base_merit: 15,
        sort_order: 4,
        content: `— SÁM HỐI —
Đệ tử từ vô thủy kiếp đến nay,
Bởi tham, sân, si làm mê lầm tâm trí,
Từ thân, miệng, ý gây tạo bao lỗi lầm.
Nay đối trước Tam Bảo, chí thành sám hối:
Tội từ tâm khởi, đem tâm sám;
Tâm nếu diệt rồi, tội cũng tiêu.
Tội tiêu tâm diệt thảy đều không,
Ấy mới gọi là chân sám hối.

Nam mô Cầu Sám Hối Bồ Tát Ma Ha Tát. (3 lần)

— TỨ HOẰNG THỆ NGUYỆN —
Chúng sanh vô biên thệ nguyện độ,
Phiền não vô tận thệ nguyện đoạn,
Pháp môn vô lượng thệ nguyện học,
Phật đạo vô thượng thệ nguyện thành.

— HỒI HƯỚNG —
Nguyện đem công đức này,
Hướng về khắp tất cả,
Đệ tử và chúng sanh,
Đều trọn thành Phật đạo.`,
      },
    ];

    for (const s of scriptures) {
      insertScripture.run(
        s.id,
        s.slug,
        s.title,
        s.sanskrit_or_pali,
        s.category,
        s.summary,
        s.content,
        s.estimated_minutes,
        s.base_merit,
        s.sort_order,
        nowIso
      );
    }
  }

  const userCountRow = db.prepare("SELECT COUNT(*) as cnt FROM users").get() as { cnt: number };
  if (userCountRow.cnt === 0) {
    const todayParts = getVietnamDateParts();
    const todayInfo = getTodayLunarInfo();
    const todayKey = todayParts.dateKey;
    const yesterdayDate = new Date(Date.UTC(todayParts.year, todayParts.month - 1, todayParts.day) - 86400000);
    const yesterdayKey = `${yesterdayDate.getUTCFullYear()}-${String(yesterdayDate.getUTCMonth() + 1).padStart(2, "0")}-${String(yesterdayDate.getUTCDate()).padStart(2, "0")}`;
    const twoDaysAgoDate = new Date(Date.UTC(todayParts.year, todayParts.month - 1, todayParts.day) - 2 * 86400000);
    const twoDaysAgoKey = `${twoDaysAgoDate.getUTCFullYear()}-${String(twoDaysAgoDate.getUTCMonth() + 1).padStart(2, "0")}-${String(twoDaysAgoDate.getUTCDate()).padStart(2, "0")}`;

    const demoPassHash = hashPassword("channiem123");

    const insertUser = db.prepare(`
      INSERT INTO users (
        id, email, password_hash, dharma_name, avatar_color,
        total_merit, current_streak, longest_streak, last_practice_date, bio, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const demoUsers = [
      {
        id: "usr-demo-thienan",
        email: "thienan@tichphuoc.vn",
        dharma_name: "Thiện An",
        avatar_color: "#8D5B2D",
        total_merit: 345,
        current_streak: 6,
        longest_streak: 14,
        last_practice_date: todayKey,
        bio: "Thực hành 15 phút tĩnh tâm mỗi sáng và tụng Bát Nhã Tâm Kinh.",
      },
      {
        id: "usr-demo-tinhnhu",
        email: "tinhnhu@tichphuoc.vn",
        dharma_name: "Tịnh Như",
        avatar_color: "#B7791F",
        total_merit: 1680,
        current_streak: 21,
        longest_streak: 28,
        last_practice_date: todayKey,
        bio: "Giữ tâm an lạc giữa nhịp sống bận rộn.",
      },
      {
        id: "usr-demo-minhdung",
        email: "minhdung@tichphuoc.vn",
        dharma_name: "Minh Dũng",
        avatar_color: "#5D4037",
        total_merit: 890,
        current_streak: 12,
        longest_streak: 19,
        last_practice_date: todayKey,
        bio: "Lần 108 hạt mỗi tối trước khi ngủ.",
      },
      {
        id: "usr-demo-lienhoa",
        email: "lienhoa@tichphuoc.vn",
        dharma_name: "Liên Hoa",
        avatar_color: "#9C5700",
        total_merit: 3180,
        current_streak: 34,
        longest_streak: 42,
        last_practice_date: todayKey,
        bio: "Nguyện đem công đức lành hồi hướng cho gia đình bình an.",
      },
      {
        id: "usr-demo-anlac",
        email: "anlac@tichphuoc.vn",
        dharma_name: "An Lạc",
        avatar_color: "#795548",
        total_merit: 215,
        current_streak: 4,
        longest_streak: 9,
        last_practice_date: yesterdayKey,
        bio: "Từng bước quay về với hơi thở chánh niệm.",
      },
      {
        id: "usr-demo-huekhai",
        email: "huekhai@tichphuoc.vn",
        dharma_name: "Huệ Khải",
        avatar_color: "#6D4C41",
        total_merit: 520,
        current_streak: 8,
        longest_streak: 15,
        last_practice_date: yesterdayKey,
        bio: "Trì Chú Đại Bi và ngồi thiền buổi sớm.",
      },
    ];

    for (const u of demoUsers) {
      insertUser.run(
        u.id,
        u.email,
        demoPassHash,
        u.dharma_name,
        u.avatar_color,
        u.total_merit,
        u.current_streak,
        u.longest_streak,
        u.last_practice_date,
        u.bio,
        nowIso
      );
    }

    const insertLog = db.prepare(`
      INSERT INTO practice_logs (
        id, user_id, practice_type, scripture_id, title,
        duration_seconds, bead_count, base_points, multiplier, streak_bonus,
        points_earned, lunar_date_label, is_auspicious_day, auspicious_reason,
        dedication_note, practiced_date, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const seedLogs = [
      {
        id: "log-seed-1",
        user_id: "usr-demo-thienan",
        practice_type: "scripture",
        scripture_id: "scr-bat-nha-tam-kinh",
        title: "Tụng Bát Nhã Ba La Mật Đa Tâm Kinh",
        duration_seconds: 260,
        bead_count: 0,
        base_points: 20,
        multiplier: todayInfo.multiplier,
        streak_bonus: 30,
        points_earned: 20 * todayInfo.multiplier + 30,
        practiced_date: todayKey,
        dedication_note: "Nguyện cầu thân tâm an lạc, gia đình bình yên.",
      },
      {
        id: "log-seed-2",
        user_id: "usr-demo-thienan",
        practice_type: "meditation",
        scripture_id: null,
        title: "Thiền định 15 phút",
        duration_seconds: 900,
        bead_count: 0,
        base_points: 35,
        multiplier: 1,
        streak_bonus: 25,
        points_earned: 60,
        practiced_date: yesterdayKey,
        dedication_note: "An trú trong hơi thở nhẹ nhàng.",
      },
      {
        id: "log-seed-3",
        user_id: "usr-demo-thienan",
        practice_type: "mala",
        scripture_id: null,
        title: "Lần tràng hạt (108 hạt)",
        duration_seconds: 210,
        bead_count: 108,
        base_points: 15,
        multiplier: 1,
        streak_bonus: 20,
        points_earned: 35,
        practiced_date: twoDaysAgoKey,
        dedication_note: "",
      },
      {
        id: "log-seed-4",
        user_id: "usr-demo-lienhoa",
        practice_type: "scripture",
        scripture_id: "scr-chu-dai-bi",
        title: "Trì Chú Đại Bi",
        duration_seconds: 420,
        bead_count: 0,
        base_points: 30,
        multiplier: todayInfo.multiplier,
        streak_bonus: 35,
        points_earned: 30 * todayInfo.multiplier + 35,
        practiced_date: todayKey,
        dedication_note: "Hồi hướng bình an cho muôn loài.",
      },
      {
        id: "log-seed-5",
        user_id: "usr-demo-tinhnhu",
        practice_type: "meditation",
        scripture_id: null,
        title: "Thiền định 30 phút",
        duration_seconds: 1800,
        bead_count: 0,
        base_points: 65,
        multiplier: todayInfo.multiplier,
        streak_bonus: 35,
        points_earned: 65 * todayInfo.multiplier + 35,
        practiced_date: todayKey,
        dedication_note: "",
      },
      {
        id: "log-seed-6",
        user_id: "usr-demo-minhdung",
        practice_type: "mala",
        scripture_id: null,
        title: "Lần tràng hạt (108 hạt)",
        duration_seconds: 300,
        bead_count: 108,
        base_points: 15,
        multiplier: todayInfo.multiplier,
        streak_bonus: 35,
        points_earned: 15 * todayInfo.multiplier + 35,
        practiced_date: todayKey,
        dedication_note: "",
      },
      {
        id: "log-seed-7",
        user_id: "usr-demo-huekhai",
        practice_type: "scripture",
        scripture_id: "scr-kinh-tu-tam",
        title: "Tụng Kinh Từ Tâm",
        duration_seconds: 240,
        bead_count: 0,
        base_points: 20,
        multiplier: 1,
        streak_bonus: 35,
        points_earned: 55,
        practiced_date: yesterdayKey,
        dedication_note: "",
      },
      {
        id: "log-seed-8",
        user_id: "usr-demo-anlac",
        practice_type: "meditation",
        scripture_id: null,
        title: "Thiền định 10 phút",
        duration_seconds: 600,
        bead_count: 0,
        base_points: 25,
        multiplier: 1,
        streak_bonus: 20,
        points_earned: 45,
        practiced_date: yesterdayKey,
        dedication_note: "",
      },
    ];

    for (const l of seedLogs) {
      insertLog.run(
        l.id,
        l.user_id,
        l.practice_type,
        l.scripture_id,
        l.title,
        l.duration_seconds,
        l.bead_count,
        l.base_points,
        l.multiplier,
        l.streak_bonus,
        l.points_earned,
        todayInfo.lunarLabel,
        todayInfo.isAuspiciousDay ? 1 : 0,
        todayInfo.multiplierReason ?? "",
        l.dedication_note,
        l.practiced_date,
        nowIso
      );
    }
  }
}

export function getDb(): DatabaseSync {
  if (!globalThis.__tichphuocDb) {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const db = new DatabaseSync(DB_PATH);
    createSchema(db);
    seedInitialData(db);
    globalThis.__tichphuocDb = db;
  }
  return globalThis.__tichphuocDb;
}
