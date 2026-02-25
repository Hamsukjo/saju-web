export const runtime = "nodejs";

import { NextResponse } from "next/server";

import { hasFirebaseCredentialSource, isProduction } from "../../../lib/env";

export async function GET(): Promise<Response> {
  return NextResponse.json({
    ok: true,
    env: process.env.NODE_ENV || "development",
    production: isProduction(),
    firebaseCredentialConfigured: hasFirebaseCredentialSource(),
    now: new Date().toISOString(),
  });
}
