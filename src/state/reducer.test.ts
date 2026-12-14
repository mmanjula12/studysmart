import { describe, expect, it } from 'vitest';
import { reducer } from './reducer';
import { createSampleData } from './sampleData';
import { emptyData } from './storage';

const add = (d = emptyData()) =>
  reducer(d, { type: 'addTask', task: { subject: 'Math', text: '  Worksheet 5.2  ', minutes: 30, date: '2026-12-14' } });

describe('reducer', () => {
  it('adds a trimmed task and ignores empty ones', () => {
    const d = add();
    expect(d.tasks).toHaveLength(1);
    expect(d.tasks[0]).toMatchObject({ text: 'Worksheet 5.2', done: false, focusedSec: 0, logged: false });
    expect(reducer(d, { type: 'addTask', task: { subject: 'Math', text: '   ', minutes: 5, date: '2026-12-14' } })).toBe(d);
  });

  it('completing a task logs its focus time to history once', () => {
    let d = add();
    const id = d.tasks[0].id;
    d = reducer(d, { type: 'addFocusTime', id, seconds: 1800 });
    d = reducer(d, { type: 'setDone', id, done: true });
    expect(d.history).toEqual([{ subject: 'Math', text: 'Worksheet 5.2', minutes: 30 }]);
    d = reducer(d, { type: 'setDone', id, done: false });
    d = reducer(d, { type: 'setDone', id, done: true });
    expect(d.history).toHaveLength(1);
  });

  it('deletes tasks and baseline items', () => {
    let d = add();
    d = reducer(d, { type: 'addBaseline', item: { text: 'Piano', minutes: 30, weekdays: [4, 0, 0] } });
    expect(d.baseline[0].weekdays).toEqual([0, 4]);
    d = reducer(d, { type: 'deleteTask', id: d.tasks[0].id });
    d = reducer(d, { type: 'deleteBaseline', id: d.baseline[0].id });
    expect(d.tasks).toEqual([]);
    expect(d.baseline).toEqual([]);
  });

  it('undo puts a deleted task back in the same place', () => {
    let d = add(add(add()));
    const [, middle] = d.tasks;
    const after = reducer(d, { type: 'deleteTask', id: middle.id });
    d = reducer(after, { type: 'restoreTask', task: middle, index: 1 });
    expect(d.tasks[1]).toEqual(middle);
    expect(reducer(d, { type: 'restoreTask', task: middle, index: 0 })).toBe(d); // no duplicates
  });

  it('moves a task to another day', () => {
    let d = add();
    d = reducer(d, { type: 'moveTask', id: d.tasks[0].id, date: '2026-12-16' });
    expect(d.tasks[0].date).toBe('2026-12-16');
  });

  it('clearAll removes everything, including example data', () => {
    expect(reducer(createSampleData('2026-12-14'), { type: 'clearAll' })).toEqual(emptyData());
  });
});

describe('sample data', () => {
  it('is marked as an example and keeps tasks inside the current week', () => {
    for (const today of ['2026-12-14', '2026-12-18', '2026-12-20']) {
      const d = createSampleData(today);
      expect(d.isSample).toBe(true);
      expect(d.history.every((h) => h.sample)).toBe(true);
      expect(d.tasks.filter((t) => t.date === today)).toHaveLength(3);
      for (const t of d.tasks) expect(t.date >= '2026-12-14' && t.date <= '2026-12-20').toBe(true);
    }
  });
});
