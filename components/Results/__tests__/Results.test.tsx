import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from 'test-utils';
import userEvent from '@testing-library/user-event';
import { mockGames } from 'test/mocks/data';
import { useGamesMock, useAllUsersMock, useTournamentsMock } from 'test/mocks/handlers';
import Results from '../Results';

vi.mock('hooks/useGames', () => ({
  useGames: (params: any) => useGamesMock(params),
}));

vi.mock('hooks/useUsers', () => ({
  useAllUsers: (...args: any[]) => useAllUsersMock(...args),
}));

vi.mock('hooks/useTournaments', () => ({
  useTournaments: (...args: any[]) => useTournamentsMock(...args),
}));

const defaultUsers = {
  results: [
    { id: '3157', name: 'Yauheni Mashkouski' },
    { id: '2781', name: 'Tomasz Babicz' },
    { id: '2213', name: 'Joshua Pink' },
  ],
};

const defaultTournaments = [
  { id: '359', tournament_name: 'ITSL - Season 16', status_id: 4 },
  { id: '352', tournament_name: 'RATS Double Elimination 2026', status_id: 4 },
];

const manyTournaments = [
  ...defaultTournaments,
  { id: '342', tournament_name: 'RATS Cup 2026', status_id: 4 },
  { id: '300', tournament_name: 'ITSL - Season 15', status_id: 4 },
];

function setupDefaults() {
  useGamesMock.mockImplementation(() => ({ data: mockGames, isLoading: false }));
  useAllUsersMock.mockReturnValue({ data: defaultUsers, isLoading: false });
  useTournamentsMock.mockReturnValue({ data: defaultTournaments, isLoading: false });
}

beforeEach(() => {
  vi.clearAllMocks();
  setupDefaults();
  localStorage.clear();
});

function getLastCallParams() {
  const calls = useGamesMock.mock.calls;
  return calls[calls.length - 1][0];
}

