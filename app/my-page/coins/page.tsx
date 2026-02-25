"use client";

import { useEffect, useState } from "react";
import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";
import { getIdToken } from "../../lib/auth-token";

type CoinPackage = {
  id: string;
  name: string;
  coins: number;
  bonusCoins: number;
  priceKrw: number;
};

const PACKAGES: CoinPackage[] = [
  { id: "starter", name: "스타터", coins: 10, bonusCoins: 0, priceKrw: 990 },
  { id: "value", name: "밸류", coins: 30, bonusCoins: 3, priceKrw: 2900 },
  { id: "pro", name: "프로", coins: 50, bonusCoins: 8, priceKrw: 4900 },
];

export default function CoinsPage() {
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [chargingId, setChargingId] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadWallet() {
      const token = getIdToken();
      if (!token) {
        setMessage("로그인이 필요합니다.");
        setLoading(false);
        return;
      }
      try {
        const res = await fetch("/api/wallet", {
          headers: { authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || String(res.status));
        setBalance(Number(data?.balance || 0));
      } catch (err) {
        setMessage(
          `조회 실패: ${err instanceof Error ? err.message : String(err)}`,
        );
      } finally {
        setLoading(false);
      }
    }

    void loadWallet();
  }, []);

  async function onCharge(packageId: string) {
    const token = getIdToken();
    if (!token) {
      setMessage("로그인이 필요합니다.");
      return;
    }
    setChargingId(packageId);
    setMessage("");
    try {
      const res = await fetch("/api/wallet/charge", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ packageId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || String(res.status));
      setBalance(Number(data?.balance || 0));
      setMessage(`충전 완료: +${Number(data?.chargedCoins || 0)}코인`);
    } catch (err) {
      setMessage(
        `충전 실패: ${err instanceof Error ? err.message : String(err)}`,
      );
    } finally {
      setChargingId("");
    }
  }

  return (
    <div className="px-4 py-6 sm:px-6">
      <h1 className="mb-1 text-xl font-bold text-text-primary sm:text-2xl">
        코인 충전
      </h1>
      <p className="mb-4 text-sm text-text-secondary">
        코인을 충전한 뒤 리포트를 결제하세요.
      </p>

      <Card className="mb-6 border-brand-blue/20">
        <CardContent className="p-4">
          <p className="text-xs text-text-tertiary">현재 보유 코인</p>
          <p className="text-2xl font-bold text-text-primary">
            {loading ? "-" : `${balance}코인`}
          </p>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {PACKAGES.map((pkg) => {
          const totalCoins = pkg.coins + pkg.bonusCoins;
          return (
            <Card key={pkg.id}>
              <CardContent className="flex items-center justify-between p-4">
                <div>
                  <p className="text-base font-bold text-text-primary">{pkg.name}</p>
                  <p className="text-sm text-text-secondary">
                    {pkg.coins}코인
                    {pkg.bonusCoins > 0 ? ` + 보너스 ${pkg.bonusCoins}코인` : ""}
                  </p>
                  <p className="text-xs text-text-tertiary">{pkg.priceKrw.toLocaleString()}원</p>
                </div>
                <Button
                  type="button"
                  onClick={() => void onCharge(pkg.id)}
                  disabled={chargingId === pkg.id}
                  className="font-bold"
                >
                  {chargingId === pkg.id ? "충전 중..." : `${totalCoins}코인 충전`}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {message && (
        <div
          className={`mt-4 rounded-xl px-4 py-3 text-sm font-medium ${
            message.includes("실패")
              ? "bg-red-50 text-red-600"
              : "bg-green-50 text-green-600"
          }`}
        >
          {message}
        </div>
      )}
    </div>
  );
}
