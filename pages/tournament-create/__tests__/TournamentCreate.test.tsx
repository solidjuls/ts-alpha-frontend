import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from 'test-utils';
import userEvent from '@testing-library/user-event';
import {
  useTournamentsByStatusMock,
  useCreateTournamentMock,
  useCreateSubtournamentMock,
} from 'test/mocks/handlers';
import TournamentCreate from '../index';

const mockPush = vi.fn();

vi.mock('next/router', () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
    route: '/tournament-create',
    pathname: '/tournament-create',
    query: {},
    asPath: '/tournament-create',
    events: { on: vi.fn(), off: vi.fn(), emit: vi.fn() },
  }),
}));

vi.mock('hooks/useTournaments', () => ({
  useCreateTournament: () => useCreateTournamentMock(),
  useCreateSubtournament: () => useCreateSubtournamentMock(),
  useTournamentsByStatus: (...args: any[]) => useTournamentsByStatusMock(...args),
}));

vi.mock('components/UserTypeahead', () => ({
  default: ({ labelText, onSelect, placeholder }: any) => (
    <div>
      <label>{labelText}</label>
      <input
        data-testid="admin-typeahead"
        placeholder={placeholder}
        onChange={(e) => onSelect({ value: e.target.value })}
      />
    </div>
  ),
}));

vi.mock('components/EditFormComponents/DateComponent', () => ({
  default: ({ labelText }: any) => <div><label>{labelText}</label><input type="date" /></div>,
}));

vi.mock('components/EditFormComponents', () => ({
  EditTextComponent: ({ labelText, inputValue, onInputValueChange }: any) => (
    <div>
      <label>{labelText}</label>
      <input
        value={inputValue || ''}
        onChange={(e) => onInputValueChange(e.target.value)}
        data-testid={`input-${labelText.toLowerCase().replace(/\s+/g, '-')}`}
      />
    </div>
  ),
  DropdownWithLabel: ({ labelText, items, selectedItem, onSelect }: any) => {
    const selected = items.find((i: any) => i.value === selectedItem);
    return (
      <div>
        <label>{labelText}</label>
        <select
          data-testid={`input-${labelText.toLowerCase().replace(/\s+/g, '-')}`}
          value={selectedItem}
          onChange={(e) => onSelect(e.target.value)}
        >
          {items.map((item: any) => (
            <option key={item.value} value={item.value}>{item.text}</option>
          ))}
        </select>
      </div>
    );
  },
}));

vi.mock('components/EditFormComponents/EditTextArea', () => ({
  EditTextAreaComponent: ({ labelText, inputValue, onInputValueChange }: any) => (
    <div>
      <label>{labelText}</label>
      <textarea
        value={inputValue || ''}
        onChange={(e) => onInputValueChange(e.target.value)}
        data-testid={`textarea-${labelText.toLowerCase().replace(/\s+/g, '-')}`}
      />
    </div>
  ),
}));

beforeEach(() => {
  vi.clearAllMocks();
  useTournamentsByStatusMock.mockReturnValue({
    data: [{ id: '359', tournament_name: 'ITSL - Season 16' }],
    isLoading: false,
  });
  useCreateTournamentMock.mockReturnValue({
    mutateAsync: vi.fn().mockResolvedValue({}),
    isPending: false,
  });
  useCreateSubtournamentMock.mockReturnValue({
    mutateAsync: vi.fn().mockResolvedValue({}),
    isPending: false,
  });
});

describe('tournament create page', () => {
  it('renders the form with all standard fields', () => {
    render(<TournamentCreate />);

    expect(screen.getByRole('heading', { name: 'Create Tournament' })).toBeInTheDocument();
    expect(screen.getByTestId('input-tournament-type')).toBeInTheDocument();
    expect(screen.getByTestId('input-tournament-name')).toBeInTheDocument();
    expect(screen.getByTestId('input-status')).toBeInTheDocument();
    expect(screen.getByTestId('admin-typeahead')).toBeInTheDocument();
    expect(screen.getByText('Starting Date')).toBeInTheDocument();
    expect(screen.getByTestId('textarea-description')).toBeInTheDocument();
  });

  it('shows parent tournament dropdown when switched to playoff type', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    render(<TournamentCreate />);

    // Switch tournament type to playoff via the select
    const typeSelect = screen.getByTestId('input-tournament-type');
    await user.selectOptions(typeSelect, 'playoff');

    // Standard-only fields should be gone
    expect(screen.queryByTestId('input-status')).not.toBeInTheDocument();
    expect(screen.queryByTestId('admin-typeahead')).not.toBeInTheDocument();

    // Playoff-specific field should appear
    expect(screen.getByText('Parent Tournament')).toBeInTheDocument();
  });

  it('calls createTournament mutation and redirects on submit', async () => {
    const mutateAsync = vi.fn().mockResolvedValue({});
    useCreateTournamentMock.mockReturnValue({ mutateAsync, isPending: false });

    const user = userEvent.setup({ pointerEventsCheck: 0 });
    render(<TournamentCreate />);

    // Fill in tournament name
    const nameField = screen.getByTestId('input-tournament-name');
    await user.type(nameField, 'Test Tournament');

    // Click submit
    const submitButton = screen.getByRole('button', { name: /create tournament/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(mutateAsync).toHaveBeenCalledWith(
        expect.objectContaining({
          tournamentName: 'Test Tournament',
        })
      );
    });

    expect(mockPush).toHaveBeenCalledWith('/tournaments');
  });
});
