import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from 'test-utils';
import userEvent from '@testing-library/user-event';
import { mockTournamentList } from 'test/mocks/data';
import { mockAxiosInstance, mockApiResponse, resetApiMocks } from 'test/mocks/api';
import Tournaments from 'pages/tournaments';

function setupApiResponses(role = 3) {
  mockAxiosInstance.get.mockImplementation((url: string) => {
    if (url.includes('/tournaments')) return Promise.resolve(mockApiResponse(mockTournamentList));
    if (url.includes('/auth/me') || url.includes('/auth/profile')) {
      return Promise.resolve(mockApiResponse({ id: '1', name: 'User', email: 'u@test.com', role }));
    }
    return Promise.resolve(mockApiResponse([]));
  });
}

beforeEach(() => {
  resetApiMocks();
});

describe('tournaments page', () => {
  it('renders tournament list with name, status, admins, and date', async () => {
    setupApiResponses();
    render(<Tournaments />);

    await waitFor(() => {
      expect(screen.getAllByText('ITSL - Season 16').length).toBeGreaterThanOrEqual(1);
    });

    expect(screen.getAllByText('RATS Double Elimination 2026').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('RATS Cup 2026').length).toBeGreaterThanOrEqual(1);

    expect(screen.getAllByText('Julian').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Dmitry').length).toBeGreaterThanOrEqual(1);

    expect(screen.getAllByText('2026/09/01').length).toBeGreaterThanOrEqual(1);
  });

  it('filters out the Friendly Game tournament', async () => {
    setupApiResponses();
    render(<Tournaments />);

    await waitFor(() => {
      expect(screen.getAllByText('ITSL - Season 16').length).toBeGreaterThanOrEqual(1);
    });

    expect(screen.queryByText('Friendly Game')).not.toBeInTheDocument();
  });

  it('shows status filter and create button only for superadmin', async () => {
    setupApiResponses(3); // PLAYER role
    render(<Tournaments />);

    await waitFor(() => {
      expect(screen.getAllByText('ITSL - Season 16').length).toBeGreaterThanOrEqual(1);
    });

    expect(screen.queryByText('Create New Tournament')).not.toBeInTheDocument();
    expect(screen.queryByText('All Statuses')).not.toBeInTheDocument();
  });

  it('shows status filter and create button for superadmin', async () => {
    setupApiResponses(1); // SUPERADMIN role
    render(<Tournaments />);

    await waitFor(() => {
      expect(screen.getByText('Create New Tournament')).toBeInTheDocument();
    });

    expect(screen.getByText('All Statuses')).toBeInTheDocument();
  });

  it('calls useTournaments with status when filter changes', async () => {
    setupApiResponses(1);
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    render(<Tournaments />);

    await waitFor(() => {
      expect(screen.getByText('All Statuses')).toBeInTheDocument();
    });

    const filterTrigger = screen.getByText('All Statuses');
    await user.click(filterTrigger);

    const ongoingOption = await screen.findByRole('menuitem', { name: 'Ongoing' });
    await user.click(ongoingOption);

    await waitFor(() => {
      const tournamentCalls = mockAxiosInstance.get.mock.calls.filter((c: any[]) => c[0].includes('/tournaments'));
      const lastCall = tournamentCalls[tournamentCalls.length - 1];
      // Service passes params as second arg: get('/tournaments', { params: { status: '4' } })
      expect(lastCall[1]).toEqual(expect.objectContaining({ params: expect.objectContaining({ status: '4' }) }));
    });
  });
});
