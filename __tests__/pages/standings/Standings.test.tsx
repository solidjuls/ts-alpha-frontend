import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from 'test-utils';
import userEvent from '@testing-library/user-event';
import { mockAxiosInstance, mockApiResponse, resetApiMocks } from 'test/mocks/api';
import { AuthProviderNew } from 'contexts/AuthProviderNew';
import Standings from 'pages/standings';

const mockStandings = [
  {
    userId: '3157',
    name: 'Yauheni Mashkouski',
    secondaryName: 'Division A',
    standingName: 'Group 1',
    tldCode: 'BY',
    gamesWon: 8,
    gamesLost: 2,
    gamesTied: 0,
    winRate: 0.8,
    sos: 0.65,
    standingOrder: 1,
    playoffOrder: 1,
  },
  {
    userId: '2781',
    name: 'Tomasz Babicz',
    secondaryName: 'Division A',
    standingName: 'Group 1',
    tldCode: 'PL',
    gamesWon: 6,
    gamesLost: 4,
    gamesTied: 0,
    winRate: 0.6,
    sos: 0.55,
    standingOrder: 2,
    playoffOrder: 3,
  },
  {
    userId: '2213',
    name: 'Joshua Pink',
    secondaryName: 'Division A',
    standingName: 'Group 2',
    tldCode: 'UK',
    gamesWon: 7,
    gamesLost: 3,
    gamesTied: 0,
    winRate: 0.7,
    sos: 0.6,
    standingOrder: 1,
    playoffOrder: 2,
  },
  {
    userId: '1864',
    name: 'Dmitry Siziakin',
    secondaryName: 'Division B',
    standingName: 'Group 1',
    tldCode: 'ES',
    gamesWon: 5,
    gamesLost: 5,
    gamesTied: 0,
    winRate: 0.5,
    sos: 0.5,
    standingOrder: 1,
    playoffOrder: 5,
  },
];

function setupApiResponses(role = 3) {
  mockAxiosInstance.get.mockImplementation((url: string) => {
    if (url.includes('/auth/profile') || url.includes('/auth/me')) {
      return Promise.resolve(mockApiResponse({ id: '3157', name: 'Yauheni Mashkouski', email: 'test@test.com', role }));
    }
    if (url.startsWith('/standings?') || url === '/standings') {
      return Promise.resolve(mockApiResponse(mockStandings));
    }
    return Promise.resolve(mockApiResponse([]));
  });
}

beforeEach(() => {
  resetApiMocks();
  setupApiResponses();
});

function renderWithAuth(ui: React.ReactNode) {
  return render(<AuthProviderNew>{ui}</AuthProviderNew>);
}

describe('standings page', () => {
  it('renders page title', async () => {
    renderWithAuth(<Standings />);

    await waitFor(() => {
      expect(screen.getByText('Standings')).toBeInTheDocument();
    });
  });

  it('renders standings data with player names', async () => {
    renderWithAuth(<Standings />);

    await waitFor(() => {
      expect(screen.getAllByText('Yauheni Mashkouski').length).toBeGreaterThanOrEqual(1);
    });

    expect(screen.getAllByText('Tomasz Babicz').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Joshua Pink').length).toBeGreaterThanOrEqual(1);
  });

  it('renders W-L-T records', async () => {
    renderWithAuth(<Standings />);

    await waitFor(() => {
      expect(screen.getAllByText('8-2-0').length).toBeGreaterThanOrEqual(1);
    });

    expect(screen.getAllByText('6-4-0').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('7-3-0').length).toBeGreaterThanOrEqual(1);
  });

  it('renders win percentage', async () => {
    renderWithAuth(<Standings />);

    await waitFor(() => {
      expect(screen.getAllByText('80%').length).toBeGreaterThanOrEqual(1);
    });

    expect(screen.getAllByText('60%').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('70%').length).toBeGreaterThanOrEqual(1);
  });

  it('renders division tabs when divisions exist', async () => {
    renderWithAuth(<Standings />);

    await waitFor(() => {
      expect(screen.getAllByText('Yauheni Mashkouski').length).toBeGreaterThanOrEqual(1);
    });

    expect(screen.getByRole('button', { name: 'Division A' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Division B' })).toBeInTheDocument();
  });

  it('filters standings when division tab is clicked', async () => {
    const user = userEvent.setup();
    renderWithAuth(<Standings />);

    await waitFor(() => {
      expect(screen.getAllByText('Yauheni Mashkouski').length).toBeGreaterThanOrEqual(1);
    });

    const divisionBTab = screen.getByRole('button', { name: 'Division B' });
    await user.click(divisionBTab);

    await waitFor(() => {
      expect(screen.getAllByText('Dmitry Siziakin').length).toBeGreaterThanOrEqual(1);
    });
  });

  it('renders group sections', async () => {
    renderWithAuth(<Standings />);

    await waitFor(() => {
      expect(screen.getByText('Group 1')).toBeInTheDocument();
    });

    expect(screen.getByText('Group 2')).toBeInTheDocument();
  });

  it('renders road to playoffs section', async () => {
    renderWithAuth(<Standings />);

    await waitFor(() => {
      expect(screen.getByText(/Road to playoffs/)).toBeInTheDocument();
    });
  });

  it('calls standings endpoint with tournament id', async () => {
    renderWithAuth(<Standings />);

    await waitFor(() => {
      const standingsCalls = mockAxiosInstance.get.mock.calls.filter((c: any[]) => c[0].includes('/standings'));
      expect(standingsCalls.length).toBeGreaterThanOrEqual(1);
      expect(standingsCalls[0][0]).toContain('id=359');
    });
  });

  it('shows loading state while data loads', () => {
    mockAxiosInstance.get.mockImplementation((url: string) => {
      if (url.includes('/auth/profile') || url.includes('/auth/me')) {
        return Promise.resolve(mockApiResponse({ id: '3157', name: 'Test', email: 't@t.com', role: 3 }));
      }
      return new Promise(() => {});
    });

    renderWithAuth(<Standings />);

    expect(screen.queryByText('Yauheni Mashkouski')).not.toBeInTheDocument();
  });

  it('does not show forfeits section for non-superadmin', async () => {
    renderWithAuth(<Standings />);

    await waitFor(() => {
      expect(screen.getByText('Standings')).toBeInTheDocument();
    });

    expect(screen.queryByText('Forfeits')).not.toBeInTheDocument();
  });
});
