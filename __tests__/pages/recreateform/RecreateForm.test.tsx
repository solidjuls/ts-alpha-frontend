import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from 'test-utils';
import { mockAxiosInstance, mockApiResponse, resetApiMocks } from 'test/mocks/api';
import RecreateFormPage from 'pages/recreateform';

const mockPush = vi.fn();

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
  useSearchParams: () => null,
}));

vi.mock('components/ProtectedRoute', () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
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

function setupApiResponses({ loading = false, error = false } = {}) {
  if (loading) {
    mockAxiosInstance.get.mockReturnValue(new Promise(() => {}));
    return;
  }
  if (error) {
    mockAxiosInstance.get.mockRejectedValue(new Error('Failed'));
    return;
  }
  mockAxiosInstance.get.mockImplementation((url: string) => {
    if (url.includes('/users')) return Promise.resolve(mockApiResponse(mockUsers));
    if (url.includes('/tournaments')) return Promise.resolve(mockApiResponse([{ id: '359', tournament_name: 'ITSL - Season 16' }]));
    return Promise.resolve(mockApiResponse([]));
  });
  mockAxiosInstance.post.mockImplementation((url: string) => {
    if (url.includes('/games/recreate')) return Promise.resolve(mockApiResponse({ success: true }));
    return Promise.resolve(mockApiResponse({}));
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  resetApiMocks();
  capturedProps = {};
  setupApiResponses();
});

describe('recreate form page', () => {
  it('renders the form with title', async () => {
    render(<RecreateFormPage />);

    expect(await screen.findByTestId('recreate-form')).toBeInTheDocument();
    expect(screen.getByText('Recreate Game')).toBeInTheDocument();
  });

  it('passes users and tournaments to the form', async () => {
    render(<RecreateFormPage />);

    await waitFor(() => {
      expect(screen.getByTestId('recreate-form')).toBeInTheDocument();
    });

    expect(screen.getByTestId('users-count')).toHaveTextContent('2');
    expect(screen.getByTestId('leagues-count')).toHaveTextContent('1');
  });

  it('shows loading state when data is loading', () => {
    setupApiResponses({ loading: true });
    render(<RecreateFormPage />);

    expect(screen.queryByTestId('recreate-form')).not.toBeInTheDocument();
  });

  it('shows error state when data fails to load', async () => {
    setupApiResponses({ error: true });
    render(<RecreateFormPage />);

    await waitFor(() => {
      expect(screen.getByText('Error Loading Form Data')).toBeInTheDocument();
    });

    expect(screen.queryByTestId('recreate-form')).not.toBeInTheDocument();
  });

  it('submits recreate game and redirects on valid submission', async () => {
    render(<RecreateFormPage />);

    await waitFor(() => {
      expect(screen.getByTestId('recreate-form')).toBeInTheDocument();
    });

    const submitButton = screen.getByText('Submit');
    submitButton.click();

    await waitFor(() => {
      expect(mockAxiosInstance.post).toHaveBeenCalledWith(
        expect.stringContaining('/games/recreate'),
        expect.objectContaining({
          data: expect.objectContaining({
            oldId: '50141',
            gameCode: 'C407',
            gameWinner: '1',
            tournamentId: '359',
          }),
        })
      );
    });

    expect(mockPush).toHaveBeenCalledWith('/');
  });

  it('rejects submission with invalid turn/mode combination', async () => {
    render(<RecreateFormPage />);

    await waitFor(() => {
      expect(screen.getByTestId('recreate-form')).toBeInTheDocument();
    });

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

    const recreateCalls = mockAxiosInstance.post.mock.calls.filter((c: any[]) => c[0].includes('/games/recreate'));
    expect(recreateCalls).toHaveLength(0);
  });

  it('includes insert flag and gameDate when insert is enabled', async () => {
    render(<RecreateFormPage />);

    await waitFor(() => {
      expect(screen.getByTestId('recreate-form')).toBeInTheDocument();
    });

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
      expect(mockAxiosInstance.post).toHaveBeenCalledWith(
        expect.stringContaining('/games/recreate'),
        expect.objectContaining({
          data: expect.objectContaining({
            insert: true,
            gameDate: expect.any(String),
          }),
        })
      );
    });
  });
});
