import { describe, expect, it } from 'vitest';
import { addDays, isISODate, toISODate, weekDates, weekdayIndex } from './dates';

describe('dates', () => {
  it('formats local dates', () => {
    expect(toISODate(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
  it('treats Monday as the first day of the week', () => {
    expect(weekdayIndex('2026-12-14')).toBe(0); // Monday
    expect(weekdayIndex('2026-12-13')).toBe(6); // Sunday
  });
  it('gives Monday–Sunday for any day, including Sunday', () => {
    expect(weekDates('2026-12-13')).toEqual([
      '2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13',
    ]);
    expect(weekDates('2026-12-31')[0]).toBe('2026-12-28');
  });
  it('adds days across months and years', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });
  it('validates dates', () => {
    expect(isISODate('2026-02-28')).toBe(true);
    expect(isISODate('2026-02-30')).toBe(false);
    expect(isISODate('Tue')).toBe(false);
    expect(isISODate(3)).toBe(false);
  });
});
