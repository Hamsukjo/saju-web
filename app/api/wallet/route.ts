export const runtime = "nodejs";

import { NextResponse } from "next/server";

import { requireFirebaseUser } from "../../../lib/firebase/auth";
import { getWallet, getWalletTransactions } from "../../../lib/wallet";

export async function GET(request: Request): Promise<Response> {
  try {
    const user = await requireFirebaseUser(request);
    const [wallet, transactions] = await Promise.all([
      getWallet(user.uid),
      getWalletTransactions(user.uid, 20),
    ]);
    return NextResponse.json({
      balance: wallet.balance,
      transactions,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const status = message === "UNAUTHORIZED" ? 401 : 500;
    return NextResponse.json({ error: status === 401 ? "Unauthorized" : message }, { status });
  }
}
