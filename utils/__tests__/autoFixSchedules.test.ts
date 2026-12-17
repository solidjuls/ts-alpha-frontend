import { describe, it, expect, vi } from 'vitest';
import { autoFixSchedules, type AutoFixInput } from '../autoFixSchedules';

vi.stubGlobal('console', { ...console, log: vi.fn() });

function makePlayer(id: string, rating: number) {
  return { userId: id, fullName: `Player ${id}`, rating, tldCode: '.us' };
}

describe('autoFixSchedules', () => {
  it('pairs USA orphan with USSR orphan in phase 0', () => {
    const input: AutoFixInput = {
      players: [makePlayer('p1', 1500), makePlayer('p2', 1500)],
      previousOpponents: {},
      schedulesWithoutPair: [
        {
          scheduleId: 's1',
          gameCode: 'A100',
          dueDate: '2026-12-01',
          existingPlayer: { ...makePlayer('p1', 1500), side: 'usa' },
        },
        {
          scheduleId: 's2',
          gameCode: 'A101',
          dueDate: '2026-12-01',
          existingPlayer: { ...makePlayer('p2', 1500), side: 'ussr' },
        },
      ],
      playersBelowTarget: [
        { ...makePlayer('p1', 1500), currentGames: 0, gamesNeeded: 3 },
        { ...makePlayer('p2', 1500), currentGames: 0, gamesNeeded: 3 },
      ],
      targetGamesPerPlayer: 3,
      tournamentId: 't1',
      tournamentName: 'Test',
    };

    const result = autoFixSchedules(input);

    expect(result.filledOrphans).toHaveLength(1);
    expect(result.filledOrphans[0].scheduleId).toBe('s1');
    expect(result.filledOrphans[0].existingPlayerId).toBe('p1');
    expect(result.filledOrphans[0].opponentPlayerId).toBe('p2');
    expect(result.removedOrphanIds).toContain('s2');
  });

  it('skips previously matched opponents', () => {
    const input: AutoFixInput = {
      players: [makePlayer('p1', 1500), makePlayer('p2', 1500)],
      previousOpponents: { p1: ['p2'] },
      schedulesWithoutPair: [
        {
          scheduleId: 's1',
          gameCode: 'A100',
          dueDate: '2026-12-01',
          existingPlayer: { ...makePlayer('p1', 1500), side: 'usa' },
        },
        {
          scheduleId: 's2',
          gameCode: 'A101',
          dueDate: '2026-12-01',
          existingPlayer: { ...makePlayer('p2', 1500), side: 'ussr' },
        },
      ],
      playersBelowTarget: [
        { ...makePlayer('p1', 1500), currentGames: 0, gamesNeeded: 3 },
        { ...makePlayer('p2', 1500), currentGames: 0, gamesNeeded: 3 },
      ],
      targetGamesPerPlayer: 3,
      tournamentId: 't1',
      tournamentName: 'Test',
    };

    const result = autoFixSchedules(input);

    expect(result.filledOrphans).toHaveLength(0);
    expect(result.removedOrphanIds).toHaveLength(0);
  });

  it('creates new pairings in phase 2 for players below target', () => {
    const input: AutoFixInput = {
      players: [
        makePlayer('p1', 1500),
        makePlayer('p2', 1520),
        makePlayer('p3', 1480),
        makePlayer('p4', 1510),
      ],
      previousOpponents: {},
      schedulesWithoutPair: [],
      playersBelowTarget: [
        { ...makePlayer('p1', 1500), currentGames: 0, gamesNeeded: 1 },
        { ...makePlayer('p2', 1520), currentGames: 0, gamesNeeded: 1 },
        { ...makePlayer('p3', 1480), currentGames: 0, gamesNeeded: 1 },
        { ...makePlayer('p4', 1510), currentGames: 0, gamesNeeded: 1 },
      ],
      targetGamesPerPlayer: 1,
      tournamentId: 't1',
      tournamentName: 'Test',
    };

    const result = autoFixSchedules(input);

    expect(result.newPairings.length).toBeGreaterThan(0);
    expect(result.newPairings.length).toBeLessThanOrEqual(2);
  });

  it('warns when players remain below target', () => {
    const input: AutoFixInput = {
      players: [makePlayer('p1', 1500)],
      previousOpponents: {},
      schedulesWithoutPair: [],
      playersBelowTarget: [
        { ...makePlayer('p1', 1500), currentGames: 0, gamesNeeded: 3 },
      ],
      targetGamesPerPlayer: 3,
      tournamentId: 't1',
      tournamentName: 'Test',
    };

    const result = autoFixSchedules(input);

    expect(result.warnings.length).toBeGreaterThan(0);
    expect(result.warnings[0]).toContain('still below');
  });
});
