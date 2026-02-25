export const runtime = "nodejs";

import { NextResponse } from "next/server";

import { getAdminAuth } from "../../../../../lib/firebase/admin";
import { isDebugApiEnabled } from "../../../../../lib/env";

function getBearerToken(request: Request): string | null {
  const auth = request.headers.get("authorization") || "";
  const m = auth.match(/^Bearer\s+(.+)$/i);
  return m ? m[1] : null;
}

export async function GET(request: Request): Promise<Response> {
  if (!isDebugApiEnabled()) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const token = getBearerToken(request);
  if (!token) {
    return NextResponse.json({ ok: false, error: "Missing Authorization: Bearer <token>" }, { status: 401 });
  }

  try {
    const auth = getAdminAuth();
    const decoded = await auth.verifyIdToken(token);
    return NextResponse.json({ ok: true, uid: decoded.uid, decoded });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ ok: false, error: message }, { status: 401 });
  }
}
