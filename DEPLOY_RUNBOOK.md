# Production Runbook (Next.js + Firebase)

## 1) Architecture Decision
- Keep current stack: Next.js Route Handlers + Firebase Auth/Firestore
- Rails is not required for this project scope and would increase migration/ops complexity.

## 2) Required Environment
- One credential source:
  - FIREBASE_SERVICE_ACCOUNT_KEY (JSON string) OR
  - GOOGLE_APPLICATION_CREDENTIALS (path)
- Optional:
  - ENABLE_DEBUG_API=true only for temporary debug

## 3) Security Defaults Implemented
- Firestore rules: deny-by-default, owner-only user data access
- Debug APIs blocked in production unless ENABLE_DEBUG_API=true
- Basic security headers enabled in `next.config.mjs`

## 4) One-Command Verification
- `npm run verify:all`
  - preflight checks
  - typecheck + production build
  - Firestore read/write/delete smoke test

## 5) Firestore Deploy
- `npm run deploy:firestore`
- Uses project `saju-web-774c2`

## 6) Deploy Checklist (Vercel recommended)
1. Set env vars in Vercel:
   - FIREBASE_SERVICE_ACCOUNT_KEY (recommended)
   - ENABLE_DEBUG_API=false
2. Deploy latest build
3. Check `/api/health`
4. Run authenticated members API test
5. Confirm Firestore rules/indexes already deployed

## 7) Local Commands
- `npm run preflight`
- `npm run verify`
- `npm run smoke:db`
- `npm run ops:snapshot`
