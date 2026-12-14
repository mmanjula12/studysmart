import { describe, expect, it } from 'vitest';
import type { Baseline, Task } from '../state/types';
import { dayLoad } from './overload';

const MON = '2026-12-14';
const task = (minutes: number, done = false, date = MON): Task => ({
  id: Math.random().toString(), subject: 'Math', text: 'x', minutes, date, done, focusedSec: 0, logged: false,
});
const base = (minutes: number, weekdays: number[]): Baseline => ({ id: Math.random().toString(), text: 'b', minutes, weekdays });

describe('dayLoad', () => {
  it('adds baseline for that weekday and unfinished tasks for that date', () => {
    const load = dayLoad(MON, {
      baseline: [base(30, [0, 2]), base(90, [1])],
      tasks: [task(30), task(20, true), task(60, false, '2026-12-15')],
    });
    expect(load.minutes).toBe(60);
    expect(load.items).toBe(3);
    expect(load.overloaded).toBe(false);
  });

  it('is heavy above 3.5 hours, not at exactly 3.5', () => {
    expect(dayLoad(MON, { baseline: [base(90, [0])], tasks: [task(120)] }).overloaded).toBe(false);
    expect(dayLoad(MON, { baseline: [base(90, [0])], tasks: [task(125)] }).overloaded).toBe(true);
  });

  it('is heavy with more than 5 items, even short ones', () => {
    const five = Array.from({ length: 5 }, () => task(5));
    expect(dayLoad(MON, { baseline: [], tasks: five }).overloaded).toBe(false);
    expect(dayLoad(MON, { baseline: [], tasks: [...five, task(5, true)] }).overloaded).toBe(true);
  });
});
