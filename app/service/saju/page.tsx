"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Button } from "../../components/ui/button";

import { getIdToken } from "../../lib/auth-token";

type MemberItem = {
  memberId: string;
  firstInfo?: {
    name?: string;
    relation?: string;
    birthDate?: string;
    calendarType?: string;
    birthTime?: string | null;
    gender?: string;
  };
  isPaid?: boolean;
};

type ReportItem = {
  reportId: string;
  memberId: string;
  createdAt?: string;
};

export default function SajuPage() {
  const [members, setMembers] = useState<MemberItem[]>([]);
  const [reportIdByMember, setReportIdByMember] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("불러오는 중...");
  const [isLoading, setIsLoading] = useState(true);

  const loadMembers = useCallback(async () => {
    const token = getIdToken();
    if (!token) {
      setMessage("로그인 후 이용해주세요.");
      setMembers([]);
      setIsLoading(false);
      return;
    }

    try {
      const [membersRes, reportsRes] = await Promise.all([
        fetch("/api/members", {
          headers: { authorization: `Bearer ${token}` },
        }),
        fetch("/api/reports", {
          headers: { authorization: `Bearer ${token}` },
        }),
      ]);
      const membersData = await membersRes.json();
      const reportsData = await reportsRes.json();
      if (!membersRes.ok) throw new Error(membersData?.error || String(membersRes.status));
      if (!reportsRes.ok) throw new Error(reportsData?.error || String(reportsRes.status));

      setMembers(
        Array.isArray(membersData?.items) ? (membersData.items as MemberItem[]) : []
      );

      const reports = Array.isArray(reportsData?.items)
        ? (reportsData.items as ReportItem[])
        : [];
      const map: Record<string, string> = {};
      for (const report of reports) {
        const memberId = String(report?.memberId || "");
        const reportId = String(report?.reportId || "");
        if (!memberId || !reportId) continue;
        // /api/reports is already ordered by createdAt desc; keep first per member.
        if (!map[memberId]) {
          map[memberId] = reportId;
        }
      }
      setReportIdByMember(map);

      setMessage("");
    } catch (err) {
      setMessage(
        `조회 실패: ${err instanceof Error ? err.message : String(err)}`
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMembers();
  }, [loadMembers]);

  async function onDelete(memberId: string) {
    const token = getIdToken();
    if (!token) return;
    if (!window.confirm("이 대상을 삭제할까요?")) return;

    const res = await fetch(`/api/members/${memberId}`, {
      method: "DELETE",
      headers: { authorization: `Bearer ${token}` },
    });

    if (res.ok) {
      void loadMembers();
    }
  }

  return (
    <div>
      {/* Title Bar */}
      <div className="bg-brand-blue px-4 py-5 sm:px-6">
        <h1 className="text-lg font-bold text-white sm:text-xl">사주 목록</h1>
      </div>

      {/* Add Button */}
      <div className="px-4 py-4 sm:px-6">
        <Link href="/service/saju/add-new-member">
          <Button fullWidth size="lg" className="font-bold">
            + 새로운 사주 추가하기
          </Button>
        </Link>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-brand-blue" />
        </div>
      )}

      {/* Members List */}
      {!isLoading && members.length > 0 && (
        <div className="divide-y divide-border">
          {members.map((item) => (
            <article
              key={item.memberId}
              className="flex items-center justify-between gap-3 px-4 py-4 sm:px-6"
            >
              <div className="min-w-0 flex-1">
                <h2 className="text-base font-bold text-text-primary sm:text-lg">
                  {item.firstInfo?.name || "이름없음"}
                </h2>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  <span className="rounded-full bg-bg-base px-2.5 py-0.5 text-xs text-text-secondary">
                    {item.firstInfo?.relation || "관계"}
                  </span>
                  <span className="rounded-full bg-bg-base px-2.5 py-0.5 text-xs text-text-secondary">
                    {item.firstInfo?.gender === "F"
                      ? "여성"
                      : item.firstInfo?.gender === "M"
                        ? "남성"
                        : "미정"}
                  </span>
                  <span className="rounded-full bg-bg-base px-2.5 py-0.5 text-xs text-text-secondary">
                    {item.firstInfo?.birthDate || "날짜 미입력"}
                  </span>
                  <span className="rounded-full bg-bg-base px-2.5 py-0.5 text-xs text-text-secondary">
                    {item.firstInfo?.calendarType === "lunar" ? "음력" : "양력"}
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 flex-col items-end gap-2">
                {item.isPaid ? (
                  reportIdByMember[item.memberId] ? (
                    <Link
                      href={`/reports/${encodeURIComponent(reportIdByMember[item.memberId])}`}
                    >
                      <span className="rounded-full border border-green-500 bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                        리포트 보기
                      </span>
                    </Link>
                  ) : (
                    <span className="rounded-full border border-green-400 bg-green-50 px-3 py-1 text-xs font-semibold text-green-600">
                      완료
                    </span>
                  )
                ) : (
                  <Link
                    href={`/payment?memberId=${encodeURIComponent(item.memberId)}`}
                  >
                    <span className="rounded-full border border-brand-blue bg-blue-50 px-3 py-1 text-xs font-semibold text-brand-blue">
                      결제하기
                    </span>
                  </Link>
                )}
                <button
                  type="button"
                  className="text-lg text-text-tertiary transition-colors hover:text-red-400"
                  onClick={() => void onDelete(item.memberId)}
                  aria-label="삭제"
                >
                  🗑
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && members.length === 0 && !message && (
        <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
          <span className="mb-3 text-4xl">📋</span>
          <p className="mb-1 text-base font-medium text-text-primary">
            아직 등록된 사주가 없어요
          </p>
          <p className="text-sm text-text-secondary">
            새로운 사주를 추가해보세요
          </p>
        </div>
      )}

      {/* Error Message */}
      {message && (
        <div className="mx-4 mt-2 rounded-xl bg-yellow-50 px-4 py-3 text-sm text-yellow-700 sm:mx-6">
          {message}
        </div>
      )}

      {/* FAB */}
      <Link
        href="/service/saju/add-new-member"
        className="fixed bottom-24 right-4 flex h-14 w-14 items-center justify-center rounded-full bg-brand-blue text-2xl text-white shadow-lg transition-transform hover:scale-110 active:scale-95 sm:right-[calc((100vw-760px)/2+16px)]"
        aria-label="새 사주 추가"
      >
        +
      </Link>
    </div>
  );
}
