"use client";

import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { Card, CardContent } from "../../../components/ui/card";

import { getIdToken } from "../../../lib/auth-token";
import {
  formatBirthDateDisplay,
  isValidBirthDateDigits,
  sanitizeBirthDateDigits,
  toIsoBirthDate,
} from "../../../lib/birth-date";
import { setLastMemberId } from "../../../lib/payment-state";

type Gender = "M" | "F";
type CalendarType = "solar" | "lunar";
type Relation = "self" | "lover" | "spouse" | "friend" | "family";

const relationMap: Record<Relation, string> = {
  self: "본인",
  lover: "연인",
  spouse: "배우자",
  friend: "친구",
  family: "가족",
};

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

export default function AddMemberPage() {
  const [name, setName] = useState("");
  const [relation, setRelation] = useState<Relation>("self");
  const [gender, setGender] = useState<Gender>("M");
  const [calendarType, setCalendarType] = useState<CalendarType>("solar");
  const [birthDate, setBirthDate] = useState("");
  const [birthHour, setBirthHour] = useState("12");
  const [birthMinute, setBirthMinute] = useState("00");
  const [unknownTime, setUnknownTime] = useState(false);
  const [isLeapMonth, setIsLeapMonth] = useState(false);
  const [useYajasi, setUseYajasi] = useState(false);
  const [loading, setLoading] = useState(false);
  const [createdMemberId, setCreatedMemberId] = useState("");
  const [message, setMessage] = useState("");
  const birthDateInvalid = birthDate.length > 0 && !isValidBirthDateDigits(birthDate);

  const birthTime = useMemo(() => {
    if (unknownTime) return null;
    return `${birthHour}:${birthMinute}`;
  }, [unknownTime, birthHour, birthMinute]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const token = getIdToken();
    if (!token) {
      setMessage("로그인이 필요합니다.");
      return;
    }
    if (!name.trim()) {
      setMessage("이름을 입력하세요.");
      return;
    }
    if (!birthDate) {
      setMessage("생년월일을 입력하세요.");
      return;
    }
    if (birthDateInvalid) {
      setMessage("올바른 날짜를 입력하세요.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const payload = {
        name: name.trim(),
        relation: relationMap[relation],
        gender,
        calendarType,
        birthDate: toIsoBirthDate(birthDate),
        birthTime,
        isLeapMonth,
        useYajasi,
      };

      const res = await fetch("/api/members", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setMessage(`저장 실패: ${data?.error || res.status}`);
        return;
      }

      const memberId = String(data?.memberId || "");
      setCreatedMemberId(memberId);
      setLastMemberId(memberId);
      setMessage("저장이 완료되었습니다!");
    } catch (err) {
      setMessage(`오류: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setLoading(false);
    }
  }

  const paymentHref = createdMemberId
    ? `/payment?memberId=${encodeURIComponent(createdMemberId)}`
    : "/payment";

  function SegButton({
    active,
    onClick,
    children,
    className,
  }: {
    active: boolean;
    onClick: () => void;
    children: React.ReactNode;
    className?: string;
  }) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`rounded-lg border px-3 py-2.5 text-sm font-medium transition-all ${active
            ? "border-brand-blue bg-brand-blue text-white shadow-sm"
            : "border-border bg-white text-text-secondary hover:border-brand-blue/40 hover:bg-blue-50/30"
          } ${className || ""}`}
      >
        {children}
      </button>
    );
  }

  return (
    <div className="px-4 py-6 sm:px-6">
      <h1 className="mb-1 text-xl font-bold text-text-primary sm:text-2xl">
        사주 대상 추가
      </h1>
      <p className="mb-6 text-sm text-text-secondary">
        정확한 진단을 위해 정보를 입력해주세요.
      </p>

      <form onSubmit={onSubmit} className="space-y-5">
        {/* Name */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-text-primary">
            이름
          </label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="예: 홍길동"
          />
        </div>

        {/* Relation */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-text-primary">
            관계
          </label>
          <div className="grid grid-cols-5 gap-2">
            {(Object.keys(relationMap) as Relation[]).map((key) => (
              <SegButton
                key={key}
                active={relation === key}
                onClick={() => setRelation(key)}
                className="whitespace-nowrap px-1.5 text-xs sm:px-2 sm:text-sm"
              >
                {relationMap[key]}
              </SegButton>
            ))}
          </div>
        </div>

        {/* Gender */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-text-primary">
            성별
          </label>
          <div className="grid grid-cols-2 gap-2">
            <SegButton active={gender === "M"} onClick={() => setGender("M")}>
              남성
            </SegButton>
            <SegButton active={gender === "F"} onClick={() => setGender("F")}>
              여성
            </SegButton>
          </div>
        </div>

        {/* Calendar Type */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-text-primary">
            달력 구분
          </label>
          <div className="grid grid-cols-2 gap-2">
            <SegButton
              active={calendarType === "solar"}
              onClick={() => setCalendarType("solar")}
            >
              양력
            </SegButton>
            <SegButton
              active={calendarType === "lunar"}
              onClick={() => setCalendarType("lunar")}
            >
              음력
            </SegButton>
          </div>
          {calendarType === "lunar" && (
            <label className="mt-2 flex items-center gap-2 text-sm text-text-secondary">
              <input
                type="checkbox"
                checked={isLeapMonth}
                onChange={(e) => setIsLeapMonth(e.target.checked)}
                className="h-4 w-4 rounded border-border accent-brand-blue"
              />
              윤달
            </label>
          )}
        </div>

        {/* Birth Date */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-text-primary">
            생년월일 (YYYY-MM-DD, 숫자 8자리)
          </label>
          <Input
            type="text"
            inputMode="numeric"
            pattern="[0-9]{8}"
            maxLength={8}
            placeholder="19950101"
            value={birthDate}
            onChange={(e) => setBirthDate(sanitizeBirthDateDigits(e.target.value))}
          />
          {birthDateInvalid && (
            <p className="mt-1.5 text-xs text-red-500">
              올바른 날짜를 입력하세요.
            </p>
          )}
        </div>

        {/* Birth Time */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-text-primary">
            출생시간
          </label>
          <label className="mb-2 flex items-center gap-2 text-sm text-text-secondary">
            <input
              type="checkbox"
              checked={unknownTime}
              onChange={(e) => setUnknownTime(e.target.checked)}
              className="h-4 w-4 rounded border-border accent-brand-blue"
            />
            시간을 모르겠어요
          </label>
          {!unknownTime && (
            <div className="grid grid-cols-2 gap-2">
              <select
                value={birthHour}
                onChange={(e) => setBirthHour(e.target.value)}
                className="rounded-xl border border-border bg-white px-4 py-3 text-base text-text-primary outline-none focus:border-brand-blue"
              >
                {Array.from({ length: 24 }, (_, i) => (
                  <option key={i} value={pad2(i)}>
                    {pad2(i)}시
                  </option>
                ))}
              </select>
              <select
                value={birthMinute}
                onChange={(e) => setBirthMinute(e.target.value)}
                className="rounded-xl border border-border bg-white px-4 py-3 text-base text-text-primary outline-none focus:border-brand-blue"
              >
                {Array.from({ length: 60 }, (_, i) => (
                  <option key={i} value={pad2(i)}>
                    {pad2(i)}분
                  </option>
                ))}
              </select>
            </div>
          )}
          <label className="mt-2 flex items-center gap-2 text-sm text-text-secondary">
            <input
              type="checkbox"
              checked={useYajasi}
              onChange={(e) => setUseYajasi(e.target.checked)}
              className="h-4 w-4 rounded border-border accent-brand-blue"
            />
            야자시 적용
          </label>
        </div>

        {/* Preview */}
        <Card className="border-brand-blue/20 bg-blue-50/30">
          <CardContent className="p-4">
            <p className="mb-1 text-xs font-bold uppercase tracking-wider text-brand-blue">
              입력 미리보기
            </p>
            <p className="text-sm font-medium text-text-primary">
              {name || "이름 미입력"} · {relationMap[relation]} ·{" "}
              {gender === "M" ? "남성" : "여성"}
            </p>
            <p className="text-sm text-text-secondary">
              {calendarType === "solar" ? "양력" : "음력"}{" "}
              {formatBirthDateDisplay(birthDate) || "날짜 미입력"} · {birthTime || "시간 미상"}
            </p>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex gap-3">
          <Button
            type="submit"
            fullWidth
            size="lg"
            disabled={loading}
            className="font-bold"
          >
            {loading ? "저장 중..." : "대상 저장"}
          </Button>
          {createdMemberId && (
            <Link href={paymentHref} className="w-full">
              <Button
                type="button"
                variant="secondary"
                fullWidth
                size="lg"
                className="font-bold"
              >
                다음: 결제 →
              </Button>
            </Link>
          )}
        </div>
      </form>

      {/* Message */}
      {message && (
        <div
          className={`mt-4 rounded-xl px-4 py-3 text-sm font-medium ${message.includes("실패") || message.includes("오류")
              ? "bg-red-50 text-red-600"
              : message.includes("완료")
                ? "bg-green-50 text-green-600"
                : "bg-blue-50 text-brand-blue"
            }`}
        >
          {message}
        </div>
      )}
    </div>
  );
}
