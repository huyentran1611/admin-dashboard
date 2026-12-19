import { AxiosError, AxiosHeaders } from 'axios';
import { errorStatus, toUserMessage } from './errors';

function httpError(status: number, data: unknown = {}): AxiosError {
  const config = { headers: new AxiosHeaders() };
  return new AxiosError('failed', 'ERR_BAD_RESPONSE', config, {}, { status, statusText: '', headers: {}, config, data });
}

describe('toUserMessage', () => {
  it('explains a network failure', () => {
    expect(toUserMessage(new AxiosError('Network Error', 'ERR_NETWORK'))).toMatch(/cannot reach the server/i);
  });

  it('joins the validation messages of a 400', () => {
    expect(toUserMessage(httpError(400, { message: ['message must not be empty', 'too long'] }))).toBe(
      'Invalid request: message must not be empty, too long',
    );
  });

  it.each([
    [401, /admin token/i],
    [409, /already running/i],
    [429, /too many/i],
    [502, /temporarily unavailable/i],
    [503, /temporarily unavailable/i],
    [500, /server had a problem/i],
  ])('maps status %i', (status, expected) => {
    expect(toUserMessage(httpError(status))).toMatch(expected);
  });

  it('uses the API message of a 404', () => {
    expect(toUserMessage(httpError(404, { message: 'Article x not found' }))).toBe('Article x not found');
  });

  it('falls back for unknown errors', () => {
    expect(toUserMessage('boom')).toMatch(/something went wrong/i);
    expect(toUserMessage(new Error('custom'))).toBe('custom');
  });
});

describe('errorStatus', () => {
  it('returns the HTTP status or null', () => {
    expect(errorStatus(httpError(409))).toBe(409);
    expect(errorStatus(new Error('x'))).toBeNull();
  });
});
