import { describe, expect, it } from 'vitest';
import { emptyData } from '../state/storage';
import type { Task } from '../state/types';
import { dayOptions, greeting, pastDayLabel, pruneOldTasks, summarizeToday } from './today';

const SUN = '2026-12-13';
let n = 0;
const task = (date: string, minutes: number, done = false): Task => ({
  id: String(++n), subject: 'Math', text: `task ${n}`, minutes, date, done, focusedSec: 0, logged: false,
});

describe('summarizeToday', () => {
  it('totals what is left today and the percent done', () => {
    const s = summarizeToday([task(SUN, 30), task(SUN, 15), task(SUN, 30, true), task('2026-12-14', 40)], SUN);
    expect(s.today).toHaveLength(3);
    expect(s.left).toHaveLength(2);
    expect(s.minutesLeft).toBe(45);
    expect(s.percentDone).toBe(33);
  });

  it('is 0% with nothing planned', () => {
    expect(summarizeToday([], SUN)).toMatchObject({ percentDone: 0, minutesLeft: 0, today: [] });
  });

  it('lists unfinished tasks from earlier days, oldest first', () => {
    const a = task('2026-12-11', 20);
    const b = task('2026-12-09', 20);
    const s = summarizeToday([a, task('2026-12-10', 20, true), b, task(SUN, 10)], SUN);
    expect(s.earlier).toEqual([b, a]);
  });
});

describe('greeting', () => {
  it('matches the time of day', () => {
    expect(greeting(8)).toBe('Good morning');
    expect(greeting(12)).toBe('Good afternoon');
    expect(greeting(17)).toBe('Good evening');
  });
});

describe('dayOptions', () => {
  it('offers today plus the next six days', () => {
    const opts = dayOptions(SUN);
    expect(opts).toHaveLength(7);
    expect(opts[0]).toEqual({ date: SUN, label: 'Today (Sunday)' });
    expect(opts[1]).toEqual({ date: '2026-12-14', label: 'Tomorrow (Monday)' });
    expect(opts[6]).toEqual({ date: '2026-12-19', label: 'Saturday' });
  });
});

describe('pastDayLabel', () => {
  it('reads naturally', () => {
    expect(pastDayLabel('2026-12-12', SUN)).toBe('yesterday');
    expect(pastDayLabel('2026-12-08', SUN)).toBe('Tuesday');
    expect(pastDayLabel('2026-12-03', SUN)).toBe('Dec 3');
  });
});

describe('pruneOldTasks', () => {
  it('removes finished tasks older than 4 weeks, keeps unfinished ones', () => {
    const oldDone = task('2026-11-01', 20, true);
    const oldOpen = task('2026-11-01', 20);
    const recentDone = task('2026-11-20', 20, true);
    const d = pruneOldTasks({ ...emptyData(), tasks: [oldDone, oldOpen, recentDone] }, SUN);
    expect(d.tasks).toEqual([oldOpen, recentDone]);
  });

  it('returns the same object when nothing changes', () => {
    const d = { ...emptyData(), tasks: [task(SUN, 10, true)] };
    expect(pruneOldTasks(d, SUN)).toBe(d);
  });
});
