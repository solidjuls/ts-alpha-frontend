import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from 'test-utils';
import { mockScheduleData } from 'test/mocks/data';
import { useSchedulesMock, useIsAuthenticatedMock } from 'test/mocks/handlers';
import ScheduleAdminPage from '../[tournamentId]';

vi.mock('hooks/useSchedule', () => ({
  useSchedules: (...args: any[]) => useSchedulesMock(...args),
}));

vi.mock('hooks/useAuth', () => ({
  useIsAuthenticated: () => useIsAuthenticatedMock(),
}));

vi.mock('components/ProtectedRoute', () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('components/ScheduleAdminDataBoxes/ScheduleAdminDataBoxes', () => ({
  default: ({ tournamentId, tournamentName }: any) => (
    <div data-testid="admin-data-boxes">
      <span>DataBoxes for {tournamentName} ({tournamentId})</span>
    </div>
  ),
}));

vi.mock('next/router', () => ({
  useRouter: () => ({
    query: { tournamentId: '359' },
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
    route: '/schedule-admin/[tournamentId]',
    pathname: '/schedule-admin/[tournamentId]',
    asPath: '/schedule-admin/359',
    events: { on: vi.fn(), off: vi.fn(), emit: vi.fn() },
  }),
}));

beforeEach(() => {
  vi.clearAllMocks();
  useIsAuthenticatedMock.mockReturnValue({
    isAuthenticated: true,
    isLoading: false,
    user: { id: '1', name: 'Admin', email: 'admin@test.com', role: 2 },
  });
});

describe('schedule admin page', () => {
  it('renders tournament name from schedule data', () => {
    useSchedulesMock.mockReturnValue({
      data: mockScheduleData,
      isLoading: false,
      error: null,
    });

    render(<ScheduleAdminPage />);

    expect(screen.getByText('ITSL - Season 16')).toBeInTheDocument();
  });

  it('shows ScheduleAdminDataBoxes for tournament 359', () => {
    useSchedulesMock.mockReturnValue({
      data: mockScheduleData,
      isLoading: false,
      error: null,
    });

    render(<ScheduleAdminPage />);

    expect(screen.getByTestId('admin-data-boxes')).toBeInTheDocument();
    expect(screen.getByText(/DataBoxes for ITSL - Season 16 \(359\)/)).toBeInTheDocument();
  });

  it('shows loading spinner when loading', () => {
    useSchedulesMock.mockReturnValue({
      data: undefined,
      isLoading: true,
      error: null,
    });

    const { container } = render(<ScheduleAdminPage />);

    // Loading state renders a centered flex container (inline style)
    const loadingDiv = container.querySelector('[style*="justify-content"]');
    expect(loadingDiv).toBeTruthy();
    // Should NOT show tournament content
    expect(container.querySelector('h1')).toBeNull();
  });

  it('shows error message when query fails', () => {
    useSchedulesMock.mockReturnValue({
      data: undefined,
      isLoading: false,
      error: new Error('Network error'),
    });

    render(<ScheduleAdminPage />);

    expect(screen.getByText(/Network error/)).toBeInTheDocument();
  });
});
