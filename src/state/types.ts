export const SUBJECTS = ['Math', 'Science', 'English', 'History', 'Spanish', 'Other'] as const;
export type Subject = (typeof SUBJECTS)[number];

/** A homework task on a specific day. */
export interface Task {
  id: string;
  subject: Subject;
  /** What exactly, e.g. "Ch. 4 vocab flashcards". */
  text: string;
  /** The student's time estimate. */
  minutes: number;
  /** Local calendar date, YYYY-MM-DD. */
  date: string;
  done: boolean;
  /** Real focus time recorded by the Focus timer, in seconds. */
  focusedSec: number;
  /** True once this task's focus time has been added to history (so it is never counted twice). */
  logged: boolean;
}

/** Something that repeats every week, like soccer practice. */
export interface Baseline {
  id: string;
  text: string;
  minutes: number;
  /** 0 = Monday … 6 = Sunday. */
  weekdays: number[];
}

/** How long a finished task really took. Used for time suggestions. */
export interface HistoryEntry {
  subject: Subject;
  text: string;
  minutes: number;
  /** Part of the example data, not the student's own. */
  sample?: boolean;
}

export interface AppData {
  version: 1;
  tasks: Task[];
  baseline: Baseline[];
  history: HistoryEntry[];
  /** The date (YYYY-MM-DD) the student last ticked "Checked Canvas today?". */
  canvasCheckedOn: string | null;
  /** True while the example data from first open is still showing. */
  isSample: boolean;
}

export const MAX_HISTORY = 100;
