import { initializeApp, cert, applicationDefault, getApps } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import fs from "node:fs";

function getAdminApp() {
  if (getApps().length) return getApps()[0];

  const keyPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  const rawKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;

  if (rawKey) {
    const svc = JSON.parse(rawKey);
    return initializeApp({
      credential: cert({
        projectId: svc.project_id,
        clientEmail: svc.client_email,
        privateKey: String(svc.private_key || "").replace(/\\n/g, "\n"),
      }),
    });
  }

  if (keyPath && fs.existsSync(keyPath)) {
    return initializeApp({ credential: applicationDefault() });
  }

  throw new Error("Missing Firebase credentials. Set FIREBASE_SERVICE_ACCOUNT_KEY or GOOGLE_APPLICATION_CREDENTIALS.");
}

async function main() {
  getAdminApp();
  const db = getFirestore();

  const ref = db.collection("_ops").doc("smoke_test");
  const now = new Date().toISOString();

  await ref.set({ ok: true, now, source: "scripts/smoke-firestore.mjs" }, { merge: true });
  const snap = await ref.get();

  if (!snap.exists) throw new Error("Smoke write/read failed: document missing after set");

  await ref.delete();

  console.log("[smoke:db] OK", { now });
}

main().catch((err) => {
  console.error("[smoke:db] FAIL", err?.message || err);
  process.exit(1);
});
