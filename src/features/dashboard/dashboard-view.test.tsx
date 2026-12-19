import { screen } from '@testing-library/react';
import * as api from '@/lib/api';
import { renderWithClient } from '@/test-utils';
import type { DashboardStats, SyncJob } from '@/types/api';
import { DashboardView } from './dashboard-view';

vi.mock('@/lib/api');
const mocked = vi.mocked(api);

const job: SyncJob = {
  id: 'j1',
  status: 'success',
  trigger: 'manual',
  totalArticles: 10,
  addedCount: 3,
  updatedCount: 2,
  skippedCount: 5,
  removedCount: 0,
  errorMessage: null,
  startedAt: '2026-01-01T10:00:00Z',
  completedAt: '2026-01-01T10:01:00Z',
};

const stats = (over: Partial<DashboardStats> = {}): DashboardStats => ({
  articles: { total: 10, new: 3, updated: 2, unchanged: 5, synced: 10 },
  lastSync: job,
  recentSyncs: [job],
  ...over,
});

describe('DashboardView', () => {
  afterEach(() => vi.resetAllMocks());

  it('shows the numbers from /dashboard/stats', async () => {
    mocked.getDashboardStats.mockResolvedValue(stats());
    renderWithClient(<DashboardView />);
    expect(await screen.findByText('Total articles')).toBeInTheDocument();
    expect(screen.getByText('10', { selector: 'p' })).toBeInTheDocument();
    expect(screen.getByText('added 3, updated 2, skipped 5')).toBeInTheDocument();
    expect(screen.getByText('Recent syncs')).toBeInTheDocument();
  });

  it('shows a loading state first', () => {
    mocked.getDashboardStats.mockReturnValue(new Promise(() => {}));
    renderWithClient(<DashboardView />);
    expect(screen.getByRole('status')).toHaveTextContent(/loading/i);
  });

  it('shows empty messages when no sync has run', async () => {
    mocked.getDashboardStats.mockResolvedValue(stats({ lastSync: null, recentSyncs: [] }));
    renderWithClient(<DashboardView />);
    expect(await screen.findAllByText(/no synchronization has run yet/i)).toHaveLength(2);
  });

  it('shows the error', async () => {
    mocked.getDashboardStats.mockRejectedValue(new Error('nope'));
    renderWithClient(<DashboardView />);
    expect(await screen.findByRole('alert')).toHaveTextContent('nope');
  });
});
