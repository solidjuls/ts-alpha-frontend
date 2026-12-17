import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from 'test-utils';
import userEvent from '@testing-library/user-event';
import { mockGames } from 'test/mocks/data';
import { mockAxiosInstance, mockApiResponse, resetApiMocks } from 'test/mocks/api';
import Results from '../Results';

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

function setupApiResponses(tournaments = defaultTournaments) {
  mockAxiosInstance.get.mockImplementation((url: string) => {
    if (url.includes('/games')) return Promise.resolve(mockApiResponse(mockGames));
    if (url.includes('/users')) return Promise.resolve(mockApiResponse(defaultUsers));
    if (url.includes('/tournaments')) return Promise.resolve(mockApiResponse(tournaments));
    return Promise.resolve(mockApiResponse([]));
  });
}

beforeEach(() => {
  resetApiMocks();
  localStorage.clear();
});

describe('result page', () => {
  it('renders results and pagination data when data is returned from the endpoint', async () => {
    setupApiResponses();
    render(<Results />);

    await waitFor(() => {
      expect(screen.getByText('Yauheni Mashkouski')).toBeInTheDocument();
    });

    expect(screen.getByText('Tomasz Babicz')).toBeInTheDocument();
    expect(screen.getByText('Joshua Pink')).toBeInTheDocument();
    expect(screen.getByText('Dmitry Siziakin')).toBeInTheDocument();
    expect(screen.getByText('Jarek Grzaslewicz')).toBeInTheDocument();
    expect(screen.getByText('Paweł Januszewski')).toBeInTheDocument();
    expect(screen.getByText('Matthieu Cravatte')).toBeInTheDocument();
    expect(screen.getByText('Niels Vesterager Andersen')).toBeInTheDocument();

    expect(screen.getAllByText('ITSL - Season 16').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('RATS Double Elimination 2026')).toBeInTheDocument();
    expect(screen.getByText('RATS Cup 2026')).toBeInTheDocument();

    expect(screen.getByText('of 2494')).toBeInTheDocument();

    const gamesCall = mockAxiosInstance.get.mock.calls.find((c: any[]) => c[0].includes('/games'));
    expect(gamesCall[0]).toContain('p=1');
    expect(gamesCall[0]).toContain('pageSize=20');
  });

  it('calls endpoint when player filter changes with correct data', async () => {
    setupApiResponses();
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    render(<Results />);

    await waitFor(() => {
      expect(screen.getByText('Yauheni Mashkouski')).toBeInTheDocument();
    });

    const playerTrigger = screen.getByText('Select Players...');
    await user.click(playerTrigger);

    const yauheniOption = await screen.findByRole('menuitemcheckbox', { name: 'Yauheni Mashkouski' });
    await user.click(yauheniOption);

    await waitFor(() => {
      const gamesCalls = mockAxiosInstance.get.mock.calls.filter((c: any[]) => c[0].includes('/games'));
      const lastCall = gamesCalls[gamesCalls.length - 1][0];
      expect(lastCall).toContain('userFilter=3157');
    });
  });

  it('calls endpoint when tournament filter changes with correct data', async () => {
    setupApiResponses();
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    render(<Results />);

    await waitFor(() => {
      expect(screen.getByText('Yauheni Mashkouski')).toBeInTheDocument();
    });

    const tournamentTrigger = screen.getByText('Select Tournaments...');
    await user.click(tournamentTrigger);

    const itslOption = await screen.findByRole('menuitemcheckbox', { name: 'ITSL - Season 16' });
    await user.click(itslOption);

    await waitFor(() => {
      const gamesCalls = mockAxiosInstance.get.mock.calls.filter((c: any[]) => c[0].includes('/games'));
      const lastCall = gamesCalls[gamesCalls.length - 1][0];
      expect(lastCall).toContain('toFilter=359');
    });
  });

  it('allows selecting more than 3 tournaments', async () => {
    setupApiResponses(manyTournaments);
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    render(<Results />);

    await waitFor(() => {
      expect(screen.getByText('Yauheni Mashkouski')).toBeInTheDocument();
    });

    const tournamentTrigger = screen.getByText('Select Tournaments...');
    await user.click(tournamentTrigger);

    for (const name of ['ITSL - Season 16', 'RATS Double Elimination 2026', 'RATS Cup 2026', 'ITSL - Season 15']) {
      const option = await screen.findByRole('menuitemcheckbox', { name });
      await user.click(option);
    }

    await waitFor(() => {
      const gamesCalls = mockAxiosInstance.get.mock.calls.filter((c: any[]) => c[0].includes('/games'));
      const lastCall = gamesCalls[gamesCalls.length - 1][0];
      expect(lastCall).toContain('toFilter=359%2C352%2C342%2C300');
    });
  });

  it('only allows selecting 2 players on the filter', async () => {
    setupApiResponses();
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    render(<Results />);

    await waitFor(() => {
      expect(screen.getByText('Yauheni Mashkouski')).toBeInTheDocument();
    });

    const playerTrigger = screen.getByText('Select Players...');
    await user.click(playerTrigger);

    await user.click(await screen.findByRole('menuitemcheckbox', { name: 'Yauheni Mashkouski' }));
    await user.click(await screen.findByRole('menuitemcheckbox', { name: 'Tomasz Babicz' }));

    await waitFor(() => {
      const gamesCalls = mockAxiosInstance.get.mock.calls.filter((c: any[]) => c[0].includes('/games'));
      const lastCall = gamesCalls[gamesCalls.length - 1][0];
      expect(lastCall).toContain('userFilter=3157%2C2781');
    });

    const joshuaOption = await screen.findByRole('menuitemcheckbox', { name: 'Joshua Pink' });
    expect(joshuaOption).toHaveAttribute('aria-disabled', 'true');
  });

  it('calls endpoint with video filter when checkbox is toggled', async () => {
    setupApiResponses();
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    render(<Results />);

    await waitFor(() => {
      expect(screen.getByText('Yauheni Mashkouski')).toBeInTheDocument();
    });

    const checkbox = screen.getByRole('checkbox');
    await user.click(checkbox);

    await waitFor(() => {
      const gamesCalls = mockAxiosInstance.get.mock.calls.filter((c: any[]) => c[0].includes('/games'));
      const lastCall = gamesCalls[gamesCalls.length - 1][0];
      expect(lastCall).toContain('video=true');
    });
  });

  it('resets all filters when clear button is clicked', async () => {
    setupApiResponses();
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    render(<Results />);

    await waitFor(() => {
      expect(screen.getByText('Yauheni Mashkouski')).toBeInTheDocument();
    });

    const playerTrigger = screen.getByText('Select Players...');
    await user.click(playerTrigger);
    await user.click(await screen.findByRole('menuitemcheckbox', { name: 'Yauheni Mashkouski' }));
    await user.keyboard('{Escape}');

    await waitFor(() => {
      const gamesCalls = mockAxiosInstance.get.mock.calls.filter((c: any[]) => c[0].includes('/games'));
      expect(gamesCalls[gamesCalls.length - 1][0]).toContain('userFilter=3157');
    });

    const tournamentTrigger = screen.getByText('Select Tournaments...');
    await user.click(tournamentTrigger);
    await user.click(await screen.findByRole('menuitemcheckbox', { name: 'ITSL - Season 16' }));
    await user.keyboard('{Escape}');

    await waitFor(() => {
      const gamesCalls = mockAxiosInstance.get.mock.calls.filter((c: any[]) => c[0].includes('/games'));
      expect(gamesCalls[gamesCalls.length - 1][0]).toContain('toFilter=359');
    });

    const checkbox = screen.getByRole('checkbox');
    await user.click(checkbox);

    await waitFor(() => {
      const gamesCalls = mockAxiosInstance.get.mock.calls.filter((c: any[]) => c[0].includes('/games'));
      expect(gamesCalls[gamesCalls.length - 1][0]).toContain('video=true');
    });

    const clearButton = screen.getByText('Clear');
    await user.click(clearButton);

    await waitFor(() => {
      const gamesCalls = mockAxiosInstance.get.mock.calls.filter((c: any[]) => c[0].includes('/games'));
      // After Clear, a new call should be made without filters
      const clearedCall = gamesCalls.find((c: any[]) => {
        const url = c[0];
        return !url.includes('userFilter') && !url.includes('toFilter') && !url.includes('video') && url.includes('p=1');
      });
      expect(clearedCall).toBeTruthy();
    }, { timeout: 3000 });

    expect(screen.getByText('Select Players...')).toBeInTheDocument();
    expect(screen.getByText('Select Tournaments...')).toBeInTheDocument();
    expect(checkbox).not.toBeChecked();
  });
});
