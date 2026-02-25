export const runtime = "nodejs";

import { NextResponse } from "next/server";

import { getDb } from "../../../../../lib/firebase/admin";
import { isDebugApiEnabled } from "../../../../../lib/env";

export async function GET(): Promise<Response> {
  if (!isDebugApiEnabled()) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const now = new Date().toISOString();

  try {
    const db = getDb();
    const ref = db.collection("_debug").doc("ping");
    await ref.set({ now }, { merge: true });
    const snap = await ref.get();

    return NextResponse.json({
      ok: true,
      now,
      data: snap.exists ? snap.data() : null,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      { ok: false, error: message },
      {
        status: 500,
      }
    );
  }
}
