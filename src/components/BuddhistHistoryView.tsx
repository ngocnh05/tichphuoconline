"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  Award,
  BookOpen,
  ExternalLink,
  ImagePlus,
  Landmark,
  Plus,
  Sparkles,
  Upload,
} from "lucide-react";
import type { HistoryArticleItem } from "@/types/app";

interface BuddhistHistoryViewProps {
  initialArticles: HistoryArticleItem[];
}

const SUPREME_BUDDHAS_BODHISATTVAS = [
  {
    name: "Đức Phật Thích Ca Mâu Ni",
    sanskrit: "Śākyamuni Buddha",
    role: "Giáo chủ cõi Ta Bà · Đấng Khai Sáng Đạo Phật",
    image: "/images/buddhas/thich-ca-mau-ni.jpg",
  },
  {
    name: "Đức Phật A Di Đà",
    sanskrit: "Amitābha Buddha",
    role: "Giáo chủ cõi Tây Phương Cực Lạc · Vô Lượng Quang",
    image: "/images/buddhas/a-di-da.jpg",
  },
  {
    name: "Đức Phật Dược Sư Lưu Ly Quang",
    sanskrit: "Bhaiṣajyaguru Buddha",
    role: "Giáo chủ Đông Phương · Tiêu Tai Diên Thọ",
    image: "/images/buddhas/duoc-su.jpg",
  },
  {
    name: "Đức Phật Di Lặc",
    sanskrit: "Maitreya Buddha",
    role: "Vị Phật Tương Lai · Biểu tượng Hoan Hỷ & Bao Dung",
    image: "/images/buddhas/di-lac.jpg",
  },
  {
    name: "Đức Phật Tỳ Lô Giá Na",
    sanskrit: "Vairocana Buddha",
    role: "Pháp Thân Thanh Tịnh · Ánh Sáng Trí Tuệ Phổ Chiếu",
    image: "/images/buddhas/ty-lo-gia-na.jpg",
  },
  {
    name: "Bồ Tát Quán Thế Âm",
    sanskrit: "Avalokiteśvara Bodhisattva",
    role: "Đại Từ Đại Bi · Lắng Nghe Tiếng Khổ Chúng Sanh",
    image: "/images/buddhas/quan-the-am.jpg",
  },
  {
    name: "Bồ Tát Đại Thế Chí",
    sanskrit: "Mahāsthāmaprāpta Bodhisattva",
    role: "Trí Tuệ Quang Minh · Thị Hiện Cùng Đức A Di Đà",
    image: "/images/buddhas/dai-the-chi.jpg",
  },
  {
    name: "Bồ Tát Văn Thù Sư Lợi",
    sanskrit: "Mañjuśrī Bodhisattva",
    role: "Đại Trí · Bậc Thượng Thủ Trí Tuệ Trong Chư Bồ Tát",
    image: "/images/buddhas/van-thu-su-loi.jpg",
  },
  {
    name: "Bồ Tát Phổ Hiền",
    sanskrit: "Samantabhadra Bodhisattva",
    role: "Đại Hạnh · Mười Hạnh Nguyện Rộng Lớn",
    image: "/images/buddhas/pho-hien.jpg",
  },
  {
    name: "Bồ Tát Địa Tạng Vương",
    sanskrit: "Kṣitigarbha Bodhisattva",
    role: "Đại Nguyện · Cứu Độ Khổ Đau Nơi U Minh",
    image: "/images/buddhas/dia-tang-vuong.jpg",
  },
  {
    name: "Phật Mẫu Chuẩn Đề",
    sanskrit: "Cundī Bodhisattva",
    role: "Thanh Tịnh Tâm Ý · Hộ Trì Hành Giả Tu Tập",
    image: "/images/buddhas/phat-mau-chuan-de.jpg",
  },
];

