export const runtime = "nodejs";

import { NextResponse } from "next/server";

import { getDb } from "../../../../lib/firebase/admin";
import { requireFirebaseUser } from "../../../../lib/firebase/auth";
import { buildReportContent, type ReportFirstInfo } from "../../../../lib/reports/content";

type RouteContext = {
  params: Promise<{ reportId: string }>;
};

export async function GET(request: Request, context: RouteContext): Promise<Response> {
  try {
    const user = await requireFirebaseUser(request);
    const { reportId } = await context.params;

    if (!reportId) {
      return NextResponse.json({ error: "Missing reportId" }, { status: 400 });
    }

    const db = getDb();
    const ref = db.collection("users").doc(user.uid).collection("reports").doc(reportId);
    const snap = await ref.get();

    if (!snap.exists) {
      return NextResponse.json({ error: "Report not found" }, { status: 404 });
    }

    const report = (snap.data() || {}) as Record<string, unknown>;
    const memberId = String(report.memberId || "");
    const existingFirstInfo = (report.firstInfo || null) as ReportFirstInfo | null;
    const existingSections = Array.isArray(report.sections) ? report.sections : [];

    let firstInfo = existingFirstInfo;
    if (!firstInfo && memberId) {
      const memberSnap = await db.collection("users").doc(user.uid).collection("members").doc(memberId).get();
      if (memberSnap.exists) {
        const member = memberSnap.data() || {};
        firstInfo = ((member as Record<string, unknown>).firstInfo || null) as ReportFirstInfo | null;
      }
    }

    if (!existingSections.length) {
      const generated = buildReportContent(firstInfo || undefined);
      return NextResponse.json({
        ...report,
        firstInfo: firstInfo || undefined,
        title: String(report.title || generated.headline),
        summary: String(report.summary || generated.summary),
        sections: generated.sections,
      });
    }

    return NextResponse.json({
      ...report,
      firstInfo: firstInfo || undefined,
      sections: existingSections,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (message.startsWith("Missing ")) {
      return NextResponse.json({ error: message }, { status: 400 });
    }
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

