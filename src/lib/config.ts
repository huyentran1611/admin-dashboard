// Every value comes from .env (NEXT_PUBLIC_* are inlined at build time, so each is read by its literal name).
// A missing or invalid value throws instead of falling back to a default.

function required(name: string, value: string | undefined): string {
  if (!value || value.trim() === '') throw new Error(`${name} is required`);
  return value.trim();
}

function positiveInt(name: string, value: string | undefined): number {
  const parsed = Number(required(name, value));
  if (!Number.isInteger(parsed) || parsed < 1) throw new Error(`${name} must be a positive integer`);
  return parsed;
}

export const config = {
  apiUrl: () => required('NEXT_PUBLIC_API_URL', process.env.NEXT_PUBLIC_API_URL).replace(/\/+$/, ''),
  pageSize: () => positiveInt('NEXT_PUBLIC_PAGE_SIZE', process.env.NEXT_PUBLIC_PAGE_SIZE),
  syncPollMs: () => positiveInt('NEXT_PUBLIC_SYNC_POLL_MS', process.env.NEXT_PUBLIC_SYNC_POLL_MS),
  /** Optional: when set, the login page offers a button that fills in this token (demo deployments only). */
  demoAdminToken: () => process.env.NEXT_PUBLIC_DEMO_ADMIN_TOKEN?.trim() || null,
  searchDebounceMs: () => positiveInt('NEXT_PUBLIC_SEARCH_DEBOUNCE_MS', process.env.NEXT_PUBLIC_SEARCH_DEBOUNCE_MS),
};
