"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";

import { getIdToken } from "../../lib/auth-token";
import { clearLastMemberId } from "../../lib/payment-state";

type Report = {
  reportId: string;
  memberId: string;
  title?: string;
  summary?: string;
  createdAt?: string;
  status?: string;
};

const PAYMENT_PROVIDER = process.env.NEXT_PUBLIC_PAYMENT_PROVIDER === "toss" ? "toss" : "mock";

export default function PaymentCompletePage() {
  const [report, setReport] = useState<Report | null>(null);
  const [reportId, setReportId] = useState("");
  const [message, setMessage] = useState("결제 결과를 불러오는 중...");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function run() {
      const params = new URLSearchParams(window.location.search);
      const reportIdParam = params.get("reportId") || "";
      const memberId = params.get("memberId") || "";
      const paymentKey = params.get("paymentKey") || "";
      const orderId = params.get("orderId") || "";
      const amountRaw = params.get("amount") || "";

      const token = getIdToken();
      if (!token) {
        setMessage("로그인이 필요합니다.");
        setIsLoading(false);
        return;
      }

      async function loadReport(id: string) {
        const res = await fetch(`/api/reports/${encodeURIComponent(id)}`, {
          headers: { authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || res.status);

        setReportId(id);
        setReport(data as Report);
        setMessage("");
      }

      try {
        if (reportIdParam) {
          await loadReport(reportIdParam);
          return;
        }

        if (
          PAYMENT_PROVIDER === "toss" &&
          memberId &&
          paymentKey &&
          orderId &&
          amountRaw
        ) {
          const amount = Number(amountRaw);
          if (!Number.isFinite(amount) || amount <= 0) {
            throw new Error("잘못된 결제 금액입니다.");
          }

          const res = await fetch("/api/payments/complete", {
            method: "POST",
            headers: {
              "content-type": "application/json",
              authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              memberId,
              paymentKey,
              orderId,
              amount,
            }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data?.error || res.status);

          const confirmedReport = (data?.report || null) as Report | null;
          const newReportId = String(confirmedReport?.reportId || "");
          if (!newReportId) {
            throw new Error("결제 완료 후 리포트 정보가 없습니다.");
          }

          clearLastMemberId();
          setReportId(newReportId);
          setReport(confirmedReport);
          setMessage("");
          window.history.replaceState({}, "", `/payment/complete?reportId=${encodeURIComponent(newReportId)}`);
          return;
        }

        setMessage("결제 결과 정보가 없습니다.");
      } catch (err) {
        setMessage(`조회 실패: ${err instanceof Error ? err.message : String(err)}`);
      } finally {
        setIsLoading(false);
      }
    }

    void run();
  }, []);

  return (
    <div className="flex flex-col items-center px-4 py-10 text-center sm:px-6">
      <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-green-50">
        <span className="text-4xl">?</span>
      </div>
      <h1 className="mb-2 text-xl font-bold text-text-primary">
        결제가 완료되었어요!
      </h1>
      <p className="mb-6 text-sm text-text-secondary">
        진단 리포트가 생성되었습니다.
      </p>

      {isLoading && (
        <div className="py-4">
          <div className="h-6 w-6 animate-spin rounded-full border-3 border-gray-200 border-t-brand-blue" />
        </div>
      )}

      {message && (
        <div className="mb-4 w-full rounded-xl bg-yellow-50 px-4 py-3 text-sm text-yellow-700">
          {message}
        </div>
      )}

      {report && (
        <Card className="mb-6 w-full text-left">
          <CardContent className="p-4">
            <h2 className="mb-1 text-base font-bold text-text-primary">
              {report.title || "진단 리포트"}
            </h2>
            <p className="text-sm text-text-secondary">
              {report.summary || "리포트 요약이 표시됩니다."}
            </p>
          </CardContent>
        </Card>
      )}

      <div className="flex w-full gap-3">
        {reportId ? (
          <Link
            href={`/reports/${encodeURIComponent(reportId)}`}
            className="flex-1"
          >
            <Button fullWidth size="lg" className="font-bold">
              리포트 보기
            </Button>
          </Link>
        ) : (
          <Link href="/my-page" className="flex-1">
            <Button fullWidth size="lg" className="font-bold">
              마이페이지
            </Button>
          </Link>
        )}
        <Link href="/" className="flex-1">
          <Button variant="secondary" fullWidth size="lg">
            홈
          </Button>
        </Link>
      </div>
    </div>
  );
}

