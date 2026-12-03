"use client";

import React, { useState } from "react";
import { Sparkles, X } from "lucide-react";
import type { PublicUser } from "@/types/app";

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onAuthenticated: (user: PublicUser) => void;
}

export function AuthModal({ open, onClose, onAuthenticated }: AuthModalProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [dharmaName, setDharmaName] = useState("");
  const [bio, setBio] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login" ? { email, password } : { email, password, dharmaName, bio };
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { user?: PublicUser; error?: string };
      if (!res.ok || !data.user) {
        setError(data.error || "Không thể xác thực tài khoản.");
        return;
      }
      onAuthenticated(data.user);
      onClose();
    } catch {
      setError("Lỗi kết nối máy chủ. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoLogin() {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "thienan@tichphuoc.vn",
          password: "channiem123",
        }),
      });
      const data = (await res.json()) as { user?: PublicUser; error?: string };
      if (!res.ok || !data.user) {
        setError(data.error || "Không thể đăng nhập tài khoản mẫu.");
        return;
      }
      onAuthenticated(data.user);
      onClose();
    } catch {
      setError("Lỗi kết nối máy chủ.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2b1a17]/65 p-4 backdrop-blur-xs">
      <div className="relative w-full max-w-md rounded-2xl border border-[#d9c7ad] bg-[#fffdf8] p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-[#8d6e63] hover:bg-[#f3ead9] hover:text-[#3e2723]"
          aria-label="Đóng"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-5 text-center">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#d4a017]/50 bg-[#f6e7c1]/60 text-2xl">
            🪷
          </div>
          <h2 className="text-xl font-bold text-[#3e2723]">
            {mode === "login" ? "Trở lại Đạo Tràng" : "Khởi tạo Hồ Sơ Tu Tập"}
          </h2>
          <p className="mt-1 text-sm text-[#6d4c41]">
            Lưu giữ công đức, chuỗi ngày chánh niệm và lời hồi hướng mỗi ngày.
          </p>
        </div>

        <div className="mb-4 grid grid-cols-2 rounded-xl bg-[#f3ead9] p-1">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
            }}
            className={`rounded-lg py-2 text-sm font-semibold transition-all ${
              mode === "login" ? "bg-[#3e2723] text-[#faf6ee] shadow-xs" : "text-[#5d4037]"
            }`}
          >
            Đăng nhập
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError(null);
            }}
            className={`rounded-lg py-2 text-sm font-semibold transition-all ${
              mode === "register" ? "bg-[#3e2723] text-[#faf6ee] shadow-xs" : "text-[#5d4037]"
            }`}
          >
            Đăng ký mới
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === "register" && (
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#5d4037]">
                Pháp danh / Tên hiển thị
              </label>
              <input
                type="text"
                required
                value={dharmaName}
                onChange={(e) => setDharmaName(e.target.value)}
                placeholder="Ví dụ: Diệu Tâm, Minh An..."
                className="w-full rounded-xl border border-[#d9c7ad] bg-[#faf6ee] px-3.5 py-2.5 text-sm text-[#3e2723] focus:border-[#c68b17] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#5d4037]">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ban@example.com"
              className="w-full rounded-xl border border-[#d9c7ad] bg-[#faf6ee] px-3.5 py-2.5 text-sm text-[#3e2723] focus:border-[#c68b17] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#5d4037]">
              Mật khẩu
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Tối thiểu 6 ký tự"
              className="w-full rounded-xl border border-[#d9c7ad] bg-[#faf6ee] px-3.5 py-2.5 text-sm text-[#3e2723] focus:border-[#c68b17] focus:outline-none"
            />
          </div>

          {mode === "register" && (
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#5d4037]">
                Tâm nguyện ngắn (tùy chọn)
              </label>
              <input
                type="text"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Nguyện giữ tâm bình an mỗi ngày..."
                className="w-full rounded-xl border border-[#d9c7ad] bg-[#faf6ee] px-3.5 py-2.5 text-sm text-[#3e2723] focus:border-[#c68b17] focus:outline-none"
              />
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#c68b17] py-2.5 text-sm font-bold text-[#2b1a17] shadow-sm transition-colors hover:bg-[#d4a017] disabled:opacity-60"
          >
            {loading ? "Đang xử lý..." : mode === "login" ? "Vào Đạo Tràng" : "Tạo Hồ Sơ Công Đức"}
          </button>
        </form>

        <div className="mt-4 border-t border-[#e5d8c3] pt-4">
          <button
            type="button"
            onClick={handleDemoLogin}
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#d4a017]/50 bg-[#f6e7c1]/55 py-2.5 text-xs font-semibold text-[#5d4037] transition-colors hover:bg-[#f6e7c1]"
          >
            <Sparkles className="h-4 w-4 text-[#c68b17]" />
            <span>Dùng nhanh tài khoản trải nghiệm (Thiện An)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
