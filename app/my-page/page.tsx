"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "../components/ui/button";

import { clearIdToken, getIdToken } from "../lib/auth-token";

export default function MyPage() {
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    setLoggedIn(Boolean(getIdToken()));
  }, []);

  function onLogout() {
    clearIdToken();
    setLoggedIn(false);
    window.location.href = "/auth/login";
  }

  if (!loggedIn) {
    return (
      <div className="flex flex-col items-center justify-center px-4 py-20 text-center">
        <span className="mb-4 text-5xl">🔒</span>
        <h1 className="mb-2 text-xl font-bold text-text-primary">
          마이페이지
        </h1>
        <p className="mb-6 text-sm text-text-secondary">
          로그인 후 이용 가능합니다.
        </p>
        <div className="flex w-full max-w-xs gap-3">
          <Link href="/auth/login" className="flex-1">
            <Button fullWidth>로그인</Button>
          </Link>
          <Link href="/" className="flex-1">
            <Button variant="secondary" fullWidth>
              홈
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const menuItems = [
    { href: "/my-page/coins", icon: "🪙", label: "코인 충전", desc: "보유 코인 관리" },
    { href: "/service/saju", icon: "📋", label: "사주 목록", desc: "등록한 사주 확인" },
    { href: "/my-page/gifts", icon: "🎁", label: "선물함", desc: "받은 이용권 확인" },
    { href: "/my-page/inquiry", icon: "💬", label: "문의", desc: "1:1 문의하기" },
  ];

  return (
    <div>
      <div className="bg-brand-blue px-4 py-6 sm:px-6">
        <h1 className="text-lg font-bold text-white">마이페이지</h1>
        <p className="mt-1 text-sm text-white/70">계정 관리</p>
      </div>

      <div className="divide-y divide-border">
        {menuItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center gap-4 px-4 py-4 transition-colors hover:bg-bg-base sm:px-6"
          >
            <span className="text-2xl">{item.icon}</span>
            <div className="flex-1">
              <p className="text-base font-medium text-text-primary">
                {item.label}
              </p>
              <p className="text-xs text-text-secondary">{item.desc}</p>
            </div>
            <span className="text-text-tertiary">→</span>
          </Link>
        ))}
      </div>

      <div className="px-4 py-6 sm:px-6">
        <button
          type="button"
          onClick={onLogout}
          className="w-full rounded-xl border border-red-200 bg-red-50 py-3 text-sm font-medium text-red-500 transition-colors hover:bg-red-100"
        >
          로그아웃
        </button>
      </div>
    </div>
  );
}
