const required = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY"
];

const missing = required.filter((name) => !process.env[name]);

if (missing.length > 0) {
  console.error("[check-env] Missing required environment variables:");
  missing.forEach((name) => console.error(`  - ${name}`));
  process.exit(1);
}

console.log("[check-env] OK: Supabase environment variables configured.");
