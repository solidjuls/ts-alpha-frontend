import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from 'test-utils';
import CsvUpload from '../CsvUpload';

const mockParse = vi.fn();
vi.mock('papaparse', () => ({
  default: { parse: (...args: any[]) => mockParse(...args) },
}));

vi.mock('hooks/useSchedule', () => ({
  useUploadCsvSchedule: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
}));

const mockFile = new File([''], 'schedule.csv', { type: 'text/csv' });

const validHeaders = ['due_date', 'game_code', 'usa_player_id', 'ussr_player_id', 'random'];

function selectFileWithParse(fields: string[], data: Record<string, any>[]) {
  mockParse.mockImplementationOnce((file: any, options: any) => {
    options.complete({ data, meta: { fields } });
  });

  const input = document.querySelector('input[type="file"]') as HTMLInputElement;
  fireEvent.change(input, { target: { files: [mockFile] } });
}

describe('CsvUpload', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the upload section', () => {
    render(<CsvUpload tournamentId="123" />);
    expect(screen.getByRole('heading', { name: 'Upload CSV Schedule' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /upload csv/i })).toBeDisabled();
  });

  it('shows missing required headers error', () => {
    render(<CsvUpload tournamentId="123" />);
    selectFileWithParse(['due_date', 'game_code'], []);

    expect(screen.getByText(/Missing required column\(s\): usa_player_id, ussr_player_id/)).toBeInTheDocument();
    expect(screen.getByText(/Expected headers: due_date, game_code, usa_player_id, ussr_player_id, random, best_of/)).toBeInTheDocument();
  });

  it('shows unexpected headers error', () => {
    render(<CsvUpload tournamentId="123" />);
    selectFileWithParse([...validHeaders, 'foo'], []);

    expect(screen.getByText(/Unexpected column\(s\): foo/)).toBeInTheDocument();
    expect(screen.getByText(/Expected headers:/)).toBeInTheDocument();
  });

  it('shows invalid due_date with format hint', () => {
    render(<CsvUpload tournamentId="123" />);
    selectFileWithParse(validHeaders, [{ due_date: '05/27/2026', game_code: 'F117', usa_player_id: '3051', ussr_player_id: '2535', random: '0' }]);

    expect(screen.getByText(/Row 2:.*Invalid due_date "05\/27\/2026"/)).toBeInTheDocument();
    expect(screen.getByText(/expected format: YYYY-MM-DD \(e\.g\. 2026-05-18\)/)).toBeInTheDocument();
  });

  it('shows invalid game_code error', () => {
    render(<CsvUpload tournamentId="123" />);
    selectFileWithParse(validHeaders, [{ due_date: '2026-05-27', game_code: 'AB', usa_player_id: '3051', ussr_player_id: '2535', random: '0' }]);

    expect(screen.getByText(/Row 2:.*Invalid game_code "AB"/)).toBeInTheDocument();
    expect(screen.getByText(/expected exactly 4 alphanumeric characters \(e\.g\. F117\)/)).toBeInTheDocument();
  });

  it('shows invalid usa_player_id error', () => {
    render(<CsvUpload tournamentId="123" />);
    selectFileWithParse(validHeaders, [{ due_date: '2026-05-27', game_code: 'F117', usa_player_id: 'abc', ussr_player_id: '2535', random: '0' }]);

    expect(screen.getByText(/Row 2:.*Invalid usa_player_id "abc"/)).toBeInTheDocument();
    expect(screen.getByText(/expected a numeric value \(e\.g\. 3051\)/)).toBeInTheDocument();
  });

  it('shows invalid ussr_player_id error', () => {
    render(<CsvUpload tournamentId="123" />);
    selectFileWithParse(validHeaders, [{ due_date: '2026-05-27', game_code: 'F117', usa_player_id: '3051', ussr_player_id: 'xyz', random: '0' }]);

    expect(screen.getByText(/Row 2:.*Invalid ussr_player_id "xyz"/)).toBeInTheDocument();
    expect(screen.getByText(/expected a numeric value \(e\.g\. 2535\)/)).toBeInTheDocument();
  });

  it('shows invalid random with allowed values', () => {
    render(<CsvUpload tournamentId="123" />);
    selectFileWithParse(validHeaders, [{ due_date: '2026-05-27', game_code: 'F117', usa_player_id: '3051', ussr_player_id: '2535', random: '2' }]);

    expect(screen.getByText(/Row 2:.*Invalid random "2"/)).toBeInTheDocument();
    expect(screen.getByText(/allowed values: 0 or 1/)).toBeInTheDocument();
  });

  it('shows invalid best_of with allowed values', () => {
    render(<CsvUpload tournamentId="123" />);
    const headers = [...validHeaders, 'best_of'];
    selectFileWithParse(headers, [{ due_date: '2026-05-27', game_code: 'F117', usa_player_id: '3051', ussr_player_id: '2535', random: '0', best_of: '2' }]);

    expect(screen.getByText(/Row 2:.*Invalid best_of "2"/)).toBeInTheDocument();
    expect(screen.getByText(/allowed values: 1, 3, 5, or 7/)).toBeInTheDocument();
  });

  it('shows success message for valid CSV', () => {
    render(<CsvUpload tournamentId="123" />);
    selectFileWithParse(validHeaders, [{ due_date: '2026-05-27', game_code: 'F117', usa_player_id: '3051', ussr_player_id: '2535', random: '0' }]);

    expect(screen.getByText(/CSV is valid/)).toBeInTheDocument();
  });

  it('reports the correct row number for errors in later rows', () => {
    render(<CsvUpload tournamentId="123" />);
    selectFileWithParse(validHeaders, [
      { due_date: '2026-05-27', game_code: 'F117', usa_player_id: '3051', ussr_player_id: '2535', random: '0' },
      { due_date: '2026-05-27', game_code: 'F118', usa_player_id: '2535', ussr_player_id: '3051', random: '1' },
      { due_date: 'bad-date', game_code: 'F119', usa_player_id: '3051', ussr_player_id: '2535', random: '0' },
    ]);

    expect(screen.getByText(/Row 4:/)).toBeInTheDocument();
  });

  it('enables upload button after valid CSV', () => {
    render(<CsvUpload tournamentId="123" />);
    const button = screen.getByRole('button', { name: /upload csv/i });
    expect(button).toBeDisabled();

    selectFileWithParse(validHeaders, [{ due_date: '2026-05-27', game_code: 'F117', usa_player_id: '3051', ussr_player_id: '2535', random: '0' }]);

    expect(button).toBeEnabled();
  });
});
