import { describe, expect, it } from 'vitest';
import type { HistoryEntry, Task } from '../state/types';
import { logCompletedTask } from './history';

const task = (over: Partial<Task> = {}): Task => ({
  id: 't1', subject: 'Math', text: 'Worksheet 5.2', minutes: 30, date: '2026-12-14',
  done: true, focusedSec: 0, logged: false, ...over,
});

describe('logCompletedTask', () => {
  it('logs rounded focus minutes and marks the task as logged', () => {
    const r = logCompletedTask([], task({ focusedSec: 1650 }));
    expect(r.history).toEqual([{ subject: 'Math', text: 'Worksheet 5.2', minutes: 28 }]);
    expect(r.task.logged).toBe(true);
  });

  it('skips tasks with less than a minute of focus', () => {
    const r = logCompletedTask([], task({ focusedSec: 59 }));
    expect(r.history).toEqual([]);
    expect(r.task.logged).toBe(false);
  });

  it('never logs the same task twice', () => {
    const r = logCompletedTask([], task({ focusedSec: 600, logged: true }));
    expect(r.history).toEqual([]);
  });

  it('keeps only the latest 100 entries', () => {
    const full: HistoryEntry[] = Array.from({ length: 100 }, (_, i) => ({ subject: 'Math', text: `old ${i}`, minutes: 10 }));
    const r = logCompletedTask(full, task({ focusedSec: 600 }));
    expect(r.history).toHaveLength(100);
    expect(r.history[0].text).toBe('old 1');
    expect(r.history[99].text).toBe('Worksheet 5.2');
  });
});
