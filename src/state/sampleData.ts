import { weekDates, weekdayIndex } from '../logic/dates';
import type { AppData, HistoryEntry } from './types';

/** Example past focus times, so time suggestions have something to learn from in a demo. */
export function sampleHistory(): HistoryEntry[] {
  return [
    { subject: 'Math', text: 'Worksheet 4.3 problems 1–20', minutes: 35, sample: true },
    { subject: 'Math', text: 'Worksheet 4.5 problems 1–24', minutes: 40, sample: true },
    { subject: 'Science', text: 'Ch. 3 vocab flashcards', minutes: 15, sample: true },
    { subject: 'English', text: 'Read pages 20–35', minutes: 30, sample: true },
    { subject: 'History', text: 'Unit 2 study guide review', minutes: 35, sample: true },
  ];
}

/** The example shown on first open, so the app isn't empty in a demo. Clearly marked as an example. */
export function createSampleData(today: string): AppData {
  const week = weekDates(today);
  const day = weekdayIndex(today);
  // Two days from now, if that's still this week; otherwise two days ago, already finished.
  const laterFits = day + 2 <= 6;
  const later = week[laterFits ? day + 2 : day - 2];
  return {
    version: 1,
    tasks: [
      { id: 'sample-1', subject: 'Math', text: 'Worksheet 5.2, problems 1–20', minutes: 30, date: today, done: false, focusedSec: 0, logged: false },
      { id: 'sample-2', subject: 'Science', text: 'Ch. 4 vocab flashcards on Quizlet', minutes: 15, date: today, done: false, focusedSec: 0, logged: false },
      { id: 'sample-3', subject: 'English', text: 'Read pages 40–55 and write 3 notes', minutes: 30, date: today, done: true, focusedSec: 0, logged: false },
      { id: 'sample-4', subject: 'History', text: 'Outline for project poster', minutes: 40, date: later, done: !laterFits, focusedSec: 0, logged: false },
    ],
    baseline: [
      { id: 'sample-b1', text: 'Soccer practice', minutes: 90, weekdays: [1, 3] },
      { id: 'sample-b2', text: 'Piano', minutes: 30, weekdays: [0, 2, 4] },
    ],
    history: sampleHistory(),
    canvasCheckedOn: null,
    isSample: true,
  };
}
