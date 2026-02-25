import { getDb } from "./firebase/admin";

export class WalletError extends Error {
  status: number;
  balance?: number;

  constructor(message: string, status = 400, balance?: number) {
    super(message);
    this.status = status;
    this.balance = balance;
  }
}

type ChargeInput = {
  uid: string;
  coins: number;
  amountKrw: number;
  packageId: string;
  method?: "mock" | "toss";
};

type SpendInput = {
  uid: string;
  coins: number;
  purpose: string;
  refId?: string;
};

export async function getWallet(uid: string): Promise<{ balance: number }> {
  const db = getDb();
  const userRef = db.collection("users").doc(uid);
  const snap = await userRef.get();
  const raw = Number((snap.data() as Record<string, unknown> | undefined)?.coinBalance || 0);
  const balance = Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 0;
  return { balance };
}

export async function getWalletTransactions(uid: string, limit = 20): Promise<Record<string, unknown>[]> {
  const db = getDb();
  const snap = await db
    .collection("users")
    .doc(uid)
    .collection("wallet_transactions")
    .orderBy("createdAt", "desc")
    .limit(limit)
    .get();
  return snap.docs.map((doc) => doc.data() as Record<string, unknown>);
}

export async function chargeWallet(input: ChargeInput): Promise<{ balance: number }> {
  const { uid, coins, amountKrw, packageId } = input;
  const method = input.method || "mock";
  if (coins <= 0) throw new WalletError("Invalid coin amount");
  if (amountKrw <= 0) throw new WalletError("Invalid amount");

  const db = getDb();
  const userRef = db.collection("users").doc(uid);
  const txRef = userRef.collection("wallet_transactions").doc();
  let nextBalance = 0;

  await db.runTransaction(async (tx) => {
    const userSnap = await tx.get(userRef);
    const currentRaw = Number((userSnap.data() as Record<string, unknown> | undefined)?.coinBalance || 0);
    const current = Number.isFinite(currentRaw) && currentRaw > 0 ? Math.floor(currentRaw) : 0;
    nextBalance = current + coins;
    const now = new Date().toISOString();

    tx.set(
      userRef,
      {
        coinBalance: nextBalance,
        walletUpdatedAt: now,
      },
      { merge: true },
    );

    tx.set(txRef, {
      txId: txRef.id,
      type: "charge",
      uid,
      deltaCoins: coins,
      amountKrw,
      method,
      packageId,
      createdAt: now,
    });
  });

  return { balance: nextBalance };
}

export async function spendWallet(input: SpendInput): Promise<{ balance: number }> {
  const { uid, coins, purpose, refId } = input;
  if (coins <= 0) throw new WalletError("Invalid coin amount");

  const db = getDb();
  const userRef = db.collection("users").doc(uid);
  const txRef = userRef.collection("wallet_transactions").doc();
  let nextBalance = 0;

  await db.runTransaction(async (tx) => {
    const userSnap = await tx.get(userRef);
    const currentRaw = Number((userSnap.data() as Record<string, unknown> | undefined)?.coinBalance || 0);
    const current = Number.isFinite(currentRaw) && currentRaw > 0 ? Math.floor(currentRaw) : 0;

    if (current < coins) {
      throw new WalletError("INSUFFICIENT_COINS", 402, current);
    }

    nextBalance = current - coins;
    const now = new Date().toISOString();

    tx.set(
      userRef,
      {
        coinBalance: nextBalance,
        walletUpdatedAt: now,
      },
      { merge: true },
    );

    tx.set(txRef, {
      txId: txRef.id,
      type: "spend",
      uid,
      deltaCoins: -coins,
      purpose,
      refId: refId || "",
      createdAt: now,
    });
  });

  return { balance: nextBalance };
}
