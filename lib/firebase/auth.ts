import type { DecodedIdToken } from "firebase-admin/auth";

import { getAdminAuth } from "./admin";

export function getBearerToken(request: Request): string | null {
  const auth = request.headers.get("authorization") || "";
  const m = auth.match(/^Bearer\s+(.+)$/i);
  return m ? m[1] : null;
}

export async function requireFirebaseUser(request: Request): Promise<DecodedIdToken> {
  const token = getBearerToken(request);
  if (!token) {
    throw new Error("UNAUTHORIZED");
  }
  return getAdminAuth().verifyIdToken(token);
}

