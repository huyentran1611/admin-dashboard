'use client';

import { useSyncExternalStore } from 'react';

// The admin token is typed in by the administrator and kept only for the browser session:
// it is never part of the bundle or of NEXT_PUBLIC_* variables.
const KEY = 'optibot-admin-token';
const listeners = new Set<() => void>();

function emit(): void {
  listeners.forEach((listener) => listener());
}

export function getAdminToken(): string | null {
  return typeof window === 'undefined' ? null : window.sessionStorage.getItem(KEY);
}

export function setAdminToken(token: string): void {
  window.sessionStorage.setItem(KEY, token);
  emit();
}

export function clearAdminToken(): void {
  window.sessionStorage.removeItem(KEY);
  emit();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** undefined while rendering on the server, then the token or null. */
export function useAdminToken(): string | null | undefined {
  return useSyncExternalStore(subscribe, getAdminToken, () => undefined);
}
