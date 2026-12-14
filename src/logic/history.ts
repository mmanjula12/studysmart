import { MAX_HISTORY, type HistoryEntry, type Task } from '../state/types';

/** Focus time below this is not logged (too little to say anything). */
export const MIN_LOGGED_SEC = 60;

/**
 * When a task is completed, add its real focus time to history so future
 * suggestions learn from it. Only once per task, and only if at least a minute
 * was tracked. Keeps the most recent MAX_HISTORY entries.
 */
export function logCompletedTask(
  history: readonly HistoryEntry[],
  task: Task,
): { history: HistoryEntry[]; task: Task } {
  if (task.logged || task.focusedSec < MIN_LOGGED_SEC) return { history: [...history], task };
  const entry: HistoryEntry = {
    subject: task.subject,
    text: task.text,
    minutes: Math.round(task.focusedSec / 60),
  };
  return {
    history: [...history, entry].slice(-MAX_HISTORY),
    task: { ...task, logged: true },
  };
}
