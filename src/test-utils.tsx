import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import type { ReactElement } from 'react';

export function renderWithClient(ui: ReactElement) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

/** Values the app reads from .env; tests set their own instead of depending on a developer's file. */
export function stubAppEnv(): void {
  vi.stubEnv('NEXT_PUBLIC_API_URL', 'http://api.test/api/v1');
  vi.stubEnv('NEXT_PUBLIC_PAGE_SIZE', '2');
  vi.stubEnv('NEXT_PUBLIC_SYNC_POLL_MS', '50');
  vi.stubEnv('NEXT_PUBLIC_SEARCH_DEBOUNCE_MS', '10');
}
