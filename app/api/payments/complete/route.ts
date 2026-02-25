export const runtime = "nodejs";

import { NextResponse } from "next/server";

import { requireFirebaseUser } from "../../../../lib/firebase/auth";
import {
  completeMemberPayment,
  PaymentFlowError,
} from "../../../../lib/payments/complete";
import { WalletError, spendWallet } from "../../../../lib/wallet";

type CompleteBody = {
  memberId: string;
};

function parseBody(body: unknown): CompleteBody {
  if (!body || typeof body !== "object") {
    throw new Error("Invalid body");
  }

  const b = body as Record<string, unknown>;
  const memberId = String(b.memberId || "").trim();
  if (!memberId) throw new Error("Missing memberId");

  return { memberId };
}

function getReportCostCoins(): number {
  const raw = Number(process.env.REPORT_COST_COINS || 10);
  if (!Number.isFinite(raw) || raw <= 0) return 10;
  return Math.floor(raw);
}

export async function POST(request: Request): Promise<Response> {
  try {
    const user = await requireFirebaseUser(request);
    const body = await request.json().catch(() => null);
    const parsed = parseBody(body);
    const costCoins = getReportCostCoins();

    const wallet = await spendWallet({
      uid: user.uid,
      coins: costCoins,
      purpose: "report_purchase",
      refId: parsed.memberId,
    });

    const result = await completeMemberPayment({
      uid: user.uid,
      memberId: parsed.memberId,
      payment: {
        provider: "coin",
        amount: costCoins,
      },
    });

    return NextResponse.json({
      ok: true,
      provider: "coin",
      costCoins,
      balance: wallet.balance,
      report: result.report,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (err instanceof WalletError) {
      return NextResponse.json(
        {
          error: err.message,
          balance: err.balance,
        },
        { status: err.status },
      );
    }
    if (err instanceof PaymentFlowError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    if (message.startsWith("Missing ") || message.startsWith("Invalid ")) {
      return NextResponse.json({ error: message }, { status: 400 });
    }
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