describe('result page', () => {
  it('renders results and pagination data when data is returned from the endpoint', async () => {
    render(<Results />);

    expect(useGamesMock).toHaveBeenCalledWith(
      expect.objectContaining({ p: 1, pageSize: 20 })
    );

    expect(screen.getByText('Yauheni Mashkouski')).toBeInTheDocument();
    expect(screen.getByText('Tomasz Babicz')).toBeInTheDocument();
    expect(screen.getByText('Joshua Pink')).toBeInTheDocument();
    expect(screen.getByText('Dmitry Siziakin')).toBeInTheDocument();
    expect(screen.getByText('Jarek Grzaslewicz')).toBeInTheDocument();
    expect(screen.getByText('Paweł Januszewski')).toBeInTheDocument();
    expect(screen.getByText('Matthieu Cravatte')).toBeInTheDocument();
    expect(screen.getByText('Niels Vesterager Andersen')).toBeInTheDocument();

    expect(screen.getAllByText('ITSL - Season 16').length).toBeGreaterThan(0);
    expect(screen.getByText('RATS Double Elimination 2026')).toBeInTheDocument();
    expect(screen.getByText('RATS Cup 2026')).toBeInTheDocument();

    expect(screen.getByText('of 2494')).toBeInTheDocument();
  });

  it('calls endpoint when player filter changes with correct data', async () => {
    const user = userEvent.setup();
    render(<Results />);

    expect(useGamesMock).toHaveBeenCalledWith(
      expect.objectContaining({ p: 1, pageSize: 20 })
    );

    const playerTrigger = screen.getByText('Select Players...');
    await user.click(playerTrigger);

    const yauheniOption = await screen.findByRole('menuitemcheckbox', { name: 'Yauheni Mashkouski' });
    await user.click(yauheniOption);

    await waitFor(() => {
      expect(getLastCallParams()).toEqual(
        expect.objectContaining({
          p: 1,
          pageSize: 20,
          userFilter: '3157',
        })
      );
    });
  });

  it('calls endpoint when tournament filter changes with correct data', async () => {
    const user = userEvent.setup();
    render(<Results />);

    const tournamentTrigger = screen.getByText('Select Tournaments...');
    await user.click(tournamentTrigger);

    const itslOption = await screen.findByRole('menuitemcheckbox', { name: 'ITSL - Season 16' });
    await user.click(itslOption);

    await waitFor(() => {
      expect(getLastCallParams()).toEqual(
        expect.objectContaining({
          p: 1,
          pageSize: 20,
          toFilter: '359',
        })
      );
    });
  });

  it('allows selecting more than 3 tournaments', async () => {
    useTournamentsMock.mockReturnValue({ data: manyTournaments, isLoading: false });
    const user = userEvent.setup();
    render(<Results />);

    const tournamentTrigger = screen.getByText('Select Tournaments...');
    await user.click(tournamentTrigger);

    // Select all 4 tournaments
    for (const name of ['ITSL - Season 16', 'RATS Double Elimination 2026', 'RATS Cup 2026', 'ITSL - Season 15']) {
      const option = await screen.findByRole('menuitemcheckbox', { name });
      await user.click(option);
    }

    await waitFor(() => {
      const params = getLastCallParams();
      const ids = params.toFilter.split(',');
      expect(ids).toEqual(['359', '352', '342', '300']);
    });
  });

  it('only allows selecting 2 players on the filter', async () => {
    const user = userEvent.setup();
    render(<Results />);

    const playerTrigger = screen.getByText('Select Players...');
    await user.click(playerTrigger);

    // Select 2 players — should succeed
    await user.click(await screen.findByRole('menuitemcheckbox', { name: 'Yauheni Mashkouski' }));
    await user.click(await screen.findByRole('menuitemcheckbox', { name: 'Tomasz Babicz' }));

    await waitFor(() => {
      const params = getLastCallParams();
      expect(params.userFilter).toBe('3157,2781');
    });

    // 3rd player option should be disabled
    const joshuaOption = await screen.findByRole('menuitemcheckbox', { name: 'Joshua Pink' });
    expect(joshuaOption).toHaveAttribute('aria-disabled', 'true');
  });

  it('calls endpoint with video filter when checkbox is toggled', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    render(<Results />);

    const checkbox = screen.getByRole('checkbox');
    await user.click(checkbox);

    await waitFor(() => {
      expect(getLastCallParams()).toEqual(
        expect.objectContaining({
          p: 1,
          pageSize: 20,
          video: true,
        })
      );
    });
  });

  it('resets all filters when clear button is clicked', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    render(<Results />);

    // Apply player filter
    const playerTrigger = screen.getByText('Select Players...');
    await user.click(playerTrigger);
    await user.click(await screen.findByRole('menuitemcheckbox', { name: 'Yauheni Mashkouski' }));
    await user.keyboard('{Escape}');

    await waitFor(() => {
      expect(getLastCallParams().userFilter).toBe('3157');
    });

    // Apply tournament filter
    const tournamentTrigger = screen.getByText('Select Tournaments...');
    await user.click(tournamentTrigger);
    await user.click(await screen.findByRole('menuitemcheckbox', { name: 'ITSL - Season 16' }));
    await user.keyboard('{Escape}');

    await waitFor(() => {
      expect(getLastCallParams().toFilter).toBe('359');
    });

    // Apply video filter
    const checkbox = screen.getByRole('checkbox');
    await user.click(checkbox);

    await waitFor(() => {
      expect(getLastCallParams().video).toBe(true);
    });

    // Click Clear
    const clearButton = screen.getByText('Clear');
    await user.click(clearButton);

    await waitFor(() => {
      const params = getLastCallParams();
      expect(params).toEqual({ p: 1, pageSize: 20 });
    });

    expect(screen.getByText('Select Players...')).toBeInTheDocument();
    expect(screen.getByText('Select Tournaments...')).toBeInTheDocument();
    expect(checkbox).not.toBeChecked();
  });
});
