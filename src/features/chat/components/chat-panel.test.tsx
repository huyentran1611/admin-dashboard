import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError } from 'axios';
import * as api from '@/lib/api';
import { renderWithClient } from '@/test-utils';
import { ChatPanel } from './chat-panel';

vi.mock('@/lib/api');
const mocked = vi.mocked(api);

function httpError(status: number) {
  const error = new AxiosError('failed', 'ERR_BAD_RESPONSE');
  error.response = { status, statusText: '', headers: {}, config: {} as never, data: {} };
  return error;
}

describe('ChatPanel', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    mocked.listConversations.mockResolvedValue([]);
  });
  afterEach(() => vi.resetAllMocks());

  it('shows the answer as Markdown with its sources', async () => {
    mocked.sendMessage.mockResolvedValue({
      conversationId: 'c1',
      answer: '- Open **Apps**\n- Add the YouTube app',
      sources: [{ title: 'Add a YouTube video', url: 'https://support.example.com/yt' }],
    });
    renderWithClient(<ChatPanel />);

    await userEvent.type(screen.getByLabelText('Message'), 'How do I add a YouTube video?');
    await userEvent.click(screen.getByRole('button', { name: 'Send' }));

    expect(await screen.findByText('Apps')).toBeInTheDocument();
    const link = screen.getByRole('link', { name: 'Add a YouTube video' });
    expect(link).toHaveAttribute('href', 'https://support.example.com/yt');
    expect(link).toHaveAttribute('target', '_blank');
    expect(mocked.sendMessage.mock.calls[0][0]).toEqual({ conversationId: null, message: 'How do I add a YouTube video?' });
    expect(window.localStorage.getItem('optibot-conversation-id')).toBe('c1');
  });

  it('shows a 503 with a retry that does not duplicate the question', async () => {
    mocked.sendMessage.mockRejectedValueOnce(httpError(503)).mockResolvedValueOnce({ conversationId: 'c1', answer: 'Here you go', sources: [] });
    renderWithClient(<ChatPanel />);

    await userEvent.type(screen.getByLabelText('Message'), 'Hello');
    await userEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/temporarily unavailable/i);

    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Here you go')).toBeInTheDocument();
    expect(screen.getAllByText('Hello')).toHaveLength(1);
  });

  it('shows a network failure instead of hanging', async () => {
    mocked.sendMessage.mockRejectedValue(new AxiosError('Network Error', 'ERR_NETWORK'));
    renderWithClient(<ChatPanel />);
    await userEvent.type(screen.getByLabelText('Message'), 'Hi');
    await userEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/cannot reach the server/i);
    expect(screen.queryByText(/is answering/i)).not.toBeInTheDocument();
  });

  it('New Chat clears the conversation and the stored id', async () => {
    mocked.sendMessage.mockResolvedValue({ conversationId: 'c1', answer: 'Answer', sources: [] });
    renderWithClient(<ChatPanel />);
    await userEvent.type(screen.getByLabelText('Message'), 'Q');
    await userEvent.click(screen.getByRole('button', { name: 'Send' }));
    await screen.findByText('Answer');

    await userEvent.click(screen.getByRole('button', { name: /new chat/i }));
    expect(screen.queryByText('Answer')).not.toBeInTheDocument();
    expect(window.localStorage.getItem('optibot-conversation-id')).toBeNull();
  });

  it('does not list or request other visitors\' conversations without the admin token', async () => {
    renderWithClient(<ChatPanel />);
    await screen.findByRole('button', { name: /new chat/i });
    expect(screen.queryByLabelText('Past conversations')).not.toBeInTheDocument();
    expect(mocked.listConversations).not.toHaveBeenCalled();
  });

  it('lists past conversations and reopens one for the admin', async () => {
    window.sessionStorage.setItem('optibot-admin-token', 'admin-token');
    mocked.listConversations.mockResolvedValue([{ id: 'c9', preview: 'Old question', createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' }]);
    mocked.getConversation.mockResolvedValue({
      id: 'c9',
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
      messages: [
        { role: 'user', content: 'Old question', sources: [] },
        { role: 'assistant', content: 'Old answer', sources: [] },
      ],
    });
    renderWithClient(<ChatPanel />);
    await userEvent.click(await screen.findByRole('button', { name: /old question/i }));
    expect(await screen.findByText('Old answer')).toBeInTheDocument();
  });

  it('resumes the conversation stored before a reload', async () => {
    window.localStorage.setItem('optibot-conversation-id', 'c5');
    mocked.getConversation.mockResolvedValue({
      id: 'c5',
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
      messages: [{ role: 'assistant', content: 'Welcome back', sources: [] }],
    });
    renderWithClient(<ChatPanel />);
    await waitFor(() => expect(screen.getByText('Welcome back')).toBeInTheDocument());
    expect(mocked.getConversation).toHaveBeenCalledWith('c5');
  });
});