const RANK_GUIDES = [
  {
    group: "1. Giới phẩm Xuất gia (Thứ tự thọ giới)",
    steps: [
      {
        title: "Sa-di (Nam) / Sa-di-ni (Nữ)",
        desc: "Bậc xuất gia tập sự, thọ 10 giới căn bản, học oai nghi và kinh luật trước khi thọ Đại giới.",
      },
      {
        title: "Thức-xoa-ma-na (Dành cho Nữ giới)",
        desc: "Bậc nữ tu tập trung gian 2 năm sau Sa-di-ni để rèn luyện giới hạnh trước khi lên Tỷ-khiêu-ni.",
      },
      {
        title: "Tỷ-khiêu / Tỳ-kheo (Nam) · Tỷ-khiêu-ni (Nữ)",
        desc: "Bậc xuất gia chính thức (thọ Cụ túc giới: 250 giới đối với Tăng, 348 giới đối với Ni).",
      },
    ],
  },
  {
    group: "2. Giáo phẩm Giáo hội Phật giáo Việt Nam",
    steps: [
      {
        title: "Đại đức (Tăng) · Sư cô (Ni)",
        desc: "Tăng Ni đã thọ Cụ túc giới, có tuổi đạo và phụng sự đạo pháp tại các tự viện.",
      },
      {
        title: "Thượng tọa (Tăng) · Ni sư (Ni)",
        desc: "Tăng Ni có từ 20 hạ lạp (năm tu) và từ 40 tuổi đời trở lên (theo Hiến chương GHPGVN), nhiều đóng góp Phật sự.",
      },
      {
        title: "Hòa thượng (Tăng) · Ni trưởng (Ni)",
        desc: "Bậc tôn túc cao hạ (từ 40 hạ lạp và từ 60 tuổi đời trở lên), đức độ mẫu mực, bậc thầy mô phạm của Tăng Ni Phật tử.",
      },
    ],
  },
  {
    group: "3. Hàng Phật tử Tại gia",
    steps: [
      {
        title: "Ưu-bà-tắc (Cư sĩ Nam) · Ưu-bà-di (Cư sĩ Nữ)",
        desc: "Người tại gia phát tâm Quy y Tam Bảo (Phật – Pháp – Tăng), giữ gìn Ngũ giới và hộ trì Chánh pháp.",
      },
    ],
  },
];

