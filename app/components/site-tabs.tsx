"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "../../lib/utils";
// We temporarily keep auth logic, will update with Supabase later.
import { getIdToken } from "../lib/auth-token";

const tabs = [
  { href: "/service/saju", img: "/3사주.jpg", imgWidth: 50, imgHeight: 25, sub: "용하다고 소문난 사주", iconImg: "/8사주아이콘.jpg" },
  { href: "/service/goonghap", img: "/4궁합.jpg", imgWidth: 50, imgHeight: 25, sub: "우리 궁합은 몇점?", iconImg: "/9궁합아이콘.png" },
  { href: "/service/fortune", img: "/5운세.jpg", imgWidth: 50, imgHeight: 25, sub: "2026 신년운세", iconImg: "/10운세아이콘.png" },
];

export default function SiteTabs() {
  const pathname = usePathname();
  const router = useRouter();

  function onTabClick(e: React.MouseEvent<HTMLAnchorElement>, href: string) {
    /* If needed, prevent default based on Supabase auth later */
  }

  return (
    <nav className="fixed bottom-0 left-1/2 z-40 grid h-[84px] w-full min-w-[320px] max-w-[760px] -translate-x-1/2 grid-cols-3 pb-safe shadow-[0_-2px_10px_rgba(0,0,0,0.03)] border-t border-border/50" style={{ backgroundColor: '#fefffe' }}>
      {tabs.map((tab, idx) => {
        const active = pathname?.startsWith(tab.href) || false;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            onClick={(e) => onTabClick(e, tab.href)}
            className={cn(
              "flex flex-col items-center justify-center p-1 transition-colors hover:bg-gray-50 relative",
              idx !== 0 && "border-l border-border/50",
              active && "bg-gray-50/50"
            )}
          >
            <div className="mb-0.5 flex h-7 w-7 items-center justify-center">
              <img src={tab.iconImg} alt="" className="h-full w-full object-contain" />
            </div>
            <div className="relative mb-0.5 flex h-6 items-center justify-center">
              <img
                src={tab.img}
                alt={tab.sub}
                className="h-full w-auto object-contain"
                onError={(e) => {
                  // Fallback if image not uploaded yet
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            </div>
            <span className={cn("text-[10px] text-gray-400 font-medium", active && "text-pink-400")}>
              {tab.sub}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
