import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as api from '@/lib/api';
import { renderWithClient, stubAppEnv } from '@/test-utils';
import type { Article } from '@/types/api';
import { ArticlesView } from './articles-view';

vi.mock('@/lib/api');
vi.mock('next/link', () => ({ default: ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href}>{children}</a> }));
const mocked = vi.mocked(api);

const article = (n: number, status: Article['status'] = 'new'): Article => ({
  id: `id-${n}`,
  title: `Article ${n}`,
  slug: `article-${n}`,
  url: `https://support.example.com/${n}`,
  status,
  lastCrawledAt: '2026-01-01T00:00:00Z',
  lastSyncedAt: null,
});

describe('ArticlesView', () => {
  beforeEach(stubAppEnv);
  afterEach(() => {
    vi.resetAllMocks();
    vi.unstubAllEnvs();
  });

  it('renders the table and pages through the results', async () => {
    mocked.listArticles.mockImplementation(async ({ page }) => ({ items: [article(page)], total: 4, page, limit: 2 }));
    renderWithClient(<ArticlesView />);

    expect(await screen.findByRole('link', { name: 'Article 1' })).toHaveAttribute('href', '/articles/id-1');
    expect(screen.getByText('Page 1 of 2 (4 total)')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(await screen.findByRole('link', { name: 'Article 2' })).toBeInTheDocument();
  });

  it('sends the debounced search once and the status filter', async () => {
    mocked.listArticles.mockResolvedValue({ items: [article(1)], total: 1, page: 1, limit: 2 });
    renderWithClient(<ArticlesView />);
    await screen.findByText('Article 1');

    await userEvent.type(screen.getByLabelText('Search articles'), 'youtube');
    await waitFor(() => expect(mocked.listArticles).toHaveBeenLastCalledWith({ page: 1, limit: 2, search: 'youtube', status: undefined }));
    const searches = mocked.listArticles.mock.calls.map(([q]) => q.search);
    expect(searches.filter((s) => s && s !== 'youtube')).toEqual([]); // no request for the half-typed words

    await userEvent.selectOptions(screen.getByLabelText('Filter by status'), 'updated');
    await waitFor(() => expect(mocked.listArticles).toHaveBeenLastCalledWith(expect.objectContaining({ status: 'updated' })));
  });

  it('shows empty and error states', async () => {
    mocked.listArticles.mockResolvedValueOnce({ items: [], total: 0, page: 1, limit: 2 });
    renderWithClient(<ArticlesView />);
    expect(await screen.findByText(/no articles match/i)).toBeInTheDocument();
  });

  it('shows an error with a retry', async () => {
    mocked.listArticles.mockRejectedValueOnce(new Error('boom')).mockResolvedValueOnce({ items: [article(1)], total: 1, page: 1, limit: 2 });
    renderWithClient(<ArticlesView />);
    expect(await screen.findByRole('alert')).toHaveTextContent('boom');
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Article 1')).toBeInTheDocument();
  });
});
