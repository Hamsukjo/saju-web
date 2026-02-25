export const runtime = "nodejs";

import { NextResponse } from "next/server";

import { getDb } from "../../../lib/firebase/admin";
import { requireFirebaseUser } from "../../../lib/firebase/auth";

type FirstInfo = {
  name: string;
  relation: string;
  gender: "M" | "F";
  calendarType: "solar" | "lunar";
  birthDate: string; // YYYY-MM-DD
  birthTime: string | null; // HH:MM or null
  isLeapMonth?: boolean;
  useYajasi?: boolean;
};

function isValidDate(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function isValidTimeOrNull(value: unknown): value is string | null {
  return value === null || (typeof value === "string" && /^\d{2}:\d{2}$/.test(value));
}

function parseFirstInfo(body: unknown): FirstInfo {
  if (!body || typeof body !== "object") throw new Error("Invalid body");
  const b = body as Record<string, unknown>;

  const name = String(b.name || "").trim();
  const relation = String(b.relation || "").trim();
  const gender = b.gender;
  const calendarType = b.calendarType;
  const birthDate = b.birthDate;
  const birthTime = b.birthTime;

  if (!name) throw new Error("Missing name");
  if (!relation) throw new Error("Missing relation");
  if (gender !== "M" && gender !== "F") throw new Error("Invalid gender");
  if (calendarType !== "solar" && calendarType !== "lunar") throw new Error("Invalid calendarType");
  if (!isValidDate(birthDate)) throw new Error("Invalid birthDate");
  if (!isValidTimeOrNull(birthTime)) throw new Error("Invalid birthTime");

  const out: FirstInfo = {
    name,
    relation,
    gender,
    calendarType,
    birthDate,
    birthTime,
  };
  if (typeof b.isLeapMonth === "boolean") out.isLeapMonth = b.isLeapMonth;
  if (typeof b.useYajasi === "boolean") out.useYajasi = b.useYajasi;
  return out;
}

export async function GET(request: Request): Promise<Response> {
  try {
    const user = await requireFirebaseUser(request);
    const db = getDb();

    const snap = await db.collection("users").doc(user.uid).collection("members").get();
    const items = snap.docs.map((d) => d.data());

    return NextResponse.json({ items });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const status = message === "UNAUTHORIZED" ? 401 : 500;
    return NextResponse.json({ error: status === 401 ? "Unauthorized" : message }, { status });
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    const user = await requireFirebaseUser(request);
    const body = await request.json().catch(() => null);
    const firstInfo = parseFirstInfo(body);

    const db = getDb();
    const ref = db.collection("users").doc(user.uid).collection("members").doc();
    const now = new Date().toISOString();

    const doc = {
      memberId: ref.id,
      userId: user.uid,
      firstInfo,
      createdAt: now,
      updatedAt: now,
      isPaid: false,
    };

    await ref.set(doc, { merge: false });
    return NextResponse.json(doc, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (message.startsWith("Missing ") || message.startsWith("Invalid ")) {
      return NextResponse.json({ error: message }, { status: 400 });
    }
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

