import { config } from './config';

describe('config', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('throws a clear error when a variable is missing', () => {
    vi.stubEnv('NEXT_PUBLIC_API_URL', '');
    expect(() => config.apiUrl()).toThrow('NEXT_PUBLIC_API_URL is required');
  });

  it('rejects a number that is not a positive integer', () => {
    vi.stubEnv('NEXT_PUBLIC_PAGE_SIZE', '0');
    expect(() => config.pageSize()).toThrow(/positive integer/);
  });

  it('reads values and strips the trailing slash of the URL', () => {
    vi.stubEnv('NEXT_PUBLIC_API_URL', 'http://api.test/api/v1/');
    vi.stubEnv('NEXT_PUBLIC_SYNC_POLL_MS', '2000');
    expect(config.apiUrl()).toBe('http://api.test/api/v1');
    expect(config.syncPollMs()).toBe(2000);
  });
});