export function BuddhistHistoryView({ initialArticles }: BuddhistHistoryViewProps) {
  const [articles, setArticles] = useState<HistoryArticleItem[]>(initialArticles);
  const [selectedArticle, setSelectedArticle] = useState<HistoryArticleItem | null>(null);
  const [showUploadForm, setShowUploadForm] = useState(false);

  // Upload form state
  const [title, setTitle] = useState("");
  const [eraLabel, setEraLabel] = useState("");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [sourceRef, setSourceRef] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    setImageFile(file);
    if (file) {
      const objectUrl = URL.createObjectURL(file);
      setPreviewUrl(objectUrl);
    } else {
      setPreviewUrl(null);
    }
  }

  async function handleSubmitArticle(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("eraLabel", eraLabel);
      formData.append("summary", summary);
      formData.append("content", content);
      formData.append("sourceRef", sourceRef);
      formData.append("imageUrl", imageUrl);
      if (imageFile) {
        formData.append("imageFile", imageFile);
      }

      const res = await fetch("/api/history", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as { article?: HistoryArticleItem; error?: string };
      if (!res.ok || !data.article) {
        setFormError(data.error ?? "Không thể đăng tải bài viết.");
        return;
      }

      setArticles((prev) => [data.article!, ...prev]);
      setSelectedArticle(data.article);
      setTitle("");
      setEraLabel("");
      setSummary("");
      setContent("");
      setSourceRef("");
      setImageUrl("");
      setImageFile(null);
      setPreviewUrl(null);
      setShowUploadForm(false);
    } finally {
      setSubmitting(false);
    }
  }

  if (selectedArticle) {
    return (
      <div className="space-y-5">
        <button
          type="button"
          onClick={() => setSelectedArticle(null)}
          className="inline-flex items-center gap-2 rounded-xl border border-[#d9c7ad] bg-[#fffdf8] px-4 py-2 text-xs font-semibold text-[#5d4037] hover:bg-[#f3ead9]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Quay lại Lịch sử Phật giáo</span>
        </button>

        <article className="overflow-hidden rounded-2xl border border-[#e5d8c3] bg-[#fffdf8] shadow-xs">
          <div className="relative h-64 w-full overflow-hidden bg-[#2b1a17] sm:h-80">
            <img
              src={selectedArticle.image_url}
              alt={selectedArticle.title}
              className="h-full w-full object-cover opacity-85"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#241512]/90 via-[#2b1a17]/35 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 text-[#faf6ee]">
              <span className="inline-block rounded-full bg-[#d4a017] px-3 py-1 text-[11px] font-bold text-[#2b1a17]">
                {selectedArticle.era_label}
              </span>
              <h1 className="mt-2 text-xl font-bold leading-snug sm:text-2xl">{selectedArticle.title}</h1>
              {selectedArticle.source_ref && (
                <p className="mt-1.5 text-xs text-[#e5d8c3]">{selectedArticle.source_ref}</p>
              )}
            </div>
          </div>

          <div className="mx-auto max-w-3xl space-y-4 p-6 text-[15px] leading-relaxed text-[#3e2723] sm:p-8">
            <p className="rounded-xl border-l-4 border-[#c68b17] bg-[#faf6ee] p-4 font-medium italic text-[#5d4037]">
              {selectedArticle.summary}
            </p>
            <div className="whitespace-pre-line leading-8">{selectedArticle.content}</div>
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header & Upload Toggle */}
      <section className="rounded-2xl border border-[#e5d8c3] bg-[#fffdf8] p-5 shadow-xs sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="flex items-center gap-2 text-lg font-bold text-[#3e2723] sm:text-xl">
              <Landmark className="h-5 w-5 text-[#c68b17]" />
              <span>Lịch Sử Hình Thành & Phát Triển Phật Giáo</span>
            </h1>
            <p className="mt-1 text-xs text-[#6d4c41] sm:text-sm">
              Từ cội nguồn Ấn Độ cổ đại đến trung tâm Luy Lâu – Giao Châu, Thiền phái Trúc Lâm Yên Tử và Phật giáo Việt Nam ngày nay.
            </p>
            <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-[#8d6e63]">
              <a
                href="https://yentutunglam.com.vn/nguon-goc-cua-phat-giao/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 underline hover:text-[#9c5700]"
              >
                <ExternalLink className="h-3 w-3" /> Nguồn: Yên Tử Tùng Lâm
              </a>
              <a
                href="https://giacngo.vn/phat-giao-da-truyen-vao-nuoc-ta-tu-luc-nao-post79733.html"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 underline hover:text-[#9c5700]"
              >
                <ExternalLink className="h-3 w-3" /> Nguồn: Giác Ngộ Online
              </a>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowUploadForm((v) => !v)}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#3e2723] px-4 py-2.5 text-xs font-semibold text-[#f6e7c1] shadow-xs transition-colors hover:bg-[#5d4037]"
          >
            <Plus className="h-4 w-4 text-[#d4a017]" />
            <span>{showUploadForm ? "Đóng form đăng bài" : "Đăng tải bài viết & ảnh"}</span>
          </button>
        </div>

        {/* Upload New History Article Form */}
        {showUploadForm && (
          <form
            onSubmit={handleSubmitArticle}
            className="mt-5 space-y-4 rounded-2xl border border-[#d9c7ad] bg-[#faf6ee] p-5"
          >
            <div className="flex items-center gap-2 text-sm font-bold text-[#3e2723]">
              <Upload className="h-4 w-4 text-[#c68b17]" />
              <span>Đăng tải bài viết Lịch sử / Tư liệu Phật giáo mới</span>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-[#5d4037]">Tiêu đề bài viết *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ví dụ: Dấu ấn chùa Dâu và tín ngưỡng Tứ Pháp..."
                  className="w-full rounded-xl border border-[#d9c7ad] bg-white px-3 py-2 text-sm text-[#3e2723]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#5d4037]">Giai đoạn / Thời kỳ</label>
                <input
                  type="text"
                  value={eraLabel}
                  onChange={(e) => setEraLabel(e.target.value)}
                  placeholder="Ví dụ: Thế kỷ II · Bắc Ninh"
                  className="w-full rounded-xl border border-[#d9c7ad] bg-white px-3 py-2 text-sm text-[#3e2723]"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#5d4037]">Tóm tắt ngắn</label>
                <input
                  type="text"
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Giới thiệu ngắn gọn ý chính của bài viết..."
                  className="w-full rounded-xl border border-[#d9c7ad] bg-white px-3 py-2 text-sm text-[#3e2723]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#5d4037]">Nguồn tham khảo (tùy chọn)</label>
                <input
                  type="text"
                  value={sourceRef}
                  onChange={(e) => setSourceRef(e.target.value)}
                  placeholder="Ví dụ: Sưu tầm từ Giác Ngộ Online..."
                  className="w-full rounded-xl border border-[#d9c7ad] bg-white px-3 py-2 text-sm text-[#3e2723]"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#5d4037]">
                  Tải ảnh từ máy tính (JPG, PNG, WEBP, tối đa 5MB)
                </label>
                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-[#c68b17] bg-white px-3 py-2 text-xs font-medium text-[#5d4037] hover:bg-[#fff9ea]">
                  <ImagePlus className="h-4 w-4 text-[#c68b17]" />
                  <span className="truncate">{imageFile ? imageFile.name : "Chọn tệp hình ảnh từ máy..."}</span>
                  <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                </label>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#5d4037]">
                  Hoặc dán đường dẫn (URL) ảnh
                </label>
                <input
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://... (bỏ trống nếu đã chọn ảnh từ máy)"
                  className="w-full rounded-xl border border-[#d9c7ad] bg-white px-3 py-2 text-sm text-[#3e2723]"
                />
              </div>
            </div>

            {previewUrl && (
              <div className="overflow-hidden rounded-xl border border-[#d9c7ad] bg-white p-2">
                <img src={previewUrl} alt="Xem trước ảnh tải lên" className="h-40 w-full rounded-lg object-cover" />
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#5d4037]">Nội dung bài viết *</label>
              <textarea
                required
                rows={5}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Nhập nội dung chi tiết bài viết lịch sử Phật giáo..."
                className="w-full rounded-xl border border-[#d9c7ad] bg-white px-3 py-2 text-sm text-[#3e2723]"
              />
            </div>

            {formError && <p className="text-xs font-semibold text-red-700">{formError}</p>}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowUploadForm(false)}
                className="rounded-xl px-4 py-2 text-xs font-semibold text-[#6d4c41]"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-[#3e2723] px-5 py-2 text-xs font-semibold text-[#f6e7c1] hover:bg-[#5d4037] disabled:opacity-60"
              >
                {submitting ? "Đang đăng tải..." : "Đăng bài viết"}
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Historical Articles Grid */}
      <section className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {articles.map((article) => (
          <button
            key={article.id}
            type="button"
            onClick={() => setSelectedArticle(article)}
            className="group flex flex-col overflow-hidden rounded-2xl border border-[#e5d8c3] bg-[#fffdf8] text-left shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#c68b17]"
          >
            <div className="relative h-44 w-full overflow-hidden bg-[#2b1a17]">
              <img
                src={article.image_url}
                alt={article.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute left-3 top-3 rounded-full bg-[#2b1a17]/85 px-2.5 py-1 text-[10px] font-bold text-[#f6e7c1] backdrop-blur-xs">
                {article.era_label}
              </span>
            </div>
            <div className="flex flex-1 flex-col justify-between p-4">
              <div>
                <h2 className="line-clamp-2 text-base font-bold text-[#3e2723] group-hover:text-[#9c5700]">
                  {article.title}
                </h2>
                <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-[#6d4c41]">{article.summary}</p>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-[#efe5d5] pt-2.5 text-[11px] font-semibold text-[#9c5700]">
                <span className="inline-flex items-center gap-1">
                  <BookOpen className="h-3.5 w-3.5" /> Đọc chi tiết
                </span>
                {article.is_user_created === 1 && (
                  <span className="rounded-full bg-[#f6e7c1] px-2 py-0.5 text-[10px] text-[#5d4037]">
                    Bài đăng mới
                  </span>
                )}
              </div>
            </div>
          </button>
        ))}
      </section>

      {/* Vietnamese Buddhist Hierarchy / Ranks Guide */}
      <section className="rounded-2xl border border-[#e5d8c3] bg-[#fffdf8] p-5 shadow-xs sm:p-6">
        <div className="mb-4">
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#3e2723]">
            <Award className="h-5 w-5 text-[#c68b17]" />
            <span>Chỉ Dẫn Thứ Tự Cấp Bậc Trong Phật Giáo Việt Nam</span>
          </h2>
          <p className="mt-1 text-xs text-[#6d4c41]">
            Phân biệt rõ thứ tự Giới phẩm xuất gia, Giáo phẩm trong Giáo hội Phật giáo Việt Nam và hàng Phật tử tại gia.
          </p>
        </div>

        {/* Visual Hierarchy Diagram (Sơ đồ cấp bậc trực quan từ cao xuống thấp) */}
        <div className="mb-6 rounded-2xl border border-[#d9c7ad] bg-gradient-to-b from-[#fffaf0] to-[#faf4e8] p-4 sm:p-6">
          <div className="mb-4 text-center">
            <span className="inline-block rounded-full bg-[#3e2723] px-3 py-1 text-[11px] font-bold text-[#f6e7c1]">
              Sơ Đồ Cấp Bậc Trực Quan (Từ Tôn Túc Xuống Tại Gia)
            </span>
          </div>

          <div className="mx-auto max-w-3xl space-y-2">
            {/* Tier 1: Hòa thượng / Ni trưởng */}
            <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-2">
              <div className="rounded-xl border-2 border-[#d4a017] bg-gradient-to-r from-[#fff3c4] to-[#fde68a] px-4 py-2.5 text-center shadow-xs">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#92400e]">Bậc Tôn Túc (Tăng)</div>
                <div className="text-sm font-bold text-[#3e2723]">Hòa thượng</div>
                <div className="text-[11px] text-[#6d4c41]">Từ 40 hạ lạp · 60+ tuổi đời</div>
              </div>
              <div className="rounded-xl border-2 border-[#d4a017] bg-gradient-to-r from-[#fff3c4] to-[#fde68a] px-4 py-2.5 text-center shadow-xs">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#92400e]">Bậc Tôn Túc (Ni)</div>
                <div className="text-sm font-bold text-[#3e2723]">Ni trưởng</div>
                <div className="text-[11px] text-[#6d4c41]">Từ 40 hạ lạp · 60+ tuổi đời</div>
              </div>
            </div>

            <div className="grid grid-cols-2 text-center text-xs font-bold text-[#c68b17]">
              <span>↑</span>
              <span>↑</span>
            </div>

            {/* Tier 2: Thượng tọa / Ni sư */}
            <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-2">
              <div className="rounded-xl border border-[#d4a017]/70 bg-[#fff9e6] px-4 py-2 text-center">
                <div className="text-[10px] font-semibold uppercase text-[#9c5700]">Giáo phẩm Trung cao (Tăng)</div>
                <div className="text-sm font-bold text-[#3e2723]">Thượng tọa</div>
                <div className="text-[11px] text-[#6d4c41]">Từ 20 hạ lạp · 40+ tuổi đời</div>
              </div>
              <div className="rounded-xl border border-[#d4a017]/70 bg-[#fff9e6] px-4 py-2 text-center">
                <div className="text-[10px] font-semibold uppercase text-[#9c5700]">Giáo phẩm Trung cao (Ni)</div>
                <div className="text-sm font-bold text-[#3e2723]">Ni sư</div>
                <div className="text-[11px] text-[#6d4c41]">Từ 20 hạ lạp · 40+ tuổi đời</div>
              </div>
            </div>

            <div className="grid grid-cols-2 text-center text-xs font-bold text-[#c68b17]">
              <span>↑</span>
              <span>↑</span>
            </div>

            {/* Tier 3: Đại đức / Sư cô */}
            <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-2">
              <div className="rounded-xl border border-[#d9c7ad] bg-white px-4 py-2 text-center">
                <div className="text-[10px] font-semibold uppercase text-[#8d6e63]">Giáo phẩm Cơ bản (Tăng)</div>
                <div className="text-sm font-bold text-[#3e2723]">Đại đức · Tỷ-khiêu</div>
                <div className="text-[11px] text-[#6d4c41]">Thọ Cụ túc giới (250 giới)</div>
              </div>
              <div className="rounded-xl border border-[#d9c7ad] bg-white px-4 py-2 text-center">
                <div className="text-[10px] font-semibold uppercase text-[#8d6e63]">Giáo phẩm Cơ bản (Ni)</div>
                <div className="text-sm font-bold text-[#3e2723]">Sư cô · Tỷ-khiêu-ni</div>
                <div className="text-[11px] text-[#6d4c41]">Thọ Cụ túc giới (348 giới)</div>
              </div>
            </div>

            <div className="grid grid-cols-2 text-center text-xs font-bold text-[#c68b17]">
              <span>↑</span>
              <span>↑</span>
            </div>

            {/* Tier 4: Sa-di / Thức-xoa-ma-na */}
            <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-2">
              <div className="rounded-xl border border-[#e5d8c3] bg-[#faf6ee] px-4 py-2 text-center">
                <div className="text-[10px] font-semibold uppercase text-[#8d6e63]">Xuất gia Tập sự (Nam)</div>
                <div className="text-sm font-bold text-[#3e2723]">Sa-di</div>
                <div className="text-[11px] text-[#6d4c41]">Thọ 10 giới tập sự</div>
              </div>
              <div className="rounded-xl border border-[#e5d8c3] bg-[#faf6ee] px-4 py-2 text-center">
                <div className="text-[10px] font-semibold uppercase text-[#8d6e63]">Xuất gia Tập sự (Nữ)</div>
                <div className="text-sm font-bold text-[#3e2723]">Sa-di-ni → Thức-xoa-ma-na</div>
                <div className="text-[11px] text-[#6d4c41]">10 giới → 2 năm rèn luyện trung gian</div>
              </div>
            </div>

            <div className="text-center text-xs font-bold text-[#c68b17]">↑</div>

            {/* Tier 5: Hàng Tại gia */}
            <div className="rounded-xl border border-[#c8b59a] bg-[#f3ead9] px-4 py-2.5 text-center">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#5d4037]">Nền tảng Hàng Tại Gia</div>
              <div className="text-sm font-bold text-[#3e2723]">Phật tử · Ưu-bà-tắc (Nam) & Ưu-bà-di (Nữ)</div>
              <div className="text-[11px] text-[#6d4c41]">Quy y Tam Bảo · Giữ Ngũ giới · Hộ trì Chánh pháp</div>
            </div>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {RANK_GUIDES.map((col) => (
            <div key={col.group} className="rounded-2xl border border-[#efe5d5] bg-[#faf6ee] p-4">
              <h3 className="text-sm font-bold text-[#3e2723]">{col.group}</h3>
              <div className="mt-3 space-y-3">
                {col.steps.map((step, idx) => (
                  <div key={step.title} className="rounded-xl border border-[#e5d8c3] bg-white p-3">
                    <div className="flex items-center gap-2">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#d4a017] text-[11px] font-bold text-[#2b1a17]">
                        {idx + 1}
                      </span>
                      <span className="text-xs font-bold text-[#3e2723]">{step.title}</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#6d4c41]">{step.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 11 Supreme Buddhas & Bodhisattvas */}
      <section className="rounded-2xl border border-[#e5d8c3] bg-[#fffdf8] p-5 shadow-xs sm:p-6">
        <div className="mb-5">
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#3e2723]">
            <Sparkles className="h-5 w-5 text-[#c68b17]" />
            <span>11 Vị Phật & Bồ Tát Tối Cao Trong Phật Giáo</span>
          </h2>
          <p className="mt-1 text-xs text-[#6d4c41]">
            Chiêm bái và tìm hiểu danh hiệu, hạnh nguyện của 11 vị Phật và Bồ Tát tôn kính trong truyền thống Phật giáo.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {SUPREME_BUDDHAS_BODHISATTVAS.map((deity, idx) => (
            <div
              key={deity.name}
              className="overflow-hidden rounded-2xl border border-[#e5d8c3] bg-[#faf6ee] shadow-xs transition-all hover:border-[#c68b17]"
            >
              <div className="relative aspect-square w-full overflow-hidden bg-[#241512]">
                <img
                  src={deity.image}
                  alt={deity.name}
                  className="h-full w-full object-contain"
                />
                <span className="absolute left-2 top-2 rounded-full bg-[#2b1a17]/80 px-2 py-0.5 text-[10px] font-bold text-[#f6e7c1]">
                  {idx + 1}
                </span>
              </div>
              <div className="p-3 text-center">
                <h3 className="text-xs font-bold text-[#3e2723] sm:text-sm">{deity.name}</h3>
                <p className="mt-0.5 text-[10px] italic text-[#9c5700]">{deity.sanskrit}</p>
                <p className="mt-1 text-[11px] leading-snug text-[#6d4c41]">{deity.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
