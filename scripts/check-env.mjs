const required = [
  "FIREBASE_SERVICE_ACCOUNT_KEY",
  "GOOGLE_APPLICATION_CREDENTIALS"
];

const hasAny = required.some((name) => Boolean(process.env[name]));

if (!hasAny) {
  console.error("[check-env] Missing Firebase admin credential source.");
  console.error("Set FIREBASE_SERVICE_ACCOUNT_KEY or GOOGLE_APPLICATION_CREDENTIALS.");
  process.exit(1);
}

console.log("[check-env] OK: Firebase admin credential source configured.");
