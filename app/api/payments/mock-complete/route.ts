export const runtime = "nodejs";

import { NextResponse } from "next/server";

import { requireFirebaseUser } from "../../../../lib/firebase/auth";
import { completeMemberPayment, PaymentFlowError } from "../../../../lib/payments/complete";

function parseBody(body: unknown): { memberId: string } {
  if (!body || typeof body !== "object") throw new Error("Invalid body");
  const b = body as Record<string, unknown>;
  const memberId = String(b.memberId || "").trim();
  if (!memberId) throw new Error("Missing memberId");
  return { memberId };
}

export async function POST(request: Request): Promise<Response> {
  try {
    const user = await requireFirebaseUser(request);
    const body = await request.json().catch(() => null);
    const { memberId } = parseBody(body);

    const result = await completeMemberPayment({
      uid: user.uid,
      memberId,
      payment: {
        provider: "mock",
      },
    });

    return NextResponse.json({ ok: true, provider: "mock", report: result.report });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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
