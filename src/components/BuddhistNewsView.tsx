"use client";

import React, { useEffect, useState } from "react";
import { ArrowLeft, BookOpen, ChevronLeft, ChevronRight, Clock, Newspaper, Sparkles } from "lucide-react";
import { BUDDHIST_NEWS_ARTICLES, BuddhistNewsArticle } from "@/data/news";

const BLESSING_SLIDES = [
  {
    image: "/images/slider/slide-1.jpg",
    title: "Lời Chúc Bình An Đến Muôn Loài",
    blessing: "Nguyện cho khắp pháp giới chúng sanh thân tâm thường an lạc, ngày đêm sáu thời cát tường như ý.",
  },
  {
    image: "/images/slider/slide-2.jpg",
    title: "Ánh Sáng Giác Ngộ Dưới Cội Bồ Đề",
    blessing: "Nguyện mọi người giữ được tâm từ bi thanh khiết, vững chãi trước mọi biến động của cuộc đời.",
  },
  {
    image: "/images/slider/slide-3.jpg",
    title: "Tâm Tĩnh Lặng Giữa Non Xanh",
    blessing: "Nguyện ánh sáng chánh niệm soi rọi từng bước chân, giúp gia đình hòa thuận, vạn sự hanh thông.",
  },
  {
    image: "/images/slider/slide-4.jpg",
    title: "Chánh Pháp Soi Sáng Nhân Gian",
    blessing: "Nguyện cho người đang bệnh khổ sớm ngày bình phục, người đang âu lo sớm tìm thấy bến bờ bình yên.",
  },
  {
    image: "/images/slider/slide-5.jpg",
    title: "Bước Chân An Lạc",
    blessing: "Nguyện gieo hạt giống thiện lành trong từng lời nói và việc làm để thế gian thêm ấm áp yêu thương.",
  },
];

