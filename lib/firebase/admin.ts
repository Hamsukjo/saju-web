import { getAuth } from "firebase-admin/auth";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

import { assertFirebaseEnvReady } from "../env";

type ServiceAccountJson = {
  project_id?: string;
  client_email?: string;
  private_key?: string;
  [key: string]: unknown;
};

function parseServiceAccountFromEnv(): ServiceAccountJson | null {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  if (!raw) return null;
  try {
    return JSON.parse(raw) as ServiceAccountJson;
  } catch (err) {
    console.error("Invalid FIREBASE_SERVICE_ACCOUNT_KEY JSON:", err);
    return null;
  }
}

export function getFirebaseAdminApp() {
  if (getApps().length) return getApps()[0]!;

  assertFirebaseEnvReady();

  const svc = parseServiceAccountFromEnv();
  if (svc?.client_email && svc?.private_key) {
    return initializeApp({
      credential: cert({
        projectId: typeof svc.project_id === "string" ? svc.project_id : undefined,
        clientEmail: String(svc.client_email),
        privateKey: String(svc.private_key).replace(/\\n/g, "\n"),
      }),
    });
  }

  // Fallback to Application Default Credentials (GOOGLE_APPLICATION_CREDENTIALS).
  return initializeApp();
}

export function getDb() {
  return getFirestore(getFirebaseAdminApp());
}

export function getAdminAuth() {
  return getAuth(getFirebaseAdminApp());
}
