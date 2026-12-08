import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from 'test-utils';
import userEvent from '@testing-library/user-event';
import {
  mockScheduleResponse,
  mockScheduleResponseAdmin,
  mockScheduleResponsePaginated,
  mockUsers,
} from 'test/mocks/data';
import {
  useSchedulesMock,
  useTournamentsByStatusMock,
  useAllUsersMock,
  useDeleteScheduleMock,
} from 'test/mocks/handlers';
import SchedulePage from '../index';

vi.mock('hooks/useSchedule', () => ({
  useSchedules: (...args: any[]) => useSchedulesMock(...args),
  useDeleteSchedule: () => useDeleteScheduleMock(),
}));

vi.mock('hooks/useTournaments', () => ({
  useTournamentsByStatus: (...args: any[]) => useTournamentsByStatusMock(...args),
}));

vi.mock('hooks/useUsers', () => ({
  useAllUsers: (...args: any[]) => useAllUsersMock(...args),
}));

vi.mock('contexts/AuthProviderNew', () => ({
  useAuth: () => ({
    user: { id: '3157', name: 'Yauheni Mashkouski', role: 3, email: 'test@test.com' },
    isAuthenticated: true,
    isLoading: false,
  }),
}));

vi.mock('components/ProtectedRoute', () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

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
  DueDateDisplay: ({ dueDate, scheduleId, admin }: any) => (
    <div data-testid={`due-date-${scheduleId}`}>
      {admin ? `Admin Date Editor ${scheduleId}` : `Due Date ${scheduleId}`}
    </div>
  ),
}));

vi.mock('use-debounce', () => ({
  useDebounce: (value: any) => [value, false],
}));

function setupDefaults() {
  useSchedulesMock.mockReturnValue({
    data: mockScheduleResponse,
    isLoading: false,
    error: null,
    isFetching: false,
  });
  useTournamentsByStatusMock.mockReturnValue({ data: [], isLoading: false });
  useAllUsersMock.mockReturnValue({ data: mockUsers, isLoading: false });
  useDeleteScheduleMock.mockReturnValue({ mutateAsync: vi.fn(), isPending: false });
}

beforeEach(() => {
  vi.clearAllMocks();
  setupDefaults();
});

function getLastCallParams() {
  const calls = useSchedulesMock.mock.calls;
  return calls[calls.length - 1][0];
}

function getCheckboxByLabel(labelText: string): HTMLElement {
  const label = screen.getByText(labelText);
  return label.previousElementSibling as HTMLElement;
}

