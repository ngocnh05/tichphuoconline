import type { Metadata } from "next";
import { Be_Vietnam_Pro, Noto_Serif } from "next/font/google";
import "./globals.css";

const beVietnam = Be_Vietnam_Pro({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});

const notoSerif = Noto_Serif({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-serif",
});

export const metadata: Metadata = {
  title: "tichphuoconline — Chánh Niệm, Lịch Âm & Công Đức Mỗi Ngày",
  description:
    "Nền tảng thực hành chánh niệm, đọc kinh thần chú, lần tràng hạt điện tử, gõ mõ thiền tập, tra cứu lịch âm lễ Phật giáo và tích lũy công đức.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={`${beVietnam.variable} ${notoSerif.variable}`}>
      <body className="antialiased selection:bg-[#f6e7c1] selection:text-[#3e2723]">{children}</body>
    </html>
  );
}
