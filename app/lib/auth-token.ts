"use client";

// Supabase handles session via cookies automatically with @supabase/ssr.
// This module provides a simple client-side check for UI rendering purposes.
// For actual auth operations, use the Supabase client directly.

import { createBrowserClient } from "@supabase/ssr";

function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createBrowserClient(url, key);
}

/** Check if a Supabase session exists (client-side). */
export async function isAuthenticated(): Promise<boolean> {
  const supabase = getSupabase();
  if (!supabase) return false;
  const { data } = await supabase.auth.getSession();
  return !!data.session;
}

/** Sign out from Supabase. */
export async function signOut(): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) return;
  await supabase.auth.signOut();
}

// --- Legacy compatibility (used by site-header, site-tabs) ---
// These will be removed once all components migrate to async Supabase checks.

const TOKEN_KEY = "supabase_session_flag";

export function saveIdToken(token: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function getIdToken(): string {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(TOKEN_KEY) || "";
}

export function clearIdToken(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_KEY);
}
