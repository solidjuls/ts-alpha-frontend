import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from 'test-utils';
import userEvent from '@testing-library/user-event';
import { mockAxiosInstance, mockApiResponse, resetApiMocks } from 'test/mocks/api';
import HallOfFamePage from 'pages/hall-of-fame';

const mockHallOfFameApi = [
  { id: '1', season: '2024', league_type: 'ITSL', players: 32, winner: { id: '3157', name: 'Yauheni Mashkouski' }, winner_id: '3157', flag1: 'BY', second: { id: '2781', name: 'Tomasz Babicz' }, second_id: '2781', flag2: 'PL', third: { id: '2213', name: 'Joshua Pink' }, third_id: '2213', flag3: 'UK' },
  { id: '2', season: '2023', league_type: 'ITSL', players: 28, winner: { id: '2781', name: 'Tomasz Babicz' }, winner_id: '2781', flag1: 'PL', second: { id: '3157', name: 'Yauheni Mashkouski' }, second_id: '3157', flag2: 'BY', third: { id: '1864', name: 'Dmitry Siziakin' }, third_id: '1864', flag3: 'ES' },
  { id: '3', season: '2024', league_type: 'OTSL', players: 16, winner: { id: '2213', name: 'Joshua Pink' }, winner_id: '2213', flag1: 'UK', second: { id: '2082', name: 'Jarek Grzaslewicz' }, second_id: '2082', flag2: 'PL', third: { id: '2537', name: 'Paweł Januszewski' }, third_id: '2537', flag3: 'PL' },
  { id: '4', season: '2024', league_type: 'RATS', players: 12, winner: { id: '3189', name: 'Matthieu Cravatte' }, winner_id: '3189', flag1: 'FR', second: { id: '2495', name: 'Niels Vesterager Andersen' }, second_id: '2495', flag2: 'DK' },
];

function setupApiResponses() {
  mockAxiosInstance.get.mockImplementation((url: string) => {
    if (url.includes('/hall-of-fame')) {
      return Promise.resolve(mockApiResponse(mockHallOfFameApi));
    }
    return Promise.resolve(mockApiResponse([]));
  });
}

beforeEach(() => {
  resetApiMocks();
  setupApiResponses();
});

describe('hall of fame page', () => {
  it('renders page title and description', async () => {
    render(<HallOfFamePage />);

    await waitFor(() => {
      expect(screen.getByText('Hall of Fame')).toBeInTheDocument();
    });

    expect(screen.getByText(/largest, oldest, and arguably most prestigious/)).toBeInTheDocument();
  });

  it('renders league sections with data', async () => {
    render(<HallOfFamePage />);

    await waitFor(() => {
      expect(screen.getAllByText('Yauheni Mashkouski').length).toBeGreaterThanOrEqual(1);
    });

    expect(screen.getByText(/International Twilight Struggle League/)).toBeInTheDocument();
    expect(screen.getByText(/Online Twilight Struggle League/)).toBeInTheDocument();
    expect(screen.getByText(/Asynchronous Leagues \(RATS\)/)).toBeInTheDocument();
  });

  it('renders winner, second, and third place with medals', async () => {
    render(<HallOfFamePage />);

    await waitFor(() => {
      expect(screen.getAllByText('Yauheni Mashkouski').length).toBeGreaterThanOrEqual(1);
    });

    expect(screen.getAllByTitle('Winner').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByTitle('Second place').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByTitle('Third place').length).toBeGreaterThanOrEqual(1);
  });

  it('renders player names from multiple leagues', async () => {
    render(<HallOfFamePage />);

    await waitFor(() => {
      expect(screen.getAllByText('Yauheni Mashkouski').length).toBeGreaterThanOrEqual(1);
    });

    expect(screen.getAllByText('Tomasz Babicz').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Joshua Pink').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Matthieu Cravatte').length).toBeGreaterThanOrEqual(1);
  });

  it('renders season and player count', async () => {
    render(<HallOfFamePage />);

    await waitFor(() => {
      expect(screen.getAllByText('Yauheni Mashkouski').length).toBeGreaterThanOrEqual(1);
    });

    expect(screen.getAllByText('2024').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('32').length).toBeGreaterThanOrEqual(1);
  });

  it('toggles quick links section', async () => {
    const user = userEvent.setup();
    render(<HallOfFamePage />);

    await waitFor(() => {
      expect(screen.getAllByText('Yauheni Mashkouski').length).toBeGreaterThanOrEqual(1);
    });

    const quickLinksElements = screen.getAllByText('Quick Links');
    const toggle = quickLinksElements.find(el => el.tagName === 'BUTTON') || quickLinksElements[0];
    await user.click(toggle);

    const itslLink = screen.getByRole('link', { name: 'ITSL' });
    expect(itslLink).toBeInTheDocument();
  });

  it('shows loading state while data loads', () => {
    mockAxiosInstance.get.mockImplementation(() => new Promise(() => {}));

    const { container } = render(<HallOfFamePage />);

    expect(screen.queryByText('Hall of Fame')).not.toBeInTheDocument();
  });

  it('shows error state when API fails', async () => {
    mockAxiosInstance.get.mockImplementation((url: string) => {
      if (url.includes('/hall-of-fame')) {
        return Promise.reject(new Error('API error'));
      }
      return Promise.resolve(mockApiResponse([]));
    });

    render(<HallOfFamePage />);

    await waitFor(() => {
      expect(screen.getByText('Error Loading Hall of Fame')).toBeInTheDocument();
    });
  });
});
