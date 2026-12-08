import { describe, it, expect } from 'vitest';
import { dateAddDay, dateFormat, dateIntlFormatter } from '../dates';

describe('dateAddDay', () => {
  it('adds positive days', () => {
    const date = new Date('2026-01-01');
    const result = dateAddDay(date, 5);
    expect(result.getDate()).toBe(6);
  });

  it('subtracts days with negative value', () => {
    const date = new Date('2026-01-10');
    const result = dateAddDay(date, -3);
    expect(result.getDate()).toBe(7);
  });

  it('does not mutate the original date', () => {
    const date = new Date('2026-06-15');
    const original = date.getTime();
    dateAddDay(date, 10);
    expect(date.getTime()).toBe(original);
  });
});

describe('dateFormat', () => {
  it('formats a date as YYYY/MM/DD', () => {
    const result = dateFormat(new Date('2026-03-09'));
    expect(result).toBe('2026/03/09');
  });

  it('pads single-digit month and day', () => {
    const result = dateFormat(new Date('2026-01-05'));
    expect(result).toBe('2026/01/05');
  });

  it('returns empty string for non-Date input', () => {
    expect(dateFormat('not a date' as unknown as Date)).toBe('');
  });
});

describe('dateIntlFormatter', () => {
  it('formats date as short month day year', () => {
    const result = dateIntlFormatter(new Date('2026-12-08'));
    expect(result).toBe('Dec 08, 2026');
  });
});
