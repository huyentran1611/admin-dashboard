import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError } from 'axios';
import * as api from '@/lib/api';
import { renderWithClient, stubAppEnv } from '@/test-utils';
import type { SyncJob } from '@/types/api';
import { SyncNowButton } from './sync-now-button';

vi.mock('@/lib/api');
const mocked = vi.mocked(api);

const job = (status: SyncJob['status']): SyncJob => ({
  id: 'j1',
  status,
  trigger: 'manual',
  totalArticles: 0,
  addedCount: 0,
  updatedCount: 0,
  skippedCount: 0,
  removedCount: 0,
  errorMessage: null,
  startedAt: '2026-01-01T10:00:00Z',
  completedAt: null,
});

describe('SyncNowButton', () => {
  beforeEach(stubAppEnv);
  afterEach(() => {
    vi.resetAllMocks();
    vi.unstubAllEnvs();
  });

  it('starts a sync, polls until it is done and re-enables the button', async () => {
    mocked.getSyncStatus
      .mockResolvedValueOnce({ running: false, job: null })
      .mockResolvedValueOnce({ running: true, job: job('running') })
      .mockResolvedValueOnce({ running: true, job: job('running') })
      .mockResolvedValue({ running: false, job: job('success') });
    mocked.triggerSync.mockResolvedValue(job('running'));
    renderWithClient(<SyncNowButton />);

    await userEvent.click(await screen.findByRole('button', { name: 'Sync now' }));
    expect(await screen.findByRole('button', { name: /syncing/i })).toBeDisabled();
    expect(await screen.findByText('success')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Sync now' })).toBeEnabled());
  });

  it('follows the running job when the API answers 409', async () => {
    const conflict = new AxiosError('conflict', 'ERR_BAD_REQUEST');
    conflict.response = { status: 409, statusText: '', headers: {}, config: {} as never, data: {} };
    mocked.getSyncStatus.mockResolvedValueOnce({ running: false, job: null }).mockResolvedValue({ running: true, job: job('running') });
    mocked.triggerSync.mockRejectedValue(conflict);
    renderWithClient(<SyncNowButton />);

    await userEvent.click(await screen.findByRole('button', { name: 'Sync now' }));
    expect(await screen.findByText(/already running/i)).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(await screen.findByRole('button', { name: /syncing/i })).toBeDisabled();
  });
});
