export function isProduction(): boolean {
  return process.env.NODE_ENV === "production";
}

export function isDebugApiEnabled(): boolean {
  if (!isProduction()) return true;
  return process.env.ENABLE_DEBUG_API === "true";
}

export function hasFirebaseCredentialSource(): boolean {
  const fromJson = Boolean(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
  const fromFile = Boolean(process.env.GOOGLE_APPLICATION_CREDENTIALS);
  return fromJson || fromFile;
}

export function assertFirebaseEnvReady(): void {
  if (!isProduction()) return;
  if (hasFirebaseCredentialSource()) return;

  throw new Error(
    "Firebase admin credentials are missing. Set FIREBASE_SERVICE_ACCOUNT_KEY or GOOGLE_APPLICATION_CREDENTIALS."
  );
}
