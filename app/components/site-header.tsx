"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

// Keeping existing token logic temporarily
import { getIdToken } from "../lib/auth-token";

export default function SiteHeader() {
  const pathname = usePathname();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    setIsLoggedIn(Boolean(getIdToken()));
  }, [pathname]);

  return (
    <div className="fixed left-1/2 top-0 z-50 grid h-14 w-full min-w-[320px] max-w-[760px] -translate-x-1/2 grid-cols-[auto_1fr] items-center border-b border-border/80" style={{ backgroundColor: '#fefffe' }}>
      {/* Brand Logo */}
      <Link
        href="/"
        className="flex h-full items-center pl-4 pr-1 transition-opacity hover:opacity-80"
        aria-label="전치사주 홈"
      >
        <img
          src="/1전치사주.png"
          alt="전치사주"
          className="h-8 w-auto object-contain"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
        {/* Placeholder text if image doesn't load */}
        <span className="text-xl font-bold ml-1 tracking-tight sr-only">전치사주</span>
      </Link>

      {/* Right Side Actions */}
      <div className="flex h-full items-center justify-end text-gray-700">
        <Link
          href="/points"
          className="flex h-full items-center justify-center border-l border-border/60 px-3 hover:bg-gray-50 gap-1"
        >
          <img src="/6글러브.png" alt="포인트" className="h-10 w-auto object-contain" />
          <span className="text-sm font-semibold">0</span>
        </Link>
        <Link
          href="/gifts"
          className="flex h-full w-[46px] items-center justify-center border-l border-border/60 hover:bg-gray-50"
        >
          <img src="/7선물상자.png" alt="선물함" className="h-10 w-10 object-contain" />
        </Link>
        <Link
          href="/help"
          className="flex h-full w-[46px] items-center justify-center border-l border-border/60 text-base font-bold text-gray-800 hover:bg-gray-50"
        >
          ②
        </Link>
        <button
          className="flex h-full w-[46px] items-center justify-center border-l border-border/60 text-xl hover:bg-gray-50 focus:outline-none"
        >
          ≡
        </button>
      </div>
    </div>
  );
}
