import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from 'test-utils';
import userEvent from '@testing-library/user-event';
import { mockTournamentList } from 'test/mocks/data';
import {
  useTournamentsMock,
  useTournamentsByStatusMock,
  useIsAuthenticatedMock,
} from 'test/mocks/handlers';
import Tournaments from '../index';

vi.mock('hooks/useTournaments', () => ({
  useTournaments: (...args: any[]) => useTournamentsMock(...args),
  useTournamentsByStatus: (...args: any[]) => useTournamentsByStatusMock(...args),
}));

vi.mock('hooks/useAuth', () => ({
  useIsAuthenticated: () => useIsAuthenticatedMock(),
}));

beforeEach(() => {
  vi.clearAllMocks();
  useTournamentsMock.mockReturnValue({ data: undefined, isLoading: false });
  useTournamentsByStatusMock.mockReturnValue({ data: mockTournamentList, isLoading: false });
  useIsAuthenticatedMock.mockReturnValue({
    isAuthenticated: true,
    isLoading: false,
    user: { id: '1', name: 'Admin', email: 'admin@test.com', role: 3 },
  });
});

describe('tournaments page', () => {
  it('renders tournament list with name, status, admins, and date', () => {
    render(<Tournaments />);

    // Names appear in both desktop table and mobile cards
    expect(screen.getAllByText('ITSL - Season 16').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('RATS Double Elimination 2026').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('RATS Cup 2026').length).toBeGreaterThanOrEqual(1);

    expect(screen.getAllByText('Julian').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Dmitry').length).toBeGreaterThanOrEqual(1);

    expect(screen.getAllByText('2026/09/01').length).toBeGreaterThanOrEqual(1);
  });

  it('filters out the Friendly Game tournament', () => {
    render(<Tournaments />);

    expect(screen.queryByText('Friendly Game')).not.toBeInTheDocument();
  });

  it('shows status filter and create button only for superadmin', () => {
    // Regular player — no admin controls
    useIsAuthenticatedMock.mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
      user: { id: '1', name: 'Player', email: 'p@test.com', role: 3 },
    });
    render(<Tournaments />);

    expect(screen.queryByText('Create New Tournament')).not.toBeInTheDocument();
    expect(screen.queryByText('Filter by Status')).not.toBeInTheDocument();
  });

  it('shows status filter and create button for superadmin', () => {
    useIsAuthenticatedMock.mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
      user: { id: '1', name: 'Superadmin', email: 'sa@test.com', role: 1 },
    });
    render(<Tournaments />);

    expect(screen.getByText('Create New Tournament')).toBeInTheDocument();
    // DropdownMenu shows the selected item text; default is "" which maps to "All Statuses"
    expect(screen.getByText('All Statuses')).toBeInTheDocument();
  });

  it('calls useTournaments with status when filter changes', async () => {
    useIsAuthenticatedMock.mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
      user: { id: '1', name: 'Superadmin', email: 'sa@test.com', role: 1 },
    });
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    render(<Tournaments />);

    // Open the status filter dropdown — trigger shows "All Statuses"
    const filterTrigger = screen.getByText('All Statuses');
    await user.click(filterTrigger);

    // Select "Ongoing" status — use role to target the dropdown item, not the table badge
    const ongoingOption = await screen.findByRole('menuitem', { name: 'Ongoing' });
    await user.click(ongoingOption);

    await waitFor(() => {
      expect(useTournamentsMock).toHaveBeenCalledWith({ status: '4' });
    });
  });
});
