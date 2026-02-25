import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const checks = [];

function ok(name, detail = "") {
  checks.push({ name, ok: true, detail });
}

function fail(name, detail = "") {
  checks.push({ name, ok: false, detail });
}

function exists(rel) {
  return fs.existsSync(path.join(root, rel));
}

// Check no leftover public/_next
if (exists("public/_next")) {
  fail("public/_next forbidden", "Rename or remove public/_next to avoid Next.js route conflict");
} else {
  ok("public/_next forbidden", "clean");
}

// Check Supabase env vars
if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
  ok("supabase env vars", "configured");
} else {
  fail("supabase env vars", "Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY");
}

// Check essential project files
const requiredFiles = ["package.json", "next.config.mjs", "tailwind.config.ts"];
for (const f of requiredFiles) {
  if (exists(f)) ok(`file:${f}`);
  else fail(`file:${f}`, "missing");
}

// Check backend exists
if (exists("backend/main.py")) {
  ok("backend", "FastAPI main.py found");
} else {
  fail("backend", "backend/main.py missing");
}

const hasFail = checks.some((c) => !c.ok);
for (const c of checks) {
  const mark = c.ok ? "[OK]" : "[FAIL]";
  console.log(`${mark} ${c.name}${c.detail ? ` - ${c.detail}` : ""}`);
}

if (hasFail) process.exit(1);
console.log("[preflight] all checks passed");
