import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from 'test-utils';
import {
  useAllUsersMock,
  useTournamentsByStatusMock,
  useRecreateGameMock,
} from 'test/mocks/handlers';
import RecreateFormPage from '../index';

const mockPush = vi.fn();
let mockSearchParams: URLSearchParams | null = null;

vi.mock('next/router', () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
    route: '/recreateform',
    pathname: '/recreateform',
    query: {},
    asPath: '/recreateform',
    events: { on: vi.fn(), off: vi.fn(), emit: vi.fn() },
  }),
}));

vi.mock('next/navigation', () => ({
  useSearchParams: () => mockSearchParams,
}));

vi.mock('components/ProtectedRoute', () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('hooks/useUsers', () => ({
  useAllUsers: (...args: any[]) => useAllUsersMock(...args),
}));

vi.mock('hooks/useTournaments', () => ({
  useTournamentsByStatus: (...args: any[]) => useTournamentsByStatusMock(...args),
}));

vi.mock('hooks/useRecreateGame', () => ({
  useRecreateGame: () => useRecreateGameMock(),
}));

let capturedProps: Record<string, any> = {};

vi.mock('components/RecreateForm/SubmitRecreateForm', () => ({
  default: (props: any) => {
    capturedProps = props;
    return (
      <div data-testid="recreate-form">
        <span data-testid="users-count">{props.users.length}</span>
        <span data-testid="leagues-count">{props.leagueTypes.length}</span>
        <button onClick={() => props.onSubmit({
          oldId: '50141',
          gameCode: 'C407',
          usaPlayerId: '3157',
          ussrPlayerId: '2781',
          tournamentId: '359',
          gameWinner: '1',
          endTurn: '7',
          endMode: 'VP Track (+20)',
          video1: '',
          insert: false,
          gameDate: new Date('2026-12-08'),
        })}>
          Submit
        </button>
      </div>
    );
  },
  __esModule: true,
}));

const mockUsers = {
  results: [
    { id: '3157', name: 'Yauheni Mashkouski' },
    { id: '2781', name: 'Tomasz Babicz' },
  ],
};

const mockTournaments = [
  { id: '359', tournament_name: 'ITSL - Season 16' },
];

function setupDefaults() {
  useAllUsersMock.mockReturnValue({ data: mockUsers, isLoading: false, error: null });
  useTournamentsByStatusMock.mockReturnValue({ data: mockTournaments, isLoading: false, error: null });
  useRecreateGameMock.mockReturnValue({
    mutateAsync: vi.fn().mockResolvedValue({}),
    isPending: false,
  });
  mockSearchParams = null;
}

beforeEach(() => {
  vi.clearAllMocks();
  capturedProps = {};
  setupDefaults();
});

describe('recreate form page', () => {
  it('renders the form with title', () => {
    render(<RecreateFormPage />);

    expect(screen.getByText('Recreate Game')).toBeInTheDocument();
    expect(screen.getByTestId('recreate-form')).toBeInTheDocument();
  });

  it('passes users and tournaments to the form', () => {
    render(<RecreateFormPage />);

    expect(screen.getByTestId('users-count')).toHaveTextContent('2');
    expect(screen.getByTestId('leagues-count')).toHaveTextContent('1');
  });

  it('shows loading state when data is loading', () => {
    useAllUsersMock.mockReturnValue({ data: undefined, isLoading: true, error: null });
    render(<RecreateFormPage />);

    expect(screen.queryByTestId('recreate-form')).not.toBeInTheDocument();
  });

  it('shows error state when data fails to load', () => {
    useAllUsersMock.mockReturnValue({ data: undefined, isLoading: false, error: new Error('Failed') });
    render(<RecreateFormPage />);

    expect(screen.getByText('Error Loading Form Data')).toBeInTheDocument();
    expect(screen.queryByTestId('recreate-form')).not.toBeInTheDocument();
  });

  it('submits recreate game and redirects on valid submission', async () => {
    const mutateAsync = vi.fn().mockResolvedValue({});
    useRecreateGameMock.mockReturnValue({ mutateAsync, isPending: false });

    render(<RecreateFormPage />);

    const submitButton = screen.getByText('Submit');
    submitButton.click();

    await waitFor(() => {
      expect(mutateAsync).toHaveBeenCalledWith(
        expect.objectContaining({
          oldId: '50141',
          gameCode: 'C407',
          gameWinner: '1',
          tournamentId: '359',
        })
      );
    });

    expect(mockPush).toHaveBeenCalledWith('/');
  });

  it('rejects submission with invalid turn/mode combination', async () => {
    const mutateAsync = vi.fn().mockResolvedValue({});
    useRecreateGameMock.mockReturnValue({ mutateAsync, isPending: false });

    render(<RecreateFormPage />);

    // Final Scoring on turn 7 is invalid
    await capturedProps.onSubmit({
      oldId: '50141',
      gameCode: 'C407',
      usaPlayerId: '3157',
      ussrPlayerId: '2781',
      tournamentId: '359',
      gameWinner: '1',
      endTurn: '7',
      endMode: 'Final Scoring',
      video1: '',
      insert: false,
      gameDate: new Date('2026-12-08'),
    });

    expect(mutateAsync).not.toHaveBeenCalled();
  });

  it('includes insert flag and gameDate when insert is enabled', async () => {
    const mutateAsync = vi.fn().mockResolvedValue({});
    useRecreateGameMock.mockReturnValue({ mutateAsync, isPending: false });

    render(<RecreateFormPage />);

    await capturedProps.onSubmit({
      oldId: '50141',
      gameCode: 'C407',
      usaPlayerId: '3157',
      ussrPlayerId: '2781',
      tournamentId: '359',
      gameWinner: '1',
      endTurn: '7',
      endMode: 'VP Track (+20)',
      video1: '',
      insert: true,
      gameDate: new Date('2026-06-15T00:00:00.000Z'),
    });

    await waitFor(() => {
      expect(mutateAsync).toHaveBeenCalledWith(
        expect.objectContaining({
          insert: true,
          gameDate: expect.any(String),
        })
      );
    });
  });
});
