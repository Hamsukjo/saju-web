"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { Card, CardContent } from "./components/ui/card";
import {
  isValidBirthDateDigits,
  sanitizeBirthDateDigits,
  toIsoBirthDate,
} from "./lib/birth-date";

export default function HomePage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const birthDateInvalid = birthDate.length > 0 && !isValidBirthDateDigits(birthDate);

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !birthDate) {
      alert("이름과 생년월일을 입력해주세요.");
      return;
    }
    if (birthDateInvalid) {
      alert("올바른 날짜를 입력해주세요.");
      return;
    }

    const params = new URLSearchParams({
      name,
      birthDate: toIsoBirthDate(birthDate),
      guest: "true",
    });
    router.push(`/service/saju/guest-result?${params.toString()}`);
  };

  return (
    <div className="min-h-[calc(100vh-84px-56px)] bg-bg-base">
      {/* Hero Section */}
      <section className="flex flex-col items-center justify-center space-y-4 bg-brand-blue px-5 pb-16 pt-10 text-center text-white sm:space-y-6 sm:px-8 sm:pb-20 sm:pt-14">
        <h1 className="text-2xl font-bold leading-tight sm:text-4xl">
          2026년 당신의 운세,
          <br />
          병원 진단서처럼 명쾌하게.
        </h1>
        <p className="text-sm opacity-90 sm:text-lg">
          복잡한 한자 없이 결론만 알려드려요.
          <br />
          지금 바로 무료로 요약 진단을 받아보세요.
        </p>
      </section>

      {/* Input Section (Floating Card) */}
      <section className="-mt-10 px-4 sm:-mt-12 sm:px-6">
        <Card className="mx-auto max-w-md shadow-lg">
          <CardContent className="space-y-4 p-5 sm:p-6">
            <h2 className="text-lg font-bold text-text-primary sm:text-xl">
              1분 만에 내 사주 진단하기
            </h2>
            <form onSubmit={handleStart} className="space-y-3">
              <div>
                <label className="mb-1 block text-sm font-medium text-text-secondary">
                  이름
                </label>
                <Input
                  placeholder="홍길동"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-text-secondary">
                  생년월일 (YYYY-MM-DD, 숫자 8자리)
                </label>
                <Input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]{8}"
                  placeholder="19950101"
                  maxLength={8}
                  value={birthDate}
                  onChange={(e) => setBirthDate(sanitizeBirthDateDigits(e.target.value))}
                />
                {birthDateInvalid && (
                  <p className="mt-1.5 text-xs text-red-500">
                    올바른 날짜를 입력해주세요.
                  </p>
                )}
              </div>
              <Button
                type="submit"
                fullWidth
                size="lg"
                className="mt-2 text-base font-bold sm:text-xl"
              >
                무료 진단 시작하기
              </Button>
            </form>
          </CardContent>
        </Card>
      </section>

      {/* Social Proof / Trust */}
      <section className="mx-auto mt-8 max-w-md px-4 text-center sm:mt-12 sm:px-6">
        <p className="mb-3 text-xs text-text-tertiary sm:mb-4 sm:text-sm">
          이미 <span className="font-bold text-brand-blue">12,403명</span>이
          진단을 받았어요
        </p>
        {/* Horizontal scroll on mobile */}
        <div className="flex gap-3 overflow-x-auto px-1 pb-2 scrollbar-hide">
          {[
            "소름 돋네요..",
            "정확해서 깜짝 놀랐어요",
            "친구한테 추천했어요",
          ].map((text, i) => (
            <div
              key={i}
              className="flex shrink-0 items-center rounded-xl bg-white px-4 py-2.5 shadow-sm"
            >
              <span className="mr-2 text-sm">⭐⭐⭐⭐⭐</span>
              <span className="whitespace-nowrap text-xs text-text-secondary sm:text-sm">{text}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
