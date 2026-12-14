import type { AppData, Baseline, Task } from '../state/types';
import { weekdayIndex } from './dates';

/** A day is "heavy" above 3.5 hours or above 5 items. */
export const OVERLOAD_MINUTES = 210;
export const OVERLOAD_ITEMS = 5;

export interface DayLoad {
  date: string;
  weekday: number;
  baseline: Baseline[];
  tasks: Task[];
  /** Baseline minutes plus minutes of tasks not yet done. */
  minutes: number;
  /** Every baseline activity and every task, done or not. */
  items: number;
  overloaded: boolean;
}

export function dayLoad(date: string, data: Pick<AppData, 'baseline' | 'tasks'>): DayLoad {
  const weekday = weekdayIndex(date);
  const baseline = data.baseline.filter((b) => b.weekdays.includes(weekday));
  const tasks = data.tasks.filter((t) => t.date === date);
  const minutes =
    baseline.reduce((sum, b) => sum + b.minutes, 0) +
    tasks.filter((t) => !t.done).reduce((sum, t) => sum + t.minutes, 0);
  const items = baseline.length + tasks.length;
  return {
    date,
    weekday,
    baseline,
    tasks,
    minutes,
    items,
    overloaded: minutes > OVERLOAD_MINUTES || items > OVERLOAD_ITEMS,
  };
}
