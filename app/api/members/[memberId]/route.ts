export const runtime = "nodejs";

import { NextResponse } from "next/server";

import { getDb } from "../../../../lib/firebase/admin";
import { requireFirebaseUser } from "../../../../lib/firebase/auth";

export async function DELETE(request: Request, context: { params: { memberId: string } }): Promise<Response> {
  try {
    const user = await requireFirebaseUser(request);
    const memberId = String(context?.params?.memberId || "").trim();
    if (!memberId) {
      return NextResponse.json({ error: "Missing memberId" }, { status: 400 });
    }

    const db = getDb();
    const ref = db.collection("users").doc(user.uid).collection("members").doc(memberId);
    await ref.delete();

    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const status = message === "UNAUTHORIZED" ? 401 : 500;
    return NextResponse.json({ error: status === 401 ? "Unauthorized" : message }, { status });
  }
}

