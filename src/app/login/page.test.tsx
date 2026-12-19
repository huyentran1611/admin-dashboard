import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LoginPage from './page';

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn() }) }));

describe('LoginPage', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('has no demo button when NEXT_PUBLIC_DEMO_ADMIN_TOKEN is empty', () => {
    vi.stubEnv('NEXT_PUBLIC_DEMO_ADMIN_TOKEN', '');
    render(<LoginPage />);
    expect(screen.queryByRole('button', { name: 'Admin' })).not.toBeInTheDocument();
  });

  it('fills the token field from the demo button', async () => {
    vi.stubEnv('NEXT_PUBLIC_DEMO_ADMIN_TOKEN', 'demo-token-123');
    render(<LoginPage />);
    await userEvent.click(screen.getByRole('button', { name: 'Admin' }));
    expect(screen.getByLabelText('Admin token')).toHaveValue('demo-token-123');
  });
});
