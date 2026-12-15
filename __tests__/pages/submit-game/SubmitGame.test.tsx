import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from 'test-utils';
import { mockAxiosInstance, mockApiResponse, resetApiMocks } from 'test/mocks/api';
import SubmitGamePage from 'pages/submit-game';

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

vi.mock('components/ProtectedRoute', () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('contexts/AuthProviderNew', () => ({
  useAuth: () => ({
    isAuthenticated: true,
    isLoading: false,
    user: { id: currentUserId, name: 'User', email: 'u@test.com', role: 3 },
  }),
}));

let currentUserId = '3157';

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

function setupApiResponses() {
  mockAxiosInstance.get.mockImplementation((url: string) => {
    if (url.includes('/users')) return Promise.resolve(mockApiResponse(mockUsers));
    if (url.includes('/tournaments')) return Promise.resolve(mockApiResponse([{ id: '359', tournament_name: 'ITSL - Season 16' }]));
    return Promise.resolve(mockApiResponse([]));
  });
  mockAxiosInstance.post.mockImplementation((url: string) => {
    if (url.includes('/games/submit')) return Promise.resolve(mockApiResponse({ id: '99999' }));
    return Promise.resolve(mockApiResponse({}));
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  resetApiMocks();
  mockQuery = {};
  capturedProps = {};
  currentUserId = '3157';
  setupApiResponses();
});

describe('submit game page', () => {
  it('renders form in normal mode with no schedule params', async () => {
    render(<SubmitGamePage />);

    await waitFor(() => {
      expect(screen.getByTestId('submit-game-form')).toBeInTheDocument();
    });

    expect(screen.getByTestId('mode-schedule')).toHaveTextContent('false');
    expect(screen.getByTestId('mode-admin')).toHaveTextContent('false');
    expect(screen.getByTestId('random-sides')).toHaveTextContent('false');
  });

  it('detects schedule mode when idUsa and idUssr query params present', async () => {
    mockQuery = { idUsa: '3157', idUssr: '2781', randomSides: '1' };
    render(<SubmitGamePage />);

    await waitFor(() => {
      expect(screen.getByTestId('mode-schedule')).toHaveTextContent('true');
    });

    expect(screen.getByTestId('random-sides')).toHaveTextContent('true');
  });

  it('detects admin mode when user is neither player with randomSides', async () => {
    currentUserId = '2213'; // User 2213 is neither 3157 nor 2781
    mockQuery = { idUsa: '3157', idUssr: '2781', randomSides: '1' };
    render(<SubmitGamePage />);

    await waitFor(() => {
      expect(screen.getByTestId('mode-admin')).toHaveTextContent('true');
    });
  });

  it('does not enter admin mode when user is one of the players', async () => {
    mockQuery = { idUsa: '3157', idUssr: '2781', randomSides: '1' };
    render(<SubmitGamePage />);

    await waitFor(() => {
      expect(screen.getByTestId('mode-admin')).toHaveTextContent('false');
    });
  });

  it('resolves player names in schedule mode', async () => {
    mockQuery = { idUsa: '3157', idUssr: '2781', randomSides: '1' };
    render(<SubmitGamePage />);

    await waitFor(() => {
      expect(screen.getByTestId('usa-player-name')).toHaveTextContent('Yauheni Mashkouski');
    });

    expect(screen.getByTestId('ussr-player-name')).toHaveTextContent('Tomasz Babicz');
  });

  it('validates Final Scoring must be on turn 11', async () => {
    render(<SubmitGamePage />);

    await waitFor(() => {
      expect(screen.getByTestId('submit-game-form')).toBeInTheDocument();
    });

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

    expect(mockAxiosInstance.post).not.toHaveBeenCalledWith(
      expect.stringContaining('/games/submit'),
      expect.anything(),
      expect.anything()
    );
  });

  it('submits game and redirects on valid submission', async () => {
    render(<SubmitGamePage />);

    await waitFor(() => {
      expect(screen.getByTestId('submit-game-form')).toBeInTheDocument();
    });

    const submitButton = screen.getByText('Submit');
    submitButton.click();

    await waitFor(() => {
      expect(mockAxiosInstance.post).toHaveBeenCalledWith(
        expect.stringContaining('/games/submit'),
        expect.objectContaining({
          data: expect.objectContaining({
            gameWinner: '1',
            gameCode: 'A100',
            tournamentId: '359',
          }),
        })
      );
    });

    expect(mockPush).toHaveBeenCalledWith('/');
  });

  it('validates Wargames can only end on turns 8, 9, or 10', async () => {
    render(<SubmitGamePage />);

    await waitFor(() => {
      expect(screen.getByTestId('submit-game-form')).toBeInTheDocument();
    });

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

    const submitCalls = mockAxiosInstance.post.mock.calls.filter((c: any[]) => c[0].includes('/games/submit'));
    expect(submitCalls).toHaveLength(0);
  });

  it('validates Cuban Missile Crisis cannot end on turns 1, 2, or 3', async () => {
    render(<SubmitGamePage />);

    await waitFor(() => {
      expect(screen.getByTestId('submit-game-form')).toBeInTheDocument();
    });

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

    const submitCalls = mockAxiosInstance.post.mock.calls.filter((c: any[]) => c[0].includes('/games/submit'));
    expect(submitCalls).toHaveLength(0);
  });
});
