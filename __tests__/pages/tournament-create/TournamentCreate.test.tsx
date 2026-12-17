import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from 'test-utils';
import userEvent from '@testing-library/user-event';
import { mockAxiosInstance, mockApiResponse, resetApiMocks } from 'test/mocks/api';
import TournamentCreate from 'pages/tournament-create';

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
  DropdownWithLabel: ({ labelText, items, selectedItem, onSelect }: any) => (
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
  ),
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

vi.mock('components/EditFormComponents/DateComponent', () => ({
  default: ({ labelText }: any) => <div><label>{labelText}</label><input type="date" /></div>,
}));

const createTournamentMock = vi.fn().mockResolvedValue({ id: '999' });

vi.mock('hooks/useTournaments', () => ({
  useCreateTournament: () => ({
    mutateAsync: createTournamentMock,
    isPending: false,
  }),
  useCreateSubtournament: () => ({
    mutateAsync: vi.fn().mockResolvedValue({}),
    isPending: false,
  }),
  useTournamentsByStatus: () => ({
    data: [{ id: '359', tournament_name: 'ITSL - Season 16' }],
    isLoading: false,
  }),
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

function setupApiResponses() {
  mockAxiosInstance.get.mockImplementation((url: string) => {
    if (url.includes('/tournaments')) return Promise.resolve(mockApiResponse([{ id: '359', tournament_name: 'ITSL - Season 16' }]));
    return Promise.resolve(mockApiResponse([]));
  });
  mockAxiosInstance.post.mockImplementation((url: string) => {
    if (url.includes('/tournaments')) return Promise.resolve(mockApiResponse({ id: '999' }));
    return Promise.resolve(mockApiResponse({}));
  });
}

beforeEach(() => {
  resetApiMocks();
  mockPush.mockClear();
  setupApiResponses();
});

describe('tournament create page', () => {
  it('renders the form with all standard fields', async () => {
    render(<TournamentCreate />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Create Tournament' })).toBeInTheDocument();
    });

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

    await waitFor(() => {
      expect(screen.getByTestId('input-tournament-type')).toBeInTheDocument();
    });

    const typeSelect = screen.getByTestId('input-tournament-type');
    await user.selectOptions(typeSelect, 'playoff');

    expect(screen.queryByTestId('input-status')).not.toBeInTheDocument();
    expect(screen.queryByTestId('admin-typeahead')).not.toBeInTheDocument();

    expect(screen.getByText('Parent Tournament')).toBeInTheDocument();
  });

  it('calls createTournament and redirects on submit', async () => {
    render(<TournamentCreate />);

    await waitFor(() => {
      expect(screen.getByTestId('input-tournament-name')).toBeInTheDocument();
    });

    const nameField = screen.getByTestId('input-tournament-name');
    fireEvent.change(nameField, { target: { value: 'Test Tournament' } });

    const submitButton = screen.getByText('Create Tournament', { selector: 'button' });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(createTournamentMock).toHaveBeenCalledWith(
        expect.objectContaining({
          tournamentName: 'Test Tournament',
        })
      );
    });

    expect(mockPush).toHaveBeenCalledWith('/tournaments');
  });
});
