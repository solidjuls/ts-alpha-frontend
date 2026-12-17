import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from 'test-utils';
import userEvent from '@testing-library/user-event';
import {
  mockScheduleResponse,
  mockScheduleResponseAdmin,
  mockScheduleResponsePaginated,
  mockUsers,
} from 'test/mocks/data';
import { mockAxiosInstance, mockApiResponse, resetApiMocks } from 'test/mocks/api';
import { AuthProviderNew } from 'contexts/AuthProviderNew';
import SchedulePage from 'pages/schedule';

vi.mock('components/Schedule/ScheduleFilter', () => ({
  default: ({ tournamentId, showMissingGames, onShowMissingGamesChange }: any) => (
    <div data-testid="schedule-filter">
      <span>ScheduleFilter for {tournamentId}</span>
      {onShowMissingGamesChange && (
        <button onClick={() => onShowMissingGamesChange(!showMissingGames)}>
          See missing games
        </button>
      )}
      {showMissingGames && <span>Missing games visible</span>}
    </div>
  ),
}));

vi.mock('components/DueDateDisplay', () => ({
  DueDateDisplay: ({ scheduleId, admin }: any) => (
    <div data-testid={`due-date-${scheduleId}`}>
      {admin ? `Admin Date Editor ${scheduleId}` : `Due Date ${scheduleId}`}
    </div>
  ),
}));

vi.mock('use-debounce', () => ({
  useDebounce: (value: any) => [value, false],
}));

let scheduleResponse = mockScheduleResponse;

function setupApiResponses() {
  mockAxiosInstance.get.mockImplementation((url: string) => {
    if (url.includes('/auth/profile') || url.includes('/auth/me')) {
      return Promise.resolve(mockApiResponse({ id: '3157', name: 'Yauheni Mashkouski', email: 'test@test.com', role: 3 }));
    }
    if (url.startsWith('/schedule?') || url === '/schedule') {
      return Promise.resolve(mockApiResponse(scheduleResponse));
    }
    if (url.includes('/tournaments')) {
      return Promise.resolve(mockApiResponse([]));
    }
    if (url.includes('/users')) {
      return Promise.resolve(mockApiResponse(mockUsers));
    }
    return Promise.resolve(mockApiResponse([]));
  });

  mockAxiosInstance.delete.mockImplementation(() => {
    return Promise.resolve(mockApiResponse({ message: 'Deleted' }));
  });
}

beforeEach(() => {
  resetApiMocks();
  scheduleResponse = mockScheduleResponse;
  setupApiResponses();
});

function getLastScheduleUrl(): string {
  const calls = mockAxiosInstance.get.mock.calls.filter((c: any[]) => {
    const url = c[0] as string;
    return url.startsWith('/schedule?') || url === '/schedule';
  });
  return calls[calls.length - 1][0] as string;
}

function getScheduleQueryParams(): Record<string, string> {
  const url = getLastScheduleUrl();
  const queryString = url.split('?')[1] || '';
  return Object.fromEntries(new URLSearchParams(queryString));
}

function getCheckboxByLabel(labelText: string): HTMLElement {
  const label = screen.getByText(labelText);
  return label.previousElementSibling as HTMLElement;
}

function renderWithAuth(ui: React.ReactNode) {
  return render(<AuthProviderNew>{ui}</AuthProviderNew>);
}

