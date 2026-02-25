"use client";

const KEY = "last_member_id";

export function setLastMemberId(memberId: string): void {
  if (!memberId) return;
  localStorage.setItem(KEY, memberId);
}

export function getLastMemberId(): string {
  return localStorage.getItem(KEY) || "";
}

export function clearLastMemberId(): void {
  localStorage.removeItem(KEY);
}

