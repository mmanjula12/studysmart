import type { AppData, Task } from '../state/types';
import { WEEKDAYS_LONG, addDays, parseISODate, weekdayIndex } from './dates';

export interface TodaySummary {
  /** Tasks planned for today, in the order they were added. */
  today: Task[];
  /** Today's tasks not done yet. */
  left: Task[];
  /** Estimated minutes for today's unfinished tasks. */
  minutesLeft: number;
  /** 0–100, share of today's tasks that are done. */
  percentDone: number;
  /** Unfinished tasks from earlier days, oldest first. */
  earlier: Task[];
}

export function summarizeToday(tasks: readonly Task[], today: string): TodaySummary {
  const todays = tasks.filter((t) => t.date === today);
  const left = todays.filter((t) => !t.done);
  return {
    today: todays,
    left,
    minutesLeft: left.reduce((sum, t) => sum + t.minutes, 0),
    percentDone: todays.length ? Math.round(((todays.length - left.length) / todays.length) * 100) : 0,
    earlier: tasks.filter((t) => t.date < today && !t.done).sort((a, b) => a.date.localeCompare(b.date)),
  };
}

export function greeting(hour: number): string {
  return hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
}

/** Choices for "Day" when adding a task: today and the next six days. */
export function dayOptions(today: string): { date: string; label: string }[] {
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(today, i);
    const name = WEEKDAYS_LONG[weekdayIndex(date)];
    return { date, label: i === 0 ? `Today (${name})` : i === 1 ? `Tomorrow (${name})` : name };
  });
}

/** "yesterday", "Thursday" (within the last week) or "Dec 3". */
export function pastDayLabel(date: string, today: string): string {
  if (date === addDays(today, -1)) return 'yesterday';
  if (date >= addDays(today, -6)) return WEEKDAYS_LONG[weekdayIndex(date)];
  return parseISODate(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/** Finished tasks older than this are tidied away; they're no longer useful to see. */
export const KEEP_DONE_DAYS = 28;

/** Removes finished tasks more than KEEP_DONE_DAYS old. (Their focus time stays in history.) */
export function pruneOldTasks(data: AppData, today: string): AppData {
  const cutoff = addDays(today, -KEEP_DONE_DAYS);
  const tasks = data.tasks.filter((t) => !(t.done && t.date < cutoff));
  return tasks.length === data.tasks.length ? data : { ...data, tasks };
}