describe('schedule page', () => {
  it('renders schedule data with player names, tournament, game code, and dates', async () => {
    render(<SchedulePage />);

    expect(screen.getByText('My Schedule')).toBeInTheDocument();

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
    render(<SchedulePage />);

    expect(screen.getByRole('button', { name: 'ITSL - Season 16' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'RATS Double Elimination 2026' })).toBeInTheDocument();
  });

  it('calls endpoint with tournamentId when tab is clicked', async () => {
    const user = userEvent.setup();
    render(<SchedulePage />);

    const ratsTab = screen.getByRole('button', { name: 'RATS Double Elimination 2026' });
    await user.click(ratsTab);

    await waitFor(() => {
      expect(getLastCallParams()).toEqual(
        expect.objectContaining({
          tournamentId: '352',
          page: 1,
        })
      );
    });
  });

  it('calls endpoint with userId when player filter is selected', async () => {
    const user = userEvent.setup();
    render(<SchedulePage />);

    const input = screen.getByPlaceholderText('Filter by Player');
    await user.type(input, 'Yau');

    const option = await screen.findByRole('option', { name: 'Yauheni Mashkouski' });
    await user.click(option);

    await waitFor(() => {
      expect(getLastCallParams()).toEqual(
        expect.objectContaining({
          userId: '3157',
          page: 1,
        })
      );
    });
  });

  it('calls endpoint with fullSchedule when checkbox is toggled', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    render(<SchedulePage />);

    expect(getLastCallParams()).toEqual(
      expect.objectContaining({ fullSchedule: 0 })
    );

    const checkbox = getCheckboxByLabel('Show Full Schedule');
    await user.click(checkbox);

    await waitFor(() => {
      expect(getLastCallParams()).toEqual(
        expect.objectContaining({ fullSchedule: 1 })
      );
    });
  });

  it('shows pagination when totalPages > 1', async () => {
    useSchedulesMock.mockReturnValue({
      data: mockScheduleResponsePaginated,
      isLoading: false,
      error: null,
      isFetching: false,
    });

    render(<SchedulePage />);

    expect(screen.getByText('of 3')).toBeInTheDocument();
  });

  it('does not show admin controls for non-admin user', async () => {
    render(<SchedulePage />);

    expect(screen.queryByText('Show Admin Panel')).not.toBeInTheDocument();
  });

  it('shows admin panel checkbox for tournament admin', async () => {
    useSchedulesMock.mockReturnValue({
      data: mockScheduleResponseAdmin,
      isLoading: false,
      error: null,
      isFetching: false,
    });

    render(<SchedulePage />);

    expect(screen.getByText('Show Admin Panel')).toBeInTheDocument();
  });

  it('shows ScheduleFilter when admin panel is toggled', async () => {
    useSchedulesMock.mockReturnValue({
      data: mockScheduleResponseAdmin,
      isLoading: false,
      error: null,
      isFetching: false,
    });

    const user = userEvent.setup({ pointerEventsCheck: 0 });
    render(<SchedulePage />);

    const adminCheckbox = getCheckboxByLabel('Show Admin Panel');
    await user.click(adminCheckbox);

    expect(screen.getByTestId('schedule-filter')).toBeInTheDocument();
    expect(screen.getByText('ScheduleFilter for 359')).toBeInTheDocument();
  });

  it('renders unplayed games before played games', async () => {
    render(<SchedulePage />);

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
    render(<SchedulePage />);

    const submitGameLinks = document.querySelectorAll('a[href*="/submit-game"]');
    expect(submitGameLinks.length).toBe(2);

    const gameLink = document.querySelector('a[href*="/games?id=50140"]');
    expect(gameLink).toBeTruthy();
  });

  it('shows loading state when data is loading', async () => {
    useSchedulesMock.mockReturnValue({
      data: undefined,
      isLoading: true,
      error: null,
      isFetching: false,
    });

    render(<SchedulePage />);

    expect(screen.queryByText('My Schedule')).not.toBeInTheDocument();
  });

  it('shows empty state when no schedules exist', async () => {
    useSchedulesMock.mockReturnValue({
      data: { results: [], totalRows: 0, currentPage: 1, totalPages: 1, defaultTournament: '359', userTournaments: [] },
      isLoading: false,
      error: null,
      isFetching: false,
    });

    render(<SchedulePage />);

    expect(screen.getByText('There are no schedules for this tournament.')).toBeInTheDocument();
  });

  it('shows error message when query fails', async () => {
    useSchedulesMock.mockReturnValue({
      data: undefined,
      isLoading: false,
      error: new Error('Network error'),
      isFetching: false,
    });

    render(<SchedulePage />);

    expect(screen.getByText(/Network error/)).toBeInTheDocument();
  });

  it('resets page to 1 when tournament tab changes', async () => {
    useSchedulesMock.mockReturnValue({
      data: mockScheduleResponsePaginated,
      isLoading: false,
      error: null,
      isFetching: false,
    });

    const user = userEvent.setup();
    render(<SchedulePage />);

    const ratsTab = screen.getByRole('button', { name: 'RATS Double Elimination 2026' });
    await user.click(ratsTab);

    await waitFor(() => {
      expect(getLastCallParams()).toEqual(
        expect.objectContaining({
          tournamentId: '352',
          page: 1,
          userId: null,
          fullSchedule: 0,
        })
      );
    });
  });

  it('passes missingGames param when toggled in admin panel', async () => {
    useSchedulesMock.mockReturnValue({
      data: mockScheduleResponseAdmin,
      isLoading: false,
      error: null,
      isFetching: false,
    });

    const user = userEvent.setup({ pointerEventsCheck: 0 });
    render(<SchedulePage />);

    const adminCheckbox = getCheckboxByLabel('Show Admin Panel');
    await user.click(adminCheckbox);

    const missingGamesBtn = screen.getByText('See missing games');
    await user.click(missingGamesBtn);

    await waitFor(() => {
      expect(getLastCallParams()).toEqual(
        expect.objectContaining({
          missingGames: true,
        })
      );
    });
  });
});
