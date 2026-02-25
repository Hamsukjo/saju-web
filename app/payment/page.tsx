"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";

import { getIdToken } from "../lib/auth-token";
import {
  clearLastMemberId,
  getLastMemberId,
  setLastMemberId,
} from "../lib/payment-state";

type MemberItem = {
  memberId: string;
  firstInfo?: {
    name?: string;
    relation?: string;
  };
  isPaid?: boolean;
};

const REPORT_COST_COINS = Number(process.env.NEXT_PUBLIC_REPORT_COST_COINS || 10);

export default function PaymentPage() {
  const [memberId, setMemberId] = useState("");
  const [queryMemberId, setQueryMemberId] = useState("");
  const [members, setMembers] = useState<MemberItem[]>([]);
  const [coinBalance, setCoinBalance] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadingMembers, setLoadingMembers] = useState(true);
  const [message, setMessage] = useState("");

  const router = useRouter();

  const unpaidMembers = useMemo(
    () => members.filter((item) => !item.isPaid),
    [members],
  );

  const selectedMember = useMemo(
    () => members.find((item) => item.memberId === memberId),
    [members, memberId],
  );

  const hasEnoughCoins = coinBalance >= REPORT_COST_COINS;

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = params.get("memberId") || "";
    setQueryMemberId(fromQuery);
  }, []);

  useEffect(() => {
    async function loadData() {
      const token = getIdToken();
      if (!token) {
        setLoadingMembers(false);
        return;
      }

      setLoadingMembers(true);
      try {
        const [membersRes, walletRes] = await Promise.all([
          fetch("/api/members", {
            headers: { authorization: `Bearer ${token}` },
          }),
          fetch("/api/wallet", {
            headers: { authorization: `Bearer ${token}` },
          }),
        ]);

        const membersData = await membersRes.json();
        const walletData = await walletRes.json();

        if (!membersRes.ok) throw new Error(membersData?.error || String(membersRes.status));
        if (!walletRes.ok) throw new Error(walletData?.error || String(walletRes.status));

        const items = Array.isArray(membersData?.items)
          ? (membersData.items as MemberItem[])
          : [];
        setMembers(items);
        setCoinBalance(Number(walletData?.balance || 0));

        const preferred = queryMemberId || getLastMemberId();
        if (preferred && items.some((item) => item.memberId === preferred)) {
          setMemberId(preferred);
          setLastMemberId(preferred);
          return;
        }

        const unpaid = items.find((item) => !item.isPaid);
        if (unpaid?.memberId) {
          setMemberId(unpaid.memberId);
          setLastMemberId(unpaid.memberId);
        }
      } catch (err) {
        setMessage(
          `조회 실패: ${err instanceof Error ? err.message : String(err)}`,
        );
      } finally {
        setLoadingMembers(false);
      }
    }

    void loadData();
  }, [queryMemberId]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const token = getIdToken();
    if (!token) {
      setMessage("로그인이 필요합니다.");
      return;
    }

    const trimmedMemberId = memberId.trim();
    if (!trimmedMemberId) {
      setMessage("결제할 대상을 선택해주세요.");
      return;
    }

    if (!hasEnoughCoins) {
      setMessage("코인이 부족합니다. 코인을 충전해주세요.");
      return;
    }

    setLoading(true);
    setMessage("");
    try {
      const res = await fetch("/api/payments/complete", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ memberId: trimmedMemberId }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 402) {
          const balance = Number(data?.balance || 0);
          setCoinBalance(balance);
          setMessage("코인이 부족합니다. 코인을 충전해주세요.");
          return;
        }
        setMessage(`결제 실패: ${data?.error || res.status}`);
        return;
      }

      const reportId = String(data?.report?.reportId || "");
      const balance = Number(data?.balance || coinBalance - REPORT_COST_COINS);
      setCoinBalance(balance);
      clearLastMemberId();
      router.push(
        `/payment/complete?reportId=${encodeURIComponent(reportId)}`,
      );
    } catch (err) {
      setMessage(
        `오류: ${err instanceof Error ? err.message : String(err)}`,
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="px-4 py-6 sm:px-6">
      <h1 className="mb-1 text-xl font-bold text-text-primary sm:text-2xl">
        리포트 결제
      </h1>
      <p className="mb-4 text-sm text-text-secondary">
        코인으로 진단 리포트를 결제할 수 있어요.
      </p>

      <Card className="mb-6 border-brand-blue/20">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-text-tertiary">내 코인</p>
              <p className="text-2xl font-bold text-text-primary">{coinBalance}코인</p>
            </div>
            <Link href="/my-page/coins">
              <Button size="sm" className="font-bold">코인 충전</Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {loadingMembers && (
        <div className="flex items-center justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-brand-blue" />
        </div>
      )}

      {!loadingMembers && unpaidMembers.length > 0 && (
        <div className="mb-6 space-y-2">
          <label className="mb-1.5 block text-sm font-medium text-text-primary">
            결제 대상 선택
          </label>
          {unpaidMembers.map((item) => (
            <button
              key={item.memberId}
              type="button"
              onClick={() => {
                setMemberId(item.memberId);
                setLastMemberId(item.memberId);
              }}
              className={`w-full rounded-xl border px-4 py-3.5 text-left transition-all ${item.memberId === memberId
                ? "border-brand-blue bg-blue-50 shadow-sm"
                : "border-border bg-white hover:border-brand-blue/40"
                }`}
            >
              <span className="block text-base font-bold text-text-primary">
                {item.firstInfo?.name || "이름없음"}
              </span>
              <span className="text-xs text-text-secondary">
                {item.firstInfo?.relation || "관계없음"}
              </span>
            </button>
          ))}
        </div>
      )}

      {!loadingMembers && unpaidMembers.length === 0 && members.length > 0 && (
        <Card className="mb-6">
          <CardContent className="flex flex-col items-center py-8 text-center">
            <span className="mb-2 text-3xl">✅</span>
            <p className="text-sm text-text-secondary">
              모든 대상의 결제가 완료되었어요
            </p>
          </CardContent>
        </Card>
      )}

      {selectedMember && (
        <Card className="mb-6 border-brand-blue/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-text-tertiary">차감 코인</p>
                <p className="text-2xl font-bold text-text-primary">
                  {REPORT_COST_COINS}
                  <span className="text-base font-medium">코인</span>
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-text-tertiary">대상</p>
                <p className="text-base font-bold text-text-primary">
                  {selectedMember.firstInfo?.name || "이름없음"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <form onSubmit={onSubmit}>
        <Button
          type="submit"
          fullWidth
          size="lg"
          disabled={loading || loadingMembers || !memberId || !hasEnoughCoins}
          className="font-bold"
        >
          {loading ? "처리 중..." : `${REPORT_COST_COINS}코인으로 결제하기`}
        </Button>
      </form>

      {!hasEnoughCoins && (
        <p className="mt-2 text-center text-xs text-red-500">
          코인이 부족합니다. 코인 충전 후 다시 시도해주세요.
        </p>
      )}

      {message && (
        <div
          className={`mt-4 rounded-xl px-4 py-3 text-sm font-medium ${message.includes("실패") || message.includes("오류") || message.includes("부족")
            ? "bg-red-50 text-red-600"
            : "bg-blue-50 text-brand-blue"
            }`}
        >
          {message}
        </div>
      )}

      <div className="mt-6 flex gap-3">
        <Link href="/my-page" className="flex-1">
          <Button
            type="button"
            variant="secondary"
            fullWidth
            className="text-sm"
          >
            마이페이지
          </Button>
        </Link>
        <Link href="/my-page/coins" className="flex-1">
          <Button
            type="button"
            variant="secondary"
            fullWidth
            className="text-sm"
          >
            코인 충전
          </Button>
        </Link>
      </div>
    </div>
  );
}
