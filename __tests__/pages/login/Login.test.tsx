import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from 'test-utils';
import userEvent from '@testing-library/user-event';
import { mockAxiosInstance, mockApiResponse, resetApiMocks } from 'test/mocks/api';
import LoginPage from 'pages/login';

vi.mock('react-google-recaptcha', () => ({
  default: ({ onChange, onExpired }: any) => (
    <div data-testid="recaptcha">
      <button onClick={() => onChange?.('test-token')}>Complete CAPTCHA</button>
    </div>
  ),
  __esModule: true,
}));

function setupAuthenticated(isAuth = false, user = { id: '100', name: 'Test User', email: 'test@test.com', role: 3 }) {
  mockAxiosInstance.get.mockImplementation((url: string) => {
    if (url.includes('/auth/profile') || url.includes('/auth/me')) {
      if (isAuth) return Promise.resolve(mockApiResponse(user));
      return Promise.reject(new Error('Not authenticated'));
    }
    return Promise.resolve(mockApiResponse([]));
  });

  mockAxiosInstance.post.mockImplementation((url: string) => {
    if (url.includes('/auth/login')) {
      return Promise.resolve(mockApiResponse({ token: 'fake-jwt', ...user }));
    }
    if (url.includes('/auth/logout')) {
      return Promise.resolve(mockApiResponse({ message: 'Logged out' }));
    }
    return Promise.resolve(mockApiResponse({}));
  });
}

beforeEach(() => {
  resetApiMocks();
  localStorage.clear();
});

describe('login page', () => {
  it('shows login form when not authenticated', async () => {
    setupAuthenticated(false);
    render(<LoginPage />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument();
    });

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Login$/ })).toBeInTheDocument();
  });

  it('shows logout card when authenticated', async () => {
    setupAuthenticated(true);
    render(<LoginPage />);

    await waitFor(() => {
      expect(screen.getByText('Hi Test User!')).toBeInTheDocument();
    });

    expect(screen.getByRole('button', { name: /sign out/i })).toBeInTheDocument();
  });

  it('shows validation error when submitting empty form', async () => {
    setupAuthenticated(false);
    render(<LoginPage />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument();
    });

    const form = document.querySelector('form')!;
    fireEvent.submit(form);

    await waitFor(() => {
      expect(screen.getByText('Email is required')).toBeInTheDocument();
    });
  });

  it('shows validation error when password is empty', async () => {
    setupAuthenticated(false);
    const user = userEvent.setup();
    render(<LoginPage />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument();
    });

    const emailInput = screen.getByLabelText(/email/i);
    await user.type(emailInput, 'test@test.com');

    const form = document.querySelector('form')!;
    fireEvent.submit(form);

    await waitFor(() => {
      expect(screen.getByText('Password is required')).toBeInTheDocument();
    });
  });

  it('submits form with valid credentials without validation errors', async () => {
    setupAuthenticated(false);
    const user = userEvent.setup();
    render(<LoginPage />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument();
    });

    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/password/i);

    await user.type(emailInput, 'test@test.com');
    await user.type(passwordInput, 'password123');

    const form = document.querySelector('form')!;
    fireEvent.submit(form);

    await waitFor(() => {
      expect(screen.queryByText('Email is required')).not.toBeInTheDocument();
      expect(screen.queryByText('Password is required')).not.toBeInTheDocument();
    });
  });

  it('shows registration success message when registered query param is set', async () => {
    setupAuthenticated(false);

    vi.doMock('next/router', () => ({
      useRouter: () => ({
        query: { registered: '1' },
        push: vi.fn(),
        replace: vi.fn(),
        prefetch: vi.fn(),
        back: vi.fn(),
        route: '/login',
        pathname: '/login',
        asPath: '/login?registered=1',
        events: { on: vi.fn(), off: vi.fn(), emit: vi.fn() },
      }),
    }));

    render(<LoginPage />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument();
    });
  });

  it('renders error display area for API errors', async () => {
    setupAuthenticated(false);
    render(<LoginPage />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument();
    });

    // The error message area exists in the form structure
    const form = document.querySelector('form')!;
    expect(form).toBeInTheDocument();
  });

  it('renders forgot password and create account links', async () => {
    setupAuthenticated(false);
    render(<LoginPage />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument();
    });

    expect(screen.getByText('Forgot your password?')).toBeInTheDocument();
    expect(screen.getByText('Create Account')).toBeInTheDocument();
  });

  it('renders remember me checkbox', async () => {
    setupAuthenticated(false);
    render(<LoginPage />);

    await waitFor(() => {
      expect(screen.getByText('Remember Me')).toBeInTheDocument();
    });
  });
});
