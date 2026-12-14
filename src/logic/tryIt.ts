import type { NewTask } from '../state/reducer';
import type { HistoryEntry } from '../state/types';
import { WEEKDAYS_LONG, addDays, weekdayIndex } from './dates';
import { suggestEstimate } from './estimate';

/**
 * The example for "Try it: plan a real week": a math test in 3 days and a science
 * project due the day after, split into small tasks from today on. Times come from
 * the same suggestion rules students see when they add a task.
 */
export function exampleWeek(today: string, history: readonly HistoryEntry[]) {
  const day = (n: number) => addDays(today, n);
  const plan: [NewTask['subject'], string, number][] = [
    ['Science', 'Project: research and notes', 0],
    ['Math', 'Ch. 6 practice test review', 1],
    ['Math', 'Redo missed practice problems 1–12', 2],
    ['Science', 'Project: build model', 2],
    ['Science', 'Project: write summary', 3],
  ];
  const tasks: NewTask[] = plan.map(([subject, text, n]) => ({
    subject,
    text,
    date: day(n),
    minutes: suggestEstimate(subject, text, history).minutes,
  }));
  return {
    tasks,
    testDay: WEEKDAYS_LONG[weekdayIndex(day(3))],
    projectDay: WEEKDAYS_LONG[weekdayIndex(day(4))],
  };
}
