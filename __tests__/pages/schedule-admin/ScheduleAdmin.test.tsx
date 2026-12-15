import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from 'test-utils';
import { mockScheduleData } from 'test/mocks/data';
import { mockAxiosInstance, mockApiResponse, resetApiMocks } from 'test/mocks/api';
import ScheduleAdminPage from 'pages/schedule-admin/[tournamentId]';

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

function setupApiResponses({ loading = false, error = false } = {}) {
  if (loading) {
    mockAxiosInstance.get.mockReturnValue(new Promise(() => {})); // never resolves
    return;
  }
  if (error) {
    mockAxiosInstance.get.mockRejectedValue(new Error('Network error'));
    return;
  }
  mockAxiosInstance.get.mockImplementation((url: string) => {
    if (url.includes('/schedule')) return Promise.resolve(mockApiResponse(mockScheduleData));
    return Promise.resolve(mockApiResponse([]));
  });
}

beforeEach(() => {
  resetApiMocks();
});

describe('schedule admin page', () => {
  it('renders tournament name from schedule data', async () => {
    setupApiResponses();
    const { findByText } = render(<ScheduleAdminPage />);

    expect(await findByText('ITSL - Season 16')).toBeInTheDocument();
  });

  it('shows ScheduleAdminDataBoxes for tournament 359', async () => {
    setupApiResponses();
    render(<ScheduleAdminPage />);

    expect(await screen.findByTestId('admin-data-boxes')).toBeInTheDocument();
    expect(screen.getByText(/DataBoxes for ITSL - Season 16 \(359\)/)).toBeInTheDocument();
  });

  it('shows loading spinner when loading', () => {
    setupApiResponses({ loading: true });
    const { container } = render(<ScheduleAdminPage />);

    const loadingDiv = container.querySelector('[style*="justify-content"]');
    expect(loadingDiv).toBeTruthy();
    expect(container.querySelector('h1')).toBeNull();
  });

  it('shows error message when query fails', async () => {
    setupApiResponses({ error: true });
    render(<ScheduleAdminPage />);

    expect(await screen.findByText(/Network error/)).toBeInTheDocument();
  });
});