describe('schedule page', () => {
  it('renders schedule data with player names, tournament, game code, and dates', async () => {
    renderWithAuth(<SchedulePage />);

    await waitFor(() => {
      expect(screen.getByText('My Schedule')).toBeInTheDocument();
    });

    expect(screen.getByText('Yauheni Mashkouski')).toBeInTheDocument();
    expect(screen.getByText('Tomasz Babicz')).toBeInTheDocument();
    expect(screen.getByText('Joshua Pink')).toBeInTheDocument();
    expect(screen.getByText('Dmitry Siziakin')).toBeInTheDocument();
    expect(screen.getByText('Jarek Grzaslewicz')).toBeInTheDocument();
    expect(screen.getByText('Paweł Januszewski')).toBeInTheDocument();

    expect(screen.getAllByText('ITSL - Season 16').length).toBeGreaterThan(0);
    expect(screen.getByText(/C407/)).toBeInTheDocument();
    expect(screen.getByText(/C314/)).toBeInTheDocument();
    expect(screen.getByText(/D110/)).toBeInTheDocument();

    expect(screen.getAllByText(/Due Date:/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Game Played:/)).toBeInTheDocument();
  });

  it('renders tournament tabs from userTournaments', async () => {
    renderWithAuth(<SchedulePage />);

    await waitFor(() => {
      expect(screen.getByText('My Schedule')).toBeInTheDocument();
    });

    expect(screen.getByRole('button', { name: 'ITSL - Season 16' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'RATS Double Elimination 2026' })).toBeInTheDocument();
  });

  it('calls endpoint with tournamentId when tab is clicked', async () => {
    const user = userEvent.setup();
    renderWithAuth(<SchedulePage />);

    await waitFor(() => {
      expect(screen.getByText('My Schedule')).toBeInTheDocument();
    });

    const ratsTab = screen.getByRole('button', { name: 'RATS Double Elimination 2026' });
    await user.click(ratsTab);

    await waitFor(() => {
      const params = getScheduleQueryParams();
      expect(params.tournamentId).toBe('352');
      expect(params.page).toBe('1');
    });
  });

  it('calls endpoint with userId when player filter is selected', async () => {
    const user = userEvent.setup();
    renderWithAuth(<SchedulePage />);

    await waitFor(() => {
      expect(screen.getByText('My Schedule')).toBeInTheDocument();
    });

    const input = screen.getByPlaceholderText('Filter by Player');
    await user.type(input, 'Yau');

    const option = await screen.findByRole('option', { name: 'Yauheni Mashkouski' });
    await user.click(option);

    await waitFor(() => {
      const params = getScheduleQueryParams();
      expect(params.userId).toBe('3157');
      expect(params.page).toBe('1');
    });
  });

  it('calls endpoint with fullSchedule when checkbox is toggled', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    renderWithAuth(<SchedulePage />);

    await waitFor(() => {
      expect(screen.getByText('My Schedule')).toBeInTheDocument();
    });

    const initialParams = getScheduleQueryParams();
    expect(initialParams.fullSchedule).toBeUndefined();

    const checkbox = getCheckboxByLabel('Show Full Schedule');
    await user.click(checkbox);

    await waitFor(() => {
      const params = getScheduleQueryParams();
      expect(params.fullSchedule).toBe('1');
    });
  });

  it('shows pagination when totalPages > 1', async () => {
    scheduleResponse = mockScheduleResponsePaginated;

    renderWithAuth(<SchedulePage />);

    await waitFor(() => {
      expect(screen.getByText('of 3')).toBeInTheDocument();
    });
  });

  it('does not show admin controls for non-admin user', async () => {
    renderWithAuth(<SchedulePage />);

    await waitFor(() => {
      expect(screen.getByText('My Schedule')).toBeInTheDocument();
    });

    expect(screen.queryByText('Show Admin Panel')).not.toBeInTheDocument();
  });

  it('shows admin panel checkbox for tournament admin', async () => {
    scheduleResponse = mockScheduleResponseAdmin;

    renderWithAuth(<SchedulePage />);

    await waitFor(() => {
      expect(screen.getByText('Show Admin Panel')).toBeInTheDocument();
    });
  });

  it('shows ScheduleFilter when admin panel is toggled', async () => {
    scheduleResponse = mockScheduleResponseAdmin;

    const user = userEvent.setup({ pointerEventsCheck: 0 });
    renderWithAuth(<SchedulePage />);

    await waitFor(() => {
      expect(screen.getByText('Show Admin Panel')).toBeInTheDocument();
    });

    const adminCheckbox = getCheckboxByLabel('Show Admin Panel');
    await user.click(adminCheckbox);

    expect(screen.getByTestId('schedule-filter')).toBeInTheDocument();
    expect(screen.getByText('ScheduleFilter for 359')).toBeInTheDocument();
  });

  it('renders unplayed games before played games', async () => {
    renderWithAuth(<SchedulePage />);

    await waitFor(() => {
      expect(screen.getByText('My Schedule')).toBeInTheDocument();
    });

    const playerNames = screen.getAllByText(/Mashkouski|Babicz|Pink|Siziakin|Grzaslewicz|Januszewski/);

    const unplayedIndices: number[] = [];
    const playedIndices: number[] = [];

    playerNames.forEach((el, i) => {
      const text = el.textContent;
      if (text === 'Yauheni Mashkouski' || text === 'Tomasz Babicz' ||
          text === 'Jarek Grzaslewicz' || text === 'Paweł Januszewski') {
        unplayedIndices.push(i);
      }
      if (text === 'Joshua Pink' || text === 'Dmitry Siziakin') {
        playedIndices.push(i);
      }
    });

    const lastUnplayed = Math.max(...unplayedIndices);
    const firstPlayed = Math.min(...playedIndices);

    expect(lastUnplayed).toBeLessThan(firstPlayed);
  });

  it('links unplayed games to submit-game and played games to games page', async () => {
    renderWithAuth(<SchedulePage />);

    await waitFor(() => {
      expect(screen.getByText('My Schedule')).toBeInTheDocument();
    });

    const submitGameLinks = document.querySelectorAll('a[href*="/submit-game"]');
    expect(submitGameLinks.length).toBe(2);

    const gameLink = document.querySelector('a[href*="/games?id=50140"]');
    expect(gameLink).toBeTruthy();
  });

  it('shows empty state when no schedules exist', async () => {
    scheduleResponse = {
      results: [],
      totalRows: 0,
      currentPage: 1,
      totalPages: 1,
      defaultTournament: '359',
      userTournaments: [],
    };

    renderWithAuth(<SchedulePage />);

    await waitFor(() => {
      expect(screen.getByText('There are no schedules for this tournament.')).toBeInTheDocument();
    });
  });

  it('shows error message when schedule query fails', async () => {
    mockAxiosInstance.get.mockImplementation((url: string) => {
      if (url.includes('/auth/profile') || url.includes('/auth/me')) {
        return Promise.resolve(mockApiResponse({ id: '3157', name: 'Yauheni Mashkouski', email: 'test@test.com', role: 3 }));
      }
      if (url.startsWith('/schedule?') || url === '/schedule') {
        return Promise.reject(new Error('Network error'));
      }
      return Promise.resolve(mockApiResponse([]));
    });

    renderWithAuth(<SchedulePage />);

    await waitFor(() => {
      expect(screen.getByText(/Network error/)).toBeInTheDocument();
    });
  });

  it('resets page to 1 when tournament tab changes', async () => {
    scheduleResponse = mockScheduleResponsePaginated;

    const user = userEvent.setup();
    renderWithAuth(<SchedulePage />);

    await waitFor(() => {
      expect(screen.getByText('My Schedule')).toBeInTheDocument();
    });

    const ratsTab = screen.getByRole('button', { name: 'RATS Double Elimination 2026' });
    await user.click(ratsTab);

    await waitFor(() => {
      const params = getScheduleQueryParams();
      expect(params.tournamentId).toBe('352');
      expect(params.page).toBe('1');
      expect(params.userId).toBeUndefined();
      expect(params.fullSchedule).toBeUndefined();
    });
  });

  it('passes missingGames param when toggled in admin panel', async () => {
    scheduleResponse = mockScheduleResponseAdmin;

    const user = userEvent.setup({ pointerEventsCheck: 0 });
    renderWithAuth(<SchedulePage />);

    await waitFor(() => {
      expect(screen.getByText('Show Admin Panel')).toBeInTheDocument();
    });

    const adminCheckbox = getCheckboxByLabel('Show Admin Panel');
    await user.click(adminCheckbox);

    const missingGamesBtn = screen.getByText('See missing games');
    await user.click(missingGamesBtn);

    await waitFor(() => {
      const params = getScheduleQueryParams();
      expect(params.missingGames).toBe('true');
    });
  });
});
