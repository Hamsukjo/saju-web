import fs from "node:fs";

const lines = [];
lines.push("# Ops Snapshot");
lines.push(`generated_at: ${new Date().toISOString()}`);
lines.push(`node_env: ${process.env.NODE_ENV || "development"}`);
lines.push(`has_firebase_service_account_key: ${Boolean(process.env.FIREBASE_SERVICE_ACCOUNT_KEY)}`);
lines.push(`has_google_application_credentials: ${Boolean(process.env.GOOGLE_APPLICATION_CREDENTIALS)}`);
lines.push(`has_firebaserc: ${fs.existsSync('.firebaserc')}`);
lines.push(`has_firestore_rules: ${fs.existsSync('firestore.rules')}`);
lines.push(`has_firestore_indexes: ${fs.existsSync('firestore.indexes.json')}`);
lines.push(`has_public__next: ${fs.existsSync('public/_next')}`);

console.log(lines.join("\n"));
