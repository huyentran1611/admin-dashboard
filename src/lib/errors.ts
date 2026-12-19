import { isAxiosError } from 'axios';

export function errorStatus(error: unknown): number | null {
  return isAxiosError(error) && error.response ? error.response.status : null;
}

/** Turns any error thrown by the API layer into a sentence that can be shown to the user. */
export function toUserMessage(error: unknown): string {
  if (!isAxiosError(error)) {
    return error instanceof Error && error.message ? error.message : 'Something went wrong. Please try again.';
  }
  if (!error.response) return 'Cannot reach the server. Check your connection and try again.';

  const { status, data } = error.response;
  const detail = (data as { message?: string | string[] } | undefined)?.message;
  const text = Array.isArray(detail) ? detail.join(', ') : detail;

  if (status === 400) return text ? `Invalid request: ${text}` : 'Invalid request.';
  if (status === 401) return 'The admin token is missing or invalid.';
  if (status === 404) return text ?? 'Not found.';
  if (status === 409) return 'A synchronization is already running.';
  if (status === 429) return 'Too many messages in a short time. Please wait a moment and try again.';
  if (status === 502 || status === 503) return 'The assistant is temporarily unavailable. Please try again in a moment.';
  if (status >= 500) return 'The server had a problem. Please try again later.';
  return text ?? `Request failed (${status}).`;
}
