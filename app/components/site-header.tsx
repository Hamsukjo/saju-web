"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

import { getIdToken } from "../lib/auth-token";
import { Button } from "./ui/button";

export default function SiteHeader() {
  const pathname = usePathname();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    setIsLoggedIn(Boolean(getIdToken()));
  }, [pathname]);

  return (
    <div className="fixed left-1/2 top-0 z-50 grid h-14 w-full min-w-[320px] max-w-[760px] -translate-x-1/2 grid-cols-[1fr_auto] items-center border-b border-border bg-white/90 backdrop-blur-md">
      {/* Brand Logo */}
      <Link
        href="/"
        className="flex h-full items-center px-4 transition-opacity hover:opacity-80"
        aria-label="전치사주 홈"
      >
        <Image
          src="/logo-photoroom.png"
          alt="전치사주"
          width={80}
          height={34}
          sizes="80px"
          priority
          className="h-8 w-auto object-contain"
        // Keep original aspect ratio but constrain height
        />
      </Link>

      {/* Right Side Actions */}
      {isLoggedIn ? (
        <div className="flex h-full items-center">
          {/* Stats (Desktop/Wide only) */}
          <div
            className="hidden h-full items-center gap-2 border-l border-border px-4 text-sm font-medium sm:flex"
            aria-label="보유 포인트"
          >
            <span className="text-yellow-500">◔</span>
            <span className="text-text-secondary">0</span>
            <span className="text-pink-500">◌</span>
            <span className="text-text-secondary">0</span>
          </div>

          {/* Icons */}
          <Link
            href="/my-page/gifts"
            className="flex h-full w-12 items-center justify-center border-l border-border text-lg hover:bg-bg-base"
            aria-label="선물함"
          >
            ◇
          </Link>
          <Link
            href="/my-page/coins"
            className="flex h-full w-12 items-center justify-center border-l border-border text-lg hover:bg-bg-base"
            aria-label="코인"
          >
            ●
          </Link>
          <Link
            href="/my-page/inquiry"
            className="flex h-full w-12 items-center justify-center border-l border-border text-lg hover:bg-bg-base"
            aria-label="문의"
          >
            ?
          </Link>
          <Link
            href="/my-page"
            className="flex h-full w-12 items-center justify-center border-l border-border text-xl hover:bg-bg-base"
            aria-label="마이페이지"
          >
            ≡
          </Link>
        </div>
      ) : (
        <div className="flex h-full items-center border-l border-border">
          <Link href="/auth/login" className="flex h-full items-center px-4">
            <Button size="sm" variant="kakao" className="font-bold">
              로그인
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}