export function BuddhistNewsView() {
  const [category, setCategory] = useState<"all" | BuddhistNewsArticle["category"]>("all");
  const [selectedArticle, setSelectedArticle] = useState<BuddhistNewsArticle | null>(null);
  const [slideIndex, setSlideIndex] = useState<number>(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % BLESSING_SLIDES.length);
    }, 5500);
    return () => window.clearInterval(id);
  }, []);

  const filtered = BUDDHIST_NEWS_ARTICLES.filter((a) => category === "all" || a.category === category);

  if (selectedArticle) {
    return (
      <div className="space-y-5">
        <button
          type="button"
          onClick={() => setSelectedArticle(null)}
          className="inline-flex items-center gap-2 rounded-xl border border-[#d9c7ad] bg-[#fffdf8] px-4 py-2 text-xs font-semibold text-[#5d4037] hover:bg-[#f3ead9]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Quay lại danh sách Tin tức Phật giáo</span>
        </button>

        <article className="overflow-hidden rounded-2xl border border-[#e5d8c3] bg-[#fffdf8] shadow-xs">
          <div className="relative h-60 w-full overflow-hidden bg-[#3e2723] sm:h-80">
            <img
              src={selectedArticle.image}
              alt={selectedArticle.title}
              className="h-full w-full object-cover opacity-90"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#2b1a17]/85 via-[#2b1a17]/25 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 text-[#faf6ee]">
              <span className="inline-block rounded-full bg-[#d4a017] px-3 py-1 text-[11px] font-bold text-[#2b1a17]">
                {selectedArticle.categoryLabel}
              </span>
              <h1 className="mt-2 text-xl font-bold leading-snug sm:text-2xl">{selectedArticle.title}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#e5d8c3]">
                <span>{selectedArticle.sourceLabel}</span>
                <span>·</span>
                <span>{selectedArticle.publishedAt}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" /> {selectedArticle.readMinutes} phút đọc
                </span>
              </div>
            </div>
          </div>

          <div className="mx-auto max-w-3xl space-y-4 p-6 text-[15px] leading-relaxed text-[#3e2723] sm:p-8">
            <p className="rounded-xl border-l-4 border-[#c68b17] bg-[#faf6ee] p-4 font-medium italic text-[#5d4037]">
              {selectedArticle.excerpt}
            </p>
            {selectedArticle.paragraphs.map((p, idx) => (
              <p key={idx} className="leading-8">
                {p}
              </p>
            ))}
          </div>
        </article>
      </div>
    );
  }

  const featured = filtered[0];
  const rest = filtered.slice(1);

  return (
    <div className="space-y-6">
      {/* 5-Image Blessing Slider */}
      <section className="relative overflow-hidden rounded-3xl border border-[#d4a017]/50 bg-[#2b1a17] text-[#faf6ee] shadow-md">
        <div className="relative h-72 w-full sm:h-96 lg:h-[430px]">
          <img
            src={BLESSING_SLIDES[slideIndex].image}
            alt={BLESSING_SLIDES[slideIndex].title}
            className="h-full w-full object-cover object-[center_30%] transition-all duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#241512]/95 via-[#2b1a17]/45 to-transparent" />

          {/* Prev / Next Controls */}
          <button
            type="button"
            onClick={() => setSlideIndex((prev) => (prev - 1 + BLESSING_SLIDES.length) % BLESSING_SLIDES.length)}
            className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-[#d4a017]/50 bg-[#241512]/70 p-2 text-[#f6e7c1] backdrop-blur-xs transition-colors hover:bg-[#3e2723]"
            aria-label="Ảnh trước"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setSlideIndex((prev) => (prev + 1) % BLESSING_SLIDES.length)}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-[#d4a017]/50 bg-[#241512]/70 p-2 text-[#f6e7c1] backdrop-blur-xs transition-colors hover:bg-[#3e2723]"
            aria-label="Ảnh tiếp theo"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          {/* Blessing Overlay */}
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#d4a017] px-3 py-0.5 text-[11px] font-bold text-[#2b1a17]">
              🪷 {BLESSING_SLIDES[slideIndex].title}
            </span>
            <p className="mt-2 max-w-2xl text-sm font-medium leading-relaxed text-[#faf6ee] sm:text-base">
              “{BLESSING_SLIDES[slideIndex].blessing}”
            </p>
            <div className="mt-3 flex items-center gap-1.5">
              {BLESSING_SLIDES.map((s, idx) => (
                <button
                  key={s.title}
                  type="button"
                  onClick={() => setSlideIndex(idx)}
                  aria-label={`Chuyển tới ảnh ${idx + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    idx === slideIndex ? "w-6 bg-[#d4a017]" : "w-2 bg-[#f6e7c1]/50 hover:bg-[#f6e7c1]"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Header & Category Filter */}
      <section className="rounded-2xl border border-[#e5d8c3] bg-[#fffdf8] p-5 shadow-xs">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="flex items-center gap-2 text-lg font-bold text-[#3e2723]">
              <Newspaper className="h-5 w-5 text-[#c68b17]" />
              <span>Tin Tức & Pháp Thoại Phật Giáo</span>
            </h1>
            <p className="text-xs text-[#6d4c41]">
              Cập nhật tin tức Phật sự, chia sẻ kinh nghiệm thực hành chánh niệm và câu chuyện thiền nhẹ nhàng.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { id: "all" as const, label: "Tất cả" },
              { id: "phat_su" as const, label: "Phật sự & Lễ hội" },
              { id: "chanh_niem" as const, label: "Chánh niệm đời sống" },
              { id: "thien_ly" as const, label: "Thiền & Triết lý" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  category === tab.id
                    ? "bg-[#3e2723] text-[#faf6ee]"
                    : "bg-[#f3ead9] text-[#5d4037] hover:bg-[#e5d8c3]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Article */}
      {featured && (
        <button
          type="button"
          onClick={() => setSelectedArticle(featured)}
          className="group grid w-full overflow-hidden rounded-2xl border border-[#e5d8c3] bg-[#fffdf8] text-left shadow-xs transition-all hover:border-[#c68b17] md:grid-cols-5"
        >
          <div className="relative h-56 overflow-hidden bg-[#3e2723] md:col-span-2 md:h-full">
            <img
              src={featured.image}
              alt={featured.title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
          <div className="flex flex-col justify-between p-6 md:col-span-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#f6e7c1] px-2.5 py-0.5 text-[11px] font-bold text-[#9c5700]">
                  <Sparkles className="h-3 w-3" />
                  Nổi bật · {featured.categoryLabel}
                </span>
                <span className="text-xs text-[#8d6e63]">{featured.publishedAt}</span>
              </div>
              <h2 className="mt-3 text-xl font-bold text-[#3e2723] group-hover:text-[#9c5700]">{featured.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#6d4c41]">{featured.excerpt}</p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-[#efe5d5] pt-3 text-xs font-semibold text-[#8d5b2d]">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" /> {featured.readMinutes} phút đọc
              </span>
              <span className="inline-flex items-center gap-1 group-hover:underline">
                <BookOpen className="h-3.5 w-3.5" /> Đọc bài viết →
              </span>
            </div>
          </div>
        </button>
      )}

      {/* Article Cards Grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((article) => (
          <button
            key={article.id}
            type="button"
            onClick={() => setSelectedArticle(article)}
            className="group flex flex-col overflow-hidden rounded-2xl border border-[#e5d8c3] bg-[#fffdf8] text-left shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#c68b17]"
          >
            <div className="relative h-44 w-full overflow-hidden bg-[#3e2723]">
              <img
                src={article.image}
                alt={article.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute left-3 top-3 rounded-full bg-[#3e2723]/85 px-2.5 py-0.5 text-[10px] font-bold text-[#f6e7c1] backdrop-blur-xs">
                {article.categoryLabel}
              </span>
            </div>
            <div className="flex flex-1 flex-col justify-between p-4">
              <div>
                <h3 className="line-clamp-2 text-base font-bold text-[#3e2723] group-hover:text-[#9c5700]">
                  {article.title}
                </h3>
                <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-[#6d4c41]">{article.excerpt}</p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-[#efe5d5] pt-2.5 text-[11px] text-[#8d6e63]">
                <span>{article.publishedAt}</span>
                <span className="font-semibold text-[#9c5700]">Đọc tiếp →</span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
