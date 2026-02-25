export const runtime = "nodejs";

import { NextResponse } from "next/server";

import { getDb } from "../../../lib/firebase/admin";
import { requireFirebaseUser } from "../../../lib/firebase/auth";

export async function GET(request: Request): Promise<Response> {
  try {
    const user = await requireFirebaseUser(request);
    const db = getDb();

    const snap = await db
      .collection("users")
      .doc(user.uid)
      .collection("reports")
      .orderBy("createdAt", "desc")
      .get();

    const items = snap.docs.map((d) => d.data());
    return NextResponse.json({ items });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const status = message === "UNAUTHORIZED" ? 401 : 500;
    return NextResponse.json({ error: status === 401 ? "Unauthorized" : message }, { status });
  }
}
