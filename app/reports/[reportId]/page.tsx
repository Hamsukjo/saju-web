"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "../../components/ui/button";
import { getIdToken } from "../../lib/auth-token";

type ReportSection = {
  id: string;
  icon?: string;
  title?: string;
  body?: string;
};

type Report = {
  reportId: string;
  memberId: string;
  title?: string;
  summary?: string;
  createdAt?: string;
  status?: string;
  firstInfo?: {
    name?: string;
    relation?: string;
    gender?: string;
    calendarType?: string;
    birthDate?: string;
    birthTime?: string | null;
  };
  sections?: ReportSection[];
};

function labelGender(gender: string | undefined): string {
  if (gender === "M") return "남성";
  if (gender === "F") return "여성";
  return "성별 미상";
}

function labelCalendar(calendarType: string | undefined): string {
  if (calendarType === "lunar") return "음력";
  if (calendarType === "solar") return "양력";
  return "달력 정보 없음";
}

function formatBirthDate(raw: string | undefined): string {
  if (!raw) return "출생일 미상";
  const m = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return raw;
  return `${m[1]}년 ${m[2]}월 ${m[3]}일`;
}

export default function ReportDetailPage() {
  const [report, setReport] = useState<Report | null>(null);
  const [message, setMessage] = useState("리포트를 불러오는 중...");
  const [isLoading, setIsLoading] = useState(true);
  const [openSectionId, setOpenSectionId] = useState("");

  useEffect(() => {
    async function loadReport() {
      const id = window.location.pathname.split("/").pop() || "";
      if (!id) {
        setMessage("리포트 ID가 없습니다.");
        setIsLoading(false);
        return;
      }

      const token = getIdToken();
      if (!token) {
        setMessage("로그인이 필요합니다.");
        setIsLoading(false);
        return;
      }

      try {
        const res = await fetch(`/api/reports/${encodeURIComponent(id)}`, {
          headers: { authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || String(res.status));

        const loaded = data as Report;
        setReport(loaded);
        const firstSectionId = Array.isArray(loaded.sections) && loaded.sections.length
          ? String(loaded.sections[0]?.id || "section-0")
          : "";
        setOpenSectionId(firstSectionId);
        setMessage("");
      } catch (err) {
        setMessage(
          `조회 실패: ${err instanceof Error ? err.message : String(err)}`,
        );
      } finally {
        setIsLoading(false);
      }
    }

    void loadReport();
  }, []);

  const sections = Array.isArray(report?.sections) ? report.sections : [];
  const profileName = report?.firstInfo?.name || "고객";

  return (
    <div className="bg-white">
      {isLoading && (
        <div className="flex items-center justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-brand-blue" />
        </div>
      )}

      {message && !isLoading && (
        <div className="mx-4 mt-4 rounded-xl bg-yellow-50 px-4 py-3 text-sm text-yellow-700 sm:mx-6">
          {message}
        </div>
      )}

      {report && (
        <>
          <section className="border-b border-border bg-brand-kakao/70 px-4 py-6 sm:px-6">
            <h1 className="text-2xl font-bold text-text-primary">
              {profileName}님의 사주해설
            </h1>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-full border border-black/10 bg-white/70 px-3 py-1 text-sm">
                {formatBirthDate(report.firstInfo?.birthDate)}
              </span>
              <span className="rounded-full border border-black/10 bg-white/70 px-3 py-1 text-sm">
                {labelCalendar(report.firstInfo?.calendarType)}
              </span>
              <span className="rounded-full border border-black/10 bg-white/70 px-3 py-1 text-sm">
                {report.firstInfo?.birthTime || "시간 모름"}
              </span>
              <span className="rounded-full border border-black/10 bg-white/70 px-3 py-1 text-sm">
                {labelGender(report.firstInfo?.gender)}
              </span>
              <span className="rounded-full border border-black/10 bg-white/70 px-3 py-1 text-sm">
                {report.firstInfo?.relation || "본인"}
              </span>
            </div>
          </section>

          <section className="bg-green-600 py-3 text-center">
            <h2 className="text-3xl font-bold text-white">사주해설</h2>
          </section>

          <section className="border-b border-border bg-gray-50 px-4 py-3 text-center text-sm text-text-secondary sm:px-6">
            각 제목을 클릭하면 해설이 펼쳐져요
          </section>

          <section className="divide-y divide-border">
            {sections.map((section, idx) => {
              const id = String(section.id || `section-${idx}`);
              const isOpen = openSectionId === id;
              return (
                <article key={id} className="bg-white">
                  <button
                    type="button"
                    className="flex w-full items-start gap-3 px-4 py-5 text-left sm:px-6"
                    onClick={() => setOpenSectionId(isOpen ? "" : id)}
                  >
                    <span className="mt-1 text-2xl text-pink-500">{section.icon || "✦"}</span>
                    <span className="flex-1 text-3xl font-bold leading-tight text-slate-800">
                      {section.title || "해설"}
                    </span>
                    <span className="mt-1 text-2xl text-slate-400">{isOpen ? "⌃" : "⌄"}</span>
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-6 pl-14 text-xl leading-relaxed text-slate-700 sm:px-6 sm:pl-16">
                      {section.body || "해설 내용이 준비 중입니다."}
                    </div>
                  )}
                </article>
              );
            })}
          </section>

          <div className="px-4 py-6 sm:px-6">
            <div className="flex gap-3">
              <Link href="/service/saju" className="flex-1">
                <Button variant="secondary" fullWidth>
                  사주 목록
                </Button>
              </Link>
              <Link href="/my-page" className="flex-1">
                <Button variant="secondary" fullWidth>
                  마이페이지
                </Button>
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
