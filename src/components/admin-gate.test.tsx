import { act, render, screen } from '@testing-library/react';
import { AdminGate } from './admin-gate';
import { clearAdminToken, setAdminToken } from '@/lib/auth';

const replace = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace }) }));

describe('AdminGate', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    replace.mockClear();
  });

  it('sends visitors without a token to /login and hides the page', () => {
    render(<AdminGate>secret page</AdminGate>);
    expect(screen.queryByText('secret page')).not.toBeInTheDocument();
    expect(replace).toHaveBeenCalledWith('/login');
  });

  it('renders the page with a token and leaves again when it is cleared', () => {
    setAdminToken('t');
    render(<AdminGate>secret page</AdminGate>);
    expect(screen.getByText('secret page')).toBeInTheDocument();
    act(() => clearAdminToken());
    expect(screen.queryByText('secret page')).not.toBeInTheDocument();
    expect(replace).toHaveBeenCalledWith('/login');
  });
});
