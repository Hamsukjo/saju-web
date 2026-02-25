"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "../../lib/utils";
import { getIdToken } from "../lib/auth-token";

const tabs = [
  { href: "/service/saju", label: "사주", sub: "운세 풀이", icon: "🩺" },
  { href: "/service/goonghap", label: "궁합", sub: "연인 궁합", icon: "❤️‍🩹" },
  { href: "/service/fortune", label: "운세", sub: "2026 신년", icon: "💊" },
];

export default function SiteTabs() {
  const pathname = usePathname();
  const router = useRouter();

  function onTabClick(e: React.MouseEvent<HTMLAnchorElement>, href: string) {
    if (getIdToken()) return;
    // Allow guest access if it's the new guest result flow (optional, but specific to this component logic)
    // For now, keep original logic: prevent defaults if not logged in.
    e.preventDefault();
    router.push("/auth/login");
  }

  return (
    <nav className="fixed bottom-0 left-1/2 z-40 grid h-[84px] w-full min-w-[320px] max-w-[760px] -translate-x-1/2 grid-cols-3 border-t border-border bg-white pb-safe">
      {tabs.map((tab) => {
        const active = pathname?.startsWith(tab.href) || false;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            onClick={(e) => onTabClick(e, tab.href)}
            className={cn(
              "flex flex-col items-center justify-center p-2 transition-colors hover:bg-bg-base/50",
              active && "bg-brand-kakao/10"
            )}
          >
            <span className="mb-1 text-2xl">{tab.icon}</span>
            <span
              className={cn(
                "text-base font-bold text-text-secondary",
                active && "text-text-primary"
              )}
            >
              {tab.label}
            </span>
            <span className="text-xs text-text-tertiary">{tab.sub}</span>
          </Link>
        );
      })}
    </nav>
  );
}
