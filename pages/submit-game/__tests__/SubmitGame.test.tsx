import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from 'test-utils';
import {
  useAllUsersMock,
  useOngoingTournamentsWithoutScheduleMock,
  useTournamentsByIdMock,
  useSubmitGameMock,
  useRecreateGameMock,
  useAuthMock,
} from 'test/mocks/handlers';
import SubmitGamePage from '../index';

const mockPush = vi.fn();
let mockQuery: Record<string, string> = {};

vi.mock('next/router', () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
    route: '/submit-game',
    pathname: '/submit-game',
    query: mockQuery,
    asPath: '/submit-game',
    isReady: true,
    events: { on: vi.fn(), off: vi.fn(), emit: vi.fn() },
  }),
}));

vi.mock('contexts/AuthProviderNew', () => ({
  useAuth: () => useAuthMock(),
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('components/ProtectedRoute', () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('hooks/useUsers', () => ({
  useAllUsers: (...args: any[]) => useAllUsersMock(...args),
}));

vi.mock('hooks/useTournaments', () => ({
  useOngoingTournamentsWithoutSchedule: (...args: any[]) => useOngoingTournamentsWithoutScheduleMock(...args),
  useTournamentsById: (...args: any[]) => useTournamentsByIdMock(...args),
}));

vi.mock('hooks/useGames', () => ({
  useSubmitGame: () => useSubmitGameMock(),
}));

vi.mock('hooks/useRecreateGame', () => ({
  useRecreateGame: () => useRecreateGameMock(),
}));

let capturedProps: Record<string, any> = {};

vi.mock('components/SubmitGame/SubmitGameForm', () => ({
  default: (props: any) => {
    capturedProps = props;
    return (
      <div data-testid="submit-game-form">
        <span data-testid="mode-schedule">{String(props.isScheduleMode)}</span>
        <span data-testid="mode-admin">{String(props.isAdminMode)}</span>
        <span data-testid="random-sides">{String(props.randomSides)}</span>
        {props.usaPlayerName && <span data-testid="usa-player-name">{props.usaPlayerName}</span>}
        {props.ussrPlayerName && <span data-testid="ussr-player-name">{props.ussrPlayerName}</span>}
        <button onClick={() => props.onSubmit({
          gameWinner: '1',
          gameCode: 'A100',
          tournamentId: '359',
          tournamentName: 'ITSL',
          opponentWas: '2781',
          playedAs: '1',
          endTurn: '7',
          endMode: 'VP Track (+20)',
          video1: '',
          usaPlayerId: '3157',
          ussrPlayerId: '2781',
        })}>
          Submit
        </button>
      </div>
    );
  },
}));

const mockUsers = {
  results: [
    { id: '3157', name: 'Yauheni Mashkouski' },
    { id: '2781', name: 'Tomasz Babicz' },
    { id: '2213', name: 'Joshua Pink' },
  ],
};

const mockTournaments = [
  { id: '359', tournament_name: 'ITSL - Season 16' },
];

function setupDefaults() {
  useAuthMock.mockReturnValue({
    isAuthenticated: true,
    isLoading: false,
    user: { id: '3157', name: 'Yauheni', email: 'y@test.com', role: 3 },
  });
  useAllUsersMock.mockReturnValue({ data: mockUsers, isLoading: false });
  useOngoingTournamentsWithoutScheduleMock.mockReturnValue({ data: mockTournaments, isLoading: false });
  useTournamentsByIdMock.mockReturnValue({ data: [], isLoading: false });
  useSubmitGameMock.mockReturnValue({
    mutateAsync: vi.fn().mockResolvedValue({}),
    isPending: false,
  });
  useRecreateGameMock.mockReturnValue({
    mutateAsync: vi.fn().mockResolvedValue({}),
    isPending: false,
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  mockQuery = {};
  capturedProps = {};
  setupDefaults();
});

describe('submit game page', () => {
  it('renders form in normal mode with no schedule params', () => {
    render(<SubmitGamePage />);

    expect(screen.getByTestId('submit-game-form')).toBeInTheDocument();
    expect(screen.getByTestId('mode-schedule')).toHaveTextContent('false');
    expect(screen.getByTestId('mode-admin')).toHaveTextContent('false');
    expect(screen.getByTestId('random-sides')).toHaveTextContent('false');
  });

  it('detects schedule mode when idUsa and idUssr query params present', () => {
    mockQuery = { idUsa: '3157', idUssr: '2781', randomSides: '1' };
    render(<SubmitGamePage />);

    expect(screen.getByTestId('mode-schedule')).toHaveTextContent('true');
    expect(screen.getByTestId('random-sides')).toHaveTextContent('true');
  });

  it('detects admin mode when user is neither player with randomSides', () => {
    // User 2213 is neither 3157 nor 2781
    useAuthMock.mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
      user: { id: '2213', name: 'Joshua', email: 'j@test.com', role: 3 },
    });
    mockQuery = { idUsa: '3157', idUssr: '2781', randomSides: '1' };
    render(<SubmitGamePage />);

    expect(screen.getByTestId('mode-admin')).toHaveTextContent('true');
  });

  it('does not enter admin mode when user is one of the players', () => {
    // User 3157 IS one of the players
    mockQuery = { idUsa: '3157', idUssr: '2781', randomSides: '1' };
    render(<SubmitGamePage />);

    expect(screen.getByTestId('mode-admin')).toHaveTextContent('false');
  });

  it('resolves player names in schedule mode', () => {
    mockQuery = { idUsa: '3157', idUssr: '2781', randomSides: '1' };
    render(<SubmitGamePage />);

    expect(screen.getByTestId('usa-player-name')).toHaveTextContent('Yauheni Mashkouski');
    expect(screen.getByTestId('ussr-player-name')).toHaveTextContent('Tomasz Babicz');
  });

  it('validates Final Scoring must be on turn 11', async () => {
    const mutateAsync = vi.fn().mockResolvedValue({});
    useSubmitGameMock.mockReturnValue({ mutateAsync, isPending: false });

    render(<SubmitGamePage />);

    // Call onSubmit with invalid combination: Final Scoring on turn 7
    await capturedProps.onSubmit({
      gameWinner: '1',
      gameCode: 'A100',
      tournamentId: '359',
      tournamentName: 'ITSL',
      opponentWas: '2781',
      playedAs: '1',
      endTurn: '7',
      endMode: 'Final Scoring',
      video1: '',
    });

    expect(mutateAsync).not.toHaveBeenCalled();
  });

  it('submits game and redirects on valid submission', async () => {
    const mutateAsync = vi.fn().mockResolvedValue({});
    useSubmitGameMock.mockReturnValue({ mutateAsync, isPending: false });

    render(<SubmitGamePage />);

    // Click the submit button in our mock form
    const submitButton = screen.getByText('Submit');
    submitButton.click();

    await waitFor(() => {
      expect(mutateAsync).toHaveBeenCalledWith(
        expect.objectContaining({
          gameWinner: '1',
          gameCode: 'A100',
          tournamentId: '359',
        })
      );
    });

    expect(mockPush).toHaveBeenCalledWith('/');
  });

  it('validates Wargames can only end on turns 8, 9, or 10', async () => {
    const mutateAsync = vi.fn().mockResolvedValue({});
    useSubmitGameMock.mockReturnValue({ mutateAsync, isPending: false });

    render(<SubmitGamePage />);

    await capturedProps.onSubmit({
      gameWinner: '1',
      gameCode: 'A100',
      tournamentId: '359',
      tournamentName: 'ITSL',
      opponentWas: '2781',
      playedAs: '1',
      endTurn: '5',
      endMode: 'Wargames',
      video1: '',
    });

    expect(mutateAsync).not.toHaveBeenCalled();
  });

  it('validates Cuban Missile Crisis cannot end on turns 1, 2, or 3', async () => {
    const mutateAsync = vi.fn().mockResolvedValue({});
    useSubmitGameMock.mockReturnValue({ mutateAsync, isPending: false });

    render(<SubmitGamePage />);

    await capturedProps.onSubmit({
      gameWinner: '1',
      gameCode: 'A100',
      tournamentId: '359',
      tournamentName: 'ITSL',
      opponentWas: '2781',
      playedAs: '1',
      endTurn: '2',
      endMode: 'Cuban Missile Crisis',
      video1: '',
    });

    expect(mutateAsync).not.toHaveBeenCalled();
  });
});
