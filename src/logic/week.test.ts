import { describe, expect, it } from 'vitest';
import type { Baseline, Task } from '../state/types';
import { dayHeading, moveTargets, planWeek, weekTitle } from './week';

const WED = '2026-12-16';
const task = (date: string, minutes: number, done = false): Task => ({
  id: date + minutes, subject: 'Math', text: 't', minutes, date, done, focusedSec: 0, logged: false,
});
const soccer: Baseline = { id: 'b', text: 'Soccer', minutes: 90, weekdays: [0, 1] };

describe('planWeek', () => {
  it('lays out Monday to Sunday with baseline and tasks', () => {
    const plan = planWeek({ baseline: [soccer], tasks: [task('2026-12-15', 30), task('2026-12-21', 60)] }, WED);
    expect(plan.dates[0]).toBe('2026-12-14');
    expect(plan.dates[6]).toBe('2026-12-20');
    expect(plan.days.map((d) => d.minutes)).toEqual([90, 120, 0, 0, 0, 0, 0]);
    expect(plan.totalMinutes).toBe(210);
  });

  it('shows next week with an offset', () => {
    const plan = planWeek({ baseline: [], tasks: [task('2026-12-21', 60)] }, WED, 1);
    expect(plan.dates[0]).toBe('2026-12-21');
    expect(plan.days[0].tasks).toHaveLength(1);
  });

  it('only warns about heavy days from today on', () => {
    const tasks = [task('2026-12-14', 240), task(WED, 240), task('2026-12-18', 100)];
    const plan = planWeek({ baseline: [], tasks }, WED);
    expect(plan.heavyDays.map((d) => d.date)).toEqual([WED]);
  });
});

describe('labels', () => {
  it('names weeks', () => {
    expect(weekTitle(0, '2026-12-14')).toBe('This week');
    expect(weekTitle(1, '2026-12-21')).toBe('Next week');
    expect(weekTitle(-1, '2026-12-07')).toBe('Last week');
    expect(weekTitle(2, '2026-12-28')).toBe('Week of Dec 28');
  });
  it('formats a day heading', () => {
    expect(dayHeading('2026-12-14')).toBe('Mon, Dec 14');
  });
});

describe('moveTargets', () => {
  it('offers today and later days in the shown week, except the current one', () => {
    const week = ['2026-12-14', '2026-12-15', WED, '2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20'];
    expect(moveTargets(week, WED, '2026-12-17')).toEqual([WED, '2026-12-18', '2026-12-19', '2026-12-20']);
  });
});
