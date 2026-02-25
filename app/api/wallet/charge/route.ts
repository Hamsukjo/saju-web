export const runtime = "nodejs";

import { NextResponse } from "next/server";

import { requireFirebaseUser } from "../../../../lib/firebase/auth";
import { getCoinPackageById } from "../../../../lib/wallet-packages";
import { WalletError, chargeWallet } from "../../../../lib/wallet";

function parseBody(body: unknown): { packageId: string } {
  if (!body || typeof body !== "object") throw new Error("Invalid body");
  const b = body as Record<string, unknown>;
  const packageId = String(b.packageId || "").trim();
  if (!packageId) throw new Error("Missing packageId");
  return { packageId };
}

export async function POST(request: Request): Promise<Response> {
  try {
    const user = await requireFirebaseUser(request);
    const body = await request.json().catch(() => null);
    const { packageId } = parseBody(body);
    const pkg = getCoinPackageById(packageId);
    if (!pkg) {
      return NextResponse.json({ error: "Invalid packageId" }, { status: 400 });
    }

    const totalCoins = pkg.coins + pkg.bonusCoins;
    const result = await chargeWallet({
      uid: user.uid,
      coins: totalCoins,
      amountKrw: pkg.priceKrw,
      packageId: pkg.id,
      method: "mock",
    });

    return NextResponse.json({
      ok: true,
      package: pkg,
      chargedCoins: totalCoins,
      balance: result.balance,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (err instanceof WalletError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    if (message.startsWith("Missing ") || message.startsWith("Invalid ")) {
      return NextResponse.json({ error: message }, { status: 400 });
    }
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
