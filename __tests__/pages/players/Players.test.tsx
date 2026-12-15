import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, act } from 'test-utils';
import userEvent from '@testing-library/user-event';
import { mockAxiosInstance, mockApiResponse, resetApiMocks } from 'test/mocks/api';
import Players from 'pages/players';

const mockPlayers = {
  results: [
    { id: '3157', rank: 1, name: 'Yauheni Mashkouski', countryCode: 'BY', rating: 4997 },
    { id: '2781', rank: 2, name: 'Tomasz Babicz', countryCode: 'PL', rating: 5259 },
    { id: '2213', rank: 3, name: 'Joshua Pink', countryCode: 'UK', rating: 5590 },
    { id: '2082', rank: 4, name: 'Jarek Grzaslewicz', countryCode: 'PL', rating: 6284 },
    { id: '3189', rank: 5, name: 'Matthieu Cravatte', countryCode: 'FR', rating: 5768 },
  ],
  totalRows: 120,
  currentPage: 1,
  totalPages: 6,
};

const mockUsers = {
  results: [
    { id: '3157', name: 'Yauheni Mashkouski' },
    { id: '2781', name: 'Tomasz Babicz' },
    { id: '2213', name: 'Joshua Pink' },
  ],
};

const mockCountries = [
  { id: 'PL', country_name: 'Poland', tld_code: '.pl' },
  { id: 'BY', country_name: 'Belarus', tld_code: '.by' },
  { id: 'FR', country_name: 'France', tld_code: '.fr' },
];

function setupApiResponses(players = mockPlayers) {
  mockAxiosInstance.get.mockImplementation((url: string) => {
    if (url.includes('/rating')) return Promise.resolve(mockApiResponse(players));
    if (url.includes('/users')) return Promise.resolve(mockApiResponse(mockUsers));
    if (url.includes('/countries')) return Promise.resolve(mockApiResponse(mockCountries));
    return Promise.resolve(mockApiResponse([]));
  });
}

beforeEach(() => {
  resetApiMocks();
  localStorage.clear();
});

describe('Players page', () => {
  it('renders player list and pagination when data is returned', async () => {
    setupApiResponses();
    render(<Players />);

    await waitFor(() => {
      expect(screen.getByText('Yauheni Mashkouski')).toBeInTheDocument();
    });

    expect(screen.getByText('Tomasz Babicz')).toBeInTheDocument();
    expect(screen.getByText('Joshua Pink')).toBeInTheDocument();
    expect(screen.getByText('Jarek Grzaslewicz')).toBeInTheDocument();
    expect(screen.getByText('Matthieu Cravatte')).toBeInTheDocument();

    expect(screen.getByText('Player List')).toBeInTheDocument();
    expect(screen.getByText('of 6')).toBeInTheDocument();

    const ratingCall = mockAxiosInstance.get.mock.calls.find((c: any[]) => c[0].includes('/rating'));
    expect(ratingCall[0]).toContain('p=1');
    expect(ratingCall[0]).toContain('pso=20');
  });

  it('hides pagination when filters are active', async () => {
    setupApiResponses();
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    render(<Players />);

    await waitFor(() => {
      expect(screen.getByText('Yauheni Mashkouski')).toBeInTheDocument();
    });

    expect(screen.getByText('of 6')).toBeInTheDocument();

    const playerTrigger = screen.getByText('Select Players...');
    await user.click(playerTrigger);
    await user.click(await screen.findByRole('menuitemcheckbox', { name: 'Yauheni Mashkouski' }));

    await waitFor(() => {
      expect(screen.queryByText('of 6')).not.toBeInTheDocument();
    });
  });

  it('calls endpoint when player filter changes with correct data', async () => {
    setupApiResponses();
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    render(<Players />);

    await waitFor(() => {
      expect(screen.getByText('Yauheni Mashkouski')).toBeInTheDocument();
    });

    const playerTrigger = screen.getByText('Select Players...');
    await user.click(playerTrigger);

    const yauheniOption = await screen.findByRole('menuitemcheckbox', { name: 'Yauheni Mashkouski' });
    await user.click(yauheniOption);

    await waitFor(() => {
      const ratingCalls = mockAxiosInstance.get.mock.calls.filter((c: any[]) => c[0].includes('/rating'));
      const lastCall = ratingCalls[ratingCalls.length - 1][0];
      expect(lastCall).toContain('playerFilter=3157');
    });
  });

  it('calls endpoint when federation filter changes with correct data', async () => {
    setupApiResponses();
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    render(<Players />);

    await waitFor(() => {
      expect(screen.getByText('Yauheni Mashkouski')).toBeInTheDocument();
    });

    const federationInput = screen.getByPlaceholderText('Type the Federation Name...');
    await user.type(federationInput, 'Pol');

    await waitFor(async () => {
      const polandOption = await screen.findByText('Poland');
      await user.click(polandOption);
    });

    await waitFor(() => {
      const ratingCalls = mockAxiosInstance.get.mock.calls.filter((c: any[]) => c[0].includes('/rating'));
      const lastCall = ratingCalls[ratingCalls.length - 1][0];
      expect(lastCall).toContain('countrySelected=PL');
    });
  });

  it('calls endpoint when playdeck filter is entered and Enter is pressed', async () => {
    setupApiResponses();
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    render(<Players />);

    await waitFor(() => {
      expect(screen.getByText('Yauheni Mashkouski')).toBeInTheDocument();
    });

    const playdeckInput = screen.getByPlaceholderText('Type the Playdek Name...');
    await user.type(playdeckInput, 'TestPlaydek');
    await user.keyboard('{Enter}');

    await waitFor(() => {
      const ratingCalls = mockAxiosInstance.get.mock.calls.filter((c: any[]) => c[0].includes('/rating'));
      const lastCall = ratingCalls[ratingCalls.length - 1][0];
      expect(lastCall).toContain('playdeck=TestPlaydek');
    });
  });
});
