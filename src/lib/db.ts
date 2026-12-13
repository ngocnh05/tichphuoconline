import { DatabaseSync } from "node:sqlite";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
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
  view_count: number;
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

export interface HistoryArticleRow {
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

const DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "tichphuoconline-data")
  : path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "tichphuoc.db");

declare global {
  var __tichphuocDb: DatabaseSync | undefined;
  var __tichphuocDbVersion: number | undefined;
}

const DB_SCHEMA_VERSION = 2;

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
      view_count INTEGER NOT NULL DEFAULT 0,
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

    CREATE TABLE IF NOT EXISTS history_articles (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      era_label TEXT NOT NULL DEFAULT '',
      summary TEXT NOT NULL,
      content TEXT NOT NULL,
      image_url TEXT NOT NULL DEFAULT '/images/ommani/buddhist-teachings.jpg',
      source_ref TEXT NOT NULL DEFAULT '',
      is_user_created INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 100,
      created_at TEXT NOT NULL
    );
  `);

  const scriptureCols = db.prepare("PRAGMA table_info(scriptures)").all() as { name: string }[];
  if (!scriptureCols.some((c) => c.name === "view_count")) {
    db.exec("ALTER TABLE scriptures ADD COLUMN view_count INTEGER NOT NULL DEFAULT 0");
  }
}

function seedInitialData(db: DatabaseSync): void {
  const nowIso = new Date().toISOString();

  {
    const insertScripture = db.prepare(`
      INSERT OR IGNORE INTO scriptures (
        id, slug, title, sanskrit_or_pali, category, summary, content,
        estimated_minutes, base_merit, view_count, sort_order, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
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
        view_count: 1428,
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
        view_count: 1892,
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
        view_count: 964,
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
        view_count: 1156,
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
      {
        id: "scr-luc-tu-dai-minh",
        slug: "luc-tu-dai-minh-chan-ngon",
        title: "Lục Tự Đại Minh Chân Ngôn (Om Mani Padme Hum)",
        sanskrit_or_pali: "Oṃ Maṇi Padme Hūṃ — Tâm chú Đức Quán Thế Âm",
        category: "chu",
        summary: "Sáu chữ chân ngôn vi diệu khai mở lòng từ bi thanh tịnh, xua tan phiền não và nuôi lớn tâm Bồ Đề.",
        estimated_minutes: 3,
        base_merit: 15,
        view_count: 2145,
        sort_order: 5,
        content: `Nam mô Đại Từ Đại Bi Cứu Khổ Cứu Nạn Quán Thế Âm Bồ Tát. (3 lần)

Án Ma Ni Bát Di Hồng.
(Oṃ Maṇi Padme Hūṃ)

Quán tưởng đóa sen báu nở rộ giữa tâm, từng tiếng niệm vang lên nhẹ nhàng, thanh tịnh:
- Án (Oṃ): Thanh tịnh thân, khẩu, ý.
- Ma Ni (Maṇi): Viên ngọc như ý của lòng từ bi.
- Bát Di (Padme): Đóa hoa sen thanh khiết của trí tuệ.
- Hồng (Hūṃ): Sự hợp nhất bất khả phân giữa từ bi và trí tuệ.

Trì tụng nhất tâm 21 biến, 54 biến hoặc 108 biến:
Án Ma Ni Bát Di Hồng...
Án Ma Ni Bát Di Hồng...
Án Ma Ni Bát Di Hồng...`,
      },
      {
        id: "scr-chu-chuan-de",
        slug: "than-chu-chuan-de",
        title: "Thần Chú Chuẩn Đề (Thất Câu Chi Phật Mẫu)",
        sanskrit_or_pali: "Cundī Dhāraṇī — Trì tụng thanh tịnh tâm ý",
        category: "chu",
        summary: "Thần chú giúp hành giả giữ tâm thanh tịnh, tăng trưởng phước trí và vượt qua chướng duyên trên đường tu.",
        estimated_minutes: 4,
        base_merit: 20,
        view_count: 1084,
        sort_order: 6,
        content: `Khể thủ quy y Tô Tất Đế,
Đầu diện đảnh lễ Thất Câu Chi.
Ngã kim xưng tán Đại Chuẩn Đề,
Duy nguyện từ bi thùy gia hộ.

Nam mô Tát Đa Nẫm, Tam Miệu Tam Bồ Đà, Câu Chi Nẫm, Đát Điệt Tha:
Án, Chiết Lệ Chủ Lệ, Chuẩn Đề Ta Bà Ha. (21 lần)

— KỆ TÁN THÁN —
Chuẩn Đề công đức tụ,
Tịch tịnh tâm thường tụng.
Nhất thiết chư đại nạn,
Vô năng xâm thị nhơn.
Thiên thượng cập nhân gian,
Thọ phước như Phật đẳng.
Ngộ thử như ý châu,
Định hoạch vô đẳng đẳng.`,
      },
      {
        id: "scr-chu-vang-sanh",
        slug: "than-chu-vang-sanh",
        title: "Vãng Sanh Tịnh Độ Thần Chú",
        sanskrit_or_pali: "Sukhāvatīvyūha Dhāraṇī — Bạt Nhất Thiết Nghiệp Chướng",
        category: "chu",
        summary: "Thần chú cầu nguyện tiêu trừ nghiệp chướng, tâm an định hướng về cõi Tịnh Độ an lành.",
        estimated_minutes: 3,
        base_merit: 15,
        view_count: 932,
        sort_order: 7,
        content: `Nam mô A Di Đà Bà Dạ,
Đa Tha Già Đa Dạ,
Đa Địa Dạ Tha.
A Di Rị Đô Bà Tỳ,
A Di Rị Đa Tất Đam Bà Tỳ,
A Di Rị Đa Tỳ Ca Lan Đế,
A Di Rị Đa Tỳ Ca Lan Đa,
Già Di Nị Già Già Na,
Chỉ Đa Ca Lệ Ta Bà Ha. (7 lần hoặc 21 lần)

Nam mô Tây Phương Cực Lạc Thế Giới Đại Từ Đại Bi A Di Đà Phật.`,
      },
      {
        id: "scr-kinh-pho-mon",
        slug: "kinh-pho-mon-trich",
        title: "Kinh Phổ Môn (Phẩm Quán Thế Âm Bồ Tát — Trích yếu)",
        sanskrit_or_pali: "Saddharmapuṇḍarīka Sūtra — Kinh Diệu Pháp Liên Hoa",
        category: "kinh",
        summary: "Nói về hạnh nguyện lắng nghe tiếng khổ của Đức Quán Thế Âm Bồ Tát, ứng hiện tùy duyên cứu độ chúng sanh.",
        estimated_minutes: 7,
        base_merit: 30,
        view_count: 1570,
        sort_order: 8,
        content: `Lúc bấy giờ, Ngài Vô Tận Ý Bồ Tát liền từ chỗ ngồi đứng dậy, trịch áo vai bên hữu, chắp tay hướng về Phật mà thưa rằng:
"Bạch Thế Tôn! Quán Thế Âm Bồ Tát do nhân duyên gì mà tên là Quán Thế Âm?"

Phật bảo Ngài Vô Tận Ý:
"Thiện nam tử! Nếu có vô lượng trăm nghìn muôn ức chúng sanh chịu các khổ não, nghe danh hiệu Quán Thế Âm Bồ Tát, một lòng xưng danh, Quán Thế Âm Bồ Tát tức thì xem xét tiếng xưng niệm đó, đều được giải thoát.

Nếu có người trì danh hiệu Quán Thế Âm Bồ Tát này, dầu vào trong lửa lớn, lửa chẳng cháy được, nhờ sức uy thần của Bồ Tát vậy.
Nếu bị nước lớn làm trôi, xưng danh hiệu Bồ Tát thì liền gặp chỗ cạn.

Nếu có chúng sanh nhiều lòng dâm dục, thường cung kính niệm Quán Thế Âm Bồ Tát, liền được ly dục.
Nếu người nhiều giận hờn, thường cung kính niệm Quán Thế Âm Bồ Tát, liền được lìa sân.
Nếu người nhiều ngu si, thường cung kính niệm Quán Thế Âm Bồ Tát, liền được lìa si.

Vô Tận Ý! Quán Thế Âm Bồ Tát có sức uy thần lớn như thế, nhiều sự lợi ích. Cho nên chúng sanh thường phải một lòng tưởng nhớ."

Nam mô Đại Bi Quán Thế Âm Bồ Tát. (3 lần)`,
      },
      {
        id: "scr-kinh-duoc-su",
        slug: "kinh-duoc-su-tam-chu",
        title: "Kinh Dược Sư & Tâm Chú Dược Sư Lưu Ly Quang Phật",
        sanskrit_or_pali: "Bhaiṣajyaguru — Cầu nguyện thân tâm an khang, tiêu tai giải nạn",
        category: "kinh",
        summary: "Niệm danh hiệu và tâm chú Đức Phật Dược Sư Lưu Ly Quang Như Lai, cầu sức khỏe, bình an và sáng suốt.",
        estimated_minutes: 5,
        base_merit: 25,
        view_count: 1310,
        sort_order: 9,
        content: `Nam mô Đông Phương Giáo Chủ Tiêu Tai Diên Thọ Dược Sư Lưu Ly Quang Vương Phật. (3 lần)

— MƯỜI HAI ĐẠI NGUYỆN (TÓM LƯỢC) —
Nguyện thân tâm sáng suốt như ngọc lưu ly,
Không còn bệnh khổ, không còn thiếu thốn,
Ai nấy đều an trụ trong chánh kiến, giữ gìn giới hạnh,
Xa lìa các điều ác, trọn vẹn đạo Bồ Đề.

— DƯỢC SƯ QUÁN ĐẢNH CHÂN NGÔN —
Nam mô Bạc Già Phạt Đế, Bệ Sát Xã, Lũ Rô Thích Lưu Ly, Bát Lạt Bà, Hát Ra Xà Dạ, Đát Tha Yết Đa Da, A Ra Hát Đế, Tam Miệu Tam Bột Đà Dạ. Đát Điệt Tha:
Án, Bệ Sát Thệ, Bệ Sát Thệ, Bệ Sát Xã, Tam Một Yết Đế Ta Bà Ha. (7 lần hoặc 21 lần)

Nguyện cho tất cả bệnh khổ đều tiêu trừ, thân tâm thường an lạc.`,
      },
      {
        id: "scr-kinh-a-di-da",
        slug: "kinh-a-di-da-trich",
        title: "Kinh A Di Đà (Trích yếu Tịnh Độ)",
        sanskrit_or_pali: "Sukhāvatīvyūha Sūtra — Niệm Phật giữ tâm nhất niệm",
        category: "kinh",
        summary: "Mô tả cảnh giới Cực Lạc thanh tịnh và pháp môn niệm Phật nhất tâm bất loạn.",
        estimated_minutes: 6,
        base_merit: 25,
        view_count: 1190,
        sort_order: 10,
        content: `Như thị ngã văn. Nhất thời Phật tại Xá Vệ Quốc, Kỳ Thọ Cấp Cô Độc Viên...

Xá Lợi Phất! Cõi nước Cực Lạc kia có ao bảy báu, nước tám công đức tràn đầy trong ao, đáy ao thuần dùng cát vàng trải đất. Trên bốn bờ ao có thềm đường bằng vàng, bạc, lưu ly, pha lê hợp thành; trên có lầu gác cũng đều trang nghiêm bằng vàng, bạc, lưu ly, pha lê, xa cừ, xích châu, mã não.

Trong ao có hoa sen lớn bằng bánh xe: sắc xanh ánh sáng xanh, sắc vàng ánh sáng vàng, sắc đỏ ánh sáng đỏ, sắc trắng ánh sáng trắng, vi diệu thơm sạch.

Xá Lợi Phất! Chúng sanh nghe nói cõi ấy, nên phải phát nguyện sanh về cõi nước kia. Vì cớ sao? Đặng cùng với các bậc Thượng Thiện Nhân đồng hội một chỗ.

Chẳng phải ít thiện căn phước đức nhân duyên mà được sanh về cõi kia đâu. Nếu có thiện nam tử, thiện nữ nhân nào nghe nói Đức A Di Đà Phật, chấp trì danh hiệu hoặc một ngày, hai ngày... đến bảy ngày, một lòng không loạn, tâm không điên đảo, liền được vãng sanh cõi nước Cực Lạc.

Nam mô A Di Đà Phật. (10 lần)`,
      },
      {
        id: "scr-sam-hoi-luc-can",
        slug: "sam-hoi-luc-can",
        title: "Bài Sám Hối Sáu Căn (Lục Căn Sám Hối)",
        sanskrit_or_pali: "Thanh tịnh hóa mắt, tai, mũi, lưỡi, thân, ý",
        category: "sam_hoi",
        summary: "Quán chiếu và sám hối những lỗi lầm phát sinh từ sáu giác quan trong đời sống hàng ngày.",
        estimated_minutes: 4,
        base_merit: 20,
        view_count: 874,
        sort_order: 11,
        content: `Đệ tử chúng con, từ bao đời kiếp đến nay, vì vô minh che lấp nên sáu căn thường chạy theo trần cảnh:

1. Mắt (Nhãn căn): Hay nhìn điều sai trái, khởi tâm tham đắm, ganh ghét. Nay xin phát nguyện nhìn đời bằng ánh mắt từ bi và thấu hiểu.
2. Tai (Nhĩ căn): Hay nghe lời thị phi, dễ nổi sân hận khi nghe lời nghịch ý. Nay xin lắng nghe với tâm bình tĩnh và bao dung.
3. Mũi (Tỷ căn): Hay đắm nhiễm hương thơm, phân biệt hơn thua. Nay xin giữ hơi thở chánh niệm nhẹ nhàng.
4. Lưỡi (Thiệt căn): Hay nói lời dối trá, chia rẽ, nóng nảy, làm tổn thương người khác. Nay xin nói lời chân thật, ái ngữ và hòa hợp.
5. Thân (Thân căn): Hay sát sanh, trộm cắp, buông lung. Nay xin giữ thân đoan chánh, làm việc thiện lành giúp đời.
6. Ý (Ý căn): Hay khởi niệm tham, sân, si, nghi ngờ, cố chấp. Nay xin quay về soi sáng tự tâm, nuôi dưỡng chánh niệm.

Nam mô Cầu Sám Hối Bồ Tát Ma Ha Tát. (3 lần)`,
      },
      {
        id: "scr-ke-tu-vo-luong-tam",
        slug: "ke-tu-vo-luong-tam",
        title: "Kệ Tứ Vô Lượng Tâm & Thực Tập Hằng Ngày",
        sanskrit_or_pali: "Từ – Bi – Hỷ – Xả",
        category: "ke",
        summary: "Những bài kệ ngắn gọn giúp nuôi dưỡng bốn tâm rộng lớn: Từ, Bi, Hỷ, Xả trong sinh hoạt mỗi ngày.",
        estimated_minutes: 3,
        base_merit: 15,
        view_count: 1025,
        sort_order: 12,
        content: `— KỆ TỨ VÔ LƯỢNG TÂM —
Nguyện cho lòng Từ rộng mở, mang niềm vui đến cho mọi loài.
Nguyện cho lòng Bi sâu sắc, góp phần vơi bớt khổ đau cho đời.
Nguyện cho lòng Hỷ trong sáng, biết vui cùng niềm vui của người khác.
Nguyện cho tâm Xả thênh thang, không vướng mắc yêu ghét, hơn thua.

— KỆ THỨC DẬY BUỔI SÁNG —
Thức dậy miệng mỉm cười,
Hăm bốn giờ tinh khôi.
Xin nguyện sống trọn vẹn,
Mắt thương nhìn cuộc đời.

— KỆ HÍT THỞ CHÁNH NIỆM —
Thở vào, tâm tĩnh lặng.
Thở ra, miệng mỉm cười.
An trú trong hiện tại,
Giờ phút đẹp tuyệt vời.`,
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
        s.view_count,
        s.sort_order,
        nowIso
      );
      db.prepare("UPDATE scriptures SET view_count = ? WHERE id = ? AND COALESCE(view_count, 0) = 0").run(
        s.view_count,
        s.id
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

  const insertHistory = db.prepare(`
    INSERT OR IGNORE INTO history_articles (
      id, title, era_label, summary, content, image_url, source_ref, is_user_created, sort_order, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
  `);

  const historySeeds = [
    {
      id: "hist-nguon-goc-an-do",
      title: "Nguồn gốc ra đời của Phật giáo tại Ấn Độ cổ đại",
      era_label: "Thế kỷ VI TCN · Ấn Độ",
      summary: "Hành trình Thái tử Tất Đạt Đa rời hoàng cung tìm đạo giải thoát, thành đạo dưới cội Bồ Đề và khai sáng Đạo Phật.",
      image_url: "/images/dashboard-buddha-lotus.jpg",
      source_ref: "Tham khảo: yentutunglam.com.vn/nguon-goc-cua-phat-giao",
      sort_order: 1,
      content: `Phật giáo ra đời cách đây hơn 2.500 năm tại vùng Bắc Ấn Độ cổ đại (nay thuộc vùng biên giới Nepal – Ấn Độ), gắn liền với cuộc đời và hành trình giác ngộ của Đức Phật Thích Ca Mâu Ni (tên thế tục là Thái tử Siddhartha Gautama – Tất Đạt Đa).

Sinh ra trong hoàng tộc dòng họ Thích-ca tại thành Ca-tỳ-la-vệ, Ngài sống trong cảnh nhung lụa nhưng sớm trăn trở trước bốn nỗi khổ lớn của kiếp người: Sinh, Lão, Bệnh, Tử. Năm 29 tuổi, Thái tử quyết định xuất gia tầm đạo để tìm con đường giải thoát khổ đau cho tự thân và muôn loài.

Sau 6 năm tu tập khổ hạnh và thiền định sâu sắc, vào đêm trăng tròn tháng Tư âm lịch dưới cội cây Bồ Đề tại Bồ Đề Đạo Tràng (Bodh Gaya), Ngài chứng đắc Vô Thượng Chánh Đẳng Chánh Giác, trở thành Đức Phật – Đấng Giác Ngộ.

Từ bài pháp đầu tiên tại Vườn Lộc Uyển (Tứ Diệu Đế và Bát Chánh Đạo), Đức Phật dành suốt 45 năm đi khắp lưu vực sông Hằng hoằng dương Chánh pháp, đặt nền móng cho một tôn giáo của trí tuệ, từ bi và bình đẳng lan tỏa khắp châu Á và thế giới.`,
    },
    {
      id: "hist-du-nhap-viet-nam",
      title: "Phật giáo truyền vào Việt Nam từ bao giờ? Dấu ấn Luy Lâu – Giao Châu",
      era_label: "Đầu Công nguyên · Giao Châu",
      summary: "Theo các sử liệu cổ, Phật giáo đến Việt Nam từ rất sớm vào đầu Công nguyên qua đường biển từ Ấn Độ, hình thành trung tâm Luy Lâu sầm uất.",
      image_url: "/images/ommani/img-3.jpg",
      source_ref: "Tham khảo: giacngo.vn (Phật giáo truyền vào nước ta từ lúc nào)",
      sort_order: 2,
      content: `Theo các tư liệu lịch sử và nghiên cứu của Giáo hội Phật giáo Việt Nam (đặc biệt được dẫn trong Thiền uyển tập anh và các công trình đăng trên Giác Ngộ Online), Phật giáo truyền vào Việt Nam rất sớm, ngay từ khoảng đầu Công nguyên (thế kỷ I – II).

Do nằm trên tuyến giao thương hàng hải quan trọng nối liền Ấn Độ và Trung Hoa, các thương nhân và nhà sư Ấn Độ (như Ma-ha-kỳ-vực, Khương Tăng Hội, Chi Cương Lương...) đã mang Đạo Phật đến vùng đất Giao Châu (Bắc Bộ ngày nay) trước cả khi Phật giáo phát triển mạnh ở vùng Lạc Dương (Trung Quốc).

Trung tâm Phật giáo Luy Lâu (thuộc Thuận Thành, Bắc Ninh ngày nay) sớm trở thành một trong ba trung tâm Phật giáo lớn nhất thời bấy giờ cùng với Lạc Dương và Bành Thành. Tại đây, hàng chục ngôi chùa được dựng lên, hàng trăm vị tăng sĩ tu học, và nhiều bộ kinh điển chữ Hán đầu tiên cũng được phiên dịch hoặc chú giải tại Giao Châu (như tác phẩm Lý Hoặc Luận của Mâu Bác).

Nhờ tinh thần từ bi, hòa bình và dung hợp, Phật giáo nhanh chóng hòa quyện với tín ngưỡng dân gian Việt Nam (như tín ngưỡng Tứ Pháp: Pháp Vân, Pháp Vũ, Pháp Lôi, Pháp Điện) và gắn bó sâu sắc với đời sống tinh thần người Việt.`,
    },
    {
      id: "hist-ly-tran-truc-lam",
      title: "Thời đại Hoàng kim Lý – Trần & Thiền phái Trúc Lâm Yên Tử",
      era_label: "Thế kỷ XI – XIV · Đại Việt",
      summary: "Phật giáo trở thành quốc giáo dưới triều Lý – Trần, đỉnh cao là Thiền phái Trúc Lâm Yên Tử do Phật hoàng Trần Nhân Tông sáng lập.",
      image_url: "/images/ommani/img-8.jpg",
      source_ref: "Tham khảo: yentutunglam.com.vn",
      sort_order: 3,
      content: `Bước vào kỷ nguyên độc lập tự chủ, đặc biệt dưới hai triều đại nhà Lý (1009–1225) và nhà Trần (1225–1400), Phật giáo Việt Nam bước vào thời kỳ phát triển rực rỡ nhất, đóng vai trò trụ cột tư tưởng, văn hóa và giáo dục của quốc gia Đại Việt.

Nhiều vị cao tăng uyên bác như Thiền sư Vạn Hạnh, Thiền sư Không Lộ, Từ Đạo Hạnh... không chỉ là bậc thầy tâm linh mà còn là cố vấn giúp vua trị quốc an dân. Hàng loạt công trình kiến trúc nổi tiếng như Chùa Một Cột, Chùa Dâu, Tháp Báo Thiên, Chùa Phổ Minh được xây dựng.

Đỉnh cao của bản sắc Phật giáo Việt Nam là sự ra đời của Thiền phái Trúc Lâm Yên Tử vào cuối thế kỷ XIII, do Phật hoàng Trần Nhân Tông (vị vua anh minh hai lần lãnh đạo quân dân đánh thắng giặc Nguyên Mông) sáng lập sau khi nhường ngôi lên núi Yên Tử tu hành.

Với tư tưởng "Cư trần lạc đạo" (Sống giữa đời vẫn vui với Đạo), Thiền phái Trúc Lâm thống nhất các dòng thiền đương thời, kết hợp hài hòa giữa tu tập giải thoát với tinh thần yêu nước, nhập thế phụng sự dân tộc.`,
    },
    {
      id: "hist-le-nguyen-chan-hung",
      title: "Từ thời Lê – Nguyễn đến Phong trào Chấn hưng Phật giáo",
      era_label: "Thế kỷ XV – XX",
      summary: "Phật giáo đi vào đời sống làng xã, hòa quyện Tam giáo đồng nguyên và chuyển mình mạnh mẽ trong thế kỷ XX.",
      image_url: "/images/ommani/buddhist-teachings.jpg",
      source_ref: "Tổng hợp lịch sử Phật giáo Việt Nam",
      sort_order: 4,
      content: `Từ thế kỷ XV (triều Hậu Lê), dù Nho giáo giữ vai trò chủ đạo trong khoa cử và hành chính, Phật giáo vẫn bám rễ sâu bền trong lòng dân gian với câu ca quen thuộc: "Đất vua, chùa làng, phong cảnh Bụt". Nhiều dòng thiền mới như Lâm Tế, Tào Động truyền vào Đàng Trong và Đàng Ngoài, tạo nên hệ thống chùa chiền khắp ba miền Bắc – Trung – Nam.

Sang đầu thế kỷ XX (thập niên 1920–1940), trước bối cảnh đất nước thuộc địa và sự suy giảm về tổ chức, Phong trào Chấn hưng Phật giáo nổ ra sôi nổi ở cả ba kỳ nhằm thống nhất giáo hội, mở trường Phật học, dịch kinh sách ra chữ Quốc ngữ và đào tạo tăng tài.

Trong giai đoạn đấu tranh giành độc lập và thống nhất đất nước, Phật giáo Việt Nam tiếp tục đồng hành cùng dân tộc, nổi bật với tinh thần vị pháp thiêu thân của Bồ tát Thích Quảng Đức năm 1963 vì hòa bình và tự do tín ngưỡng.`,
    },
    {
      id: "hist-hien-dai",
      title: "Phật giáo Việt Nam từ 1981 đến nay: Đạo pháp – Dân tộc",
      era_label: "1981 – Hiện nay",
      summary: "Sự thành lập Giáo hội Phật giáo Việt Nam thống nhất và bước chuyển mình hoằng pháp, từ thiện, chánh niệm trong thời đại số.",
      image_url: "/images/practice-banner.jpg",
      source_ref: "Tham khảo: giacngo.vn",
      sort_order: 5,
      content: `Ngày 07/11/1981, tại Chùa Quán Sứ (Hà Nội), Hội nghị đại biểu thống nhất Phật giáo Việt Nam đã long trọng thành lập Giáo hội Phật giáo Việt Nam (GHPGVN), quy tụ 9 hệ phái và tổ chức Phật giáo trên cả nước dưới phương châm: "Đạo pháp – Dân tộc – Chủ nghĩa xã hội".

Từ đó đến nay, Phật giáo Việt Nam không ngừng mở rộng các hoạt động giáo dục Phật học (với 4 Học viện Phật giáo tại Hà Nội, Huế, TP.HCM và Cần Thơ), an sinh xã hội, cứu trợ thiên tai, bảo vệ môi trường và giao lưu Phật giáo quốc tế (nhiều lần đăng cai Đại lễ Vesak Liên Hợp Quốc).

Trong nhịp sống hiện đại ngày nay, tinh thần thực hành chánh niệm, nghe pháp thoại, tụng kinh và thiền định trực tuyến ngày càng gần gũi với giới trẻ, giúp mỗi người tìm lại sự bình an nội tâm giữa bộn bề công việc.`,
    },
  ];

  for (const h of historySeeds) {
    insertHistory.run(
      h.id,
      h.title,
      h.era_label,
      h.summary,
      h.content,
      h.image_url,
      h.source_ref,
      h.sort_order,
      nowIso
    );
  }
}

export function getDb(): DatabaseSync {
  if (!globalThis.__tichphuocDb) {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      globalThis.__tichphuocDb = new DatabaseSync(DB_PATH);
    } catch {
      globalThis.__tichphuocDb = new DatabaseSync(":memory:");
    }
  }
  if (globalThis.__tichphuocDbVersion !== DB_SCHEMA_VERSION) {
    createSchema(globalThis.__tichphuocDb);
    seedInitialData(globalThis.__tichphuocDb);
    globalThis.__tichphuocDbVersion = DB_SCHEMA_VERSION;
  }
  return globalThis.__tichphuocDb;
}
