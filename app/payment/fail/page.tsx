"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "../../components/ui/button";

export default function PaymentFailPage() {
  const [reason, setReason] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code") || "";
    const message = params.get("message") || "";
    const reasonText = [code, message].filter(Boolean).join(" - ");
    setReason(reasonText);
  }, []);

  return (
    <div className="flex flex-col items-center px-4 py-20 text-center sm:px-6">
      <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-red-50">
        <span className="text-4xl">?</span>
      </div>
      <h1 className="mb-2 text-xl font-bold text-text-primary">
        결제에 실패했어요
      </h1>
      <p className="mb-4 text-sm text-text-secondary">
        처리 중 오류가 발생했습니다. 다시 시도해주세요.
      </p>

      {reason && (
        <div className="mb-8 w-full max-w-xs rounded-xl bg-yellow-50 px-4 py-3 text-left text-xs text-yellow-700">
          {reason}
        </div>
      )}

      <div className="flex w-full max-w-xs gap-3">
        <Link href="/payment" className="flex-1">
          <Button fullWidth size="lg" className="font-bold">
            다시 시도
          </Button>
        </Link>
        <Link href="/service/saju" className="flex-1">
          <Button variant="secondary" fullWidth size="lg">
            목록으로
          </Button>
        </Link>
      </div>
    </div>
  );
}

