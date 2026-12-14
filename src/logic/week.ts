import type { AppData } from '../state/types';
import { WEEKDAYS_LONG, addDays, parseISODate, weekDates, weekdayIndex } from './dates';
import { dayLoad, type DayLoad } from './overload';

export interface WeekPlan {
  dates: string[];
  days: DayLoad[];
  /** Planned minutes for the whole week (baseline + unfinished tasks). */
  totalMinutes: number;
  /** Heavy days that haven't happened yet (past days don't get a warning). */
  heavyDays: DayLoad[];
}

/** The week `offset` weeks from the one containing `today` (0 = this week). */
export function planWeek(data: Pick<AppData, 'baseline' | 'tasks'>, today: string, offset = 0): WeekPlan {
  const dates = weekDates(addDays(today, offset * 7));
  const days = dates.map((d) => dayLoad(d, data));
  return {
    dates,
    days,
    totalMinutes: days.reduce((sum, d) => sum + d.minutes, 0),
    heavyDays: days.filter((d) => d.overloaded && d.date >= today),
  };
}

const shortDate = (iso: string) => parseISODate(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

export function weekTitle(offset: number, monday: string): string {
  if (offset === 0) return 'This week';
  if (offset === 1) return 'Next week';
  if (offset === -1) return 'Last week';
  return `Week of ${shortDate(monday)}`;
}

/** "Mon, Dec 14" */
export function dayHeading(iso: string): string {
  return `${WEEKDAYS_LONG[weekdayIndex(iso)].slice(0, 3)}, ${shortDate(iso)}`;
}

/** Days a task can be moved to: the shown week's days from today on, except where it already is. */
export function moveTargets(weekDays: string[], today: string, current: string): string[] {
  return weekDays.filter((d) => d >= today && d !== current);
}
