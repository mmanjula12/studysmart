import { logCompletedTask } from '../logic/history';
import { makeId } from './ids';
import { createSampleData } from './sampleData';
import { emptyData } from './storage';
import type { AppData, Baseline, Task } from './types';

export type NewTask = Pick<Task, 'subject' | 'text' | 'minutes' | 'date'>;

export type Action =
  | { type: 'addTask'; task: NewTask }
  | { type: 'setDone'; id: string; done: boolean }
  | { type: 'deleteTask'; id: string }
  | { type: 'addFocusTime'; id: string; seconds: number }
  | { type: 'setCanvasChecked'; date: string | null }
  | { type: 'addBaseline'; item: Omit<Baseline, 'id'> }
  | { type: 'deleteBaseline'; id: string }
  /** Wipe everything: no tasks, no history, no example data. */
  | { type: 'clearAll' }
  | { type: 'loadSample'; today: string }
  /** Another tab changed the saved data. */
  | { type: 'replace'; data: AppData };

const mapTask = (data: AppData, id: string, fn: (t: Task) => Task): AppData => ({
  ...data,
  tasks: data.tasks.map((t) => (t.id === id ? fn(t) : t)),
});

export function reducer(data: AppData, action: Action): AppData {
  switch (action.type) {
    case 'addTask': {
      const text = action.task.text.trim();
      if (!text) return data;
      const task: Task = {
        ...action.task,
        text,
        minutes: Math.max(5, Math.round(action.task.minutes) || 20),
        id: makeId(),
        done: false,
        focusedSec: 0,
        logged: false,
      };
      return { ...data, tasks: [...data.tasks, task] };
    }
    case 'setDone': {
      const task = data.tasks.find((t) => t.id === action.id);
      if (!task) return data;
      if (!action.done) return mapTask(data, action.id, (t) => ({ ...t, done: false }));
      const logged = logCompletedTask(data.history, { ...task, done: true });
      return { ...mapTask(data, action.id, () => logged.task), history: logged.history };
    }
    case 'deleteTask':
      return { ...data, tasks: data.tasks.filter((t) => t.id !== action.id) };
    case 'addFocusTime':
      if (!(action.seconds > 0)) return data;
      return mapTask(data, action.id, (t) => ({ ...t, focusedSec: t.focusedSec + action.seconds }));
    case 'setCanvasChecked':
      return { ...data, canvasCheckedOn: action.date };
    case 'addBaseline': {
      const text = action.item.text.trim();
      if (!text || !action.item.weekdays.length) return data;
      const item: Baseline = {
        id: makeId(),
        text,
        minutes: Math.max(5, Math.round(action.item.minutes) || 30),
        weekdays: [...new Set(action.item.weekdays)].sort(),
      };
      return { ...data, baseline: [...data.baseline, item] };
    }
    case 'deleteBaseline':
      return { ...data, baseline: data.baseline.filter((b) => b.id !== action.id) };
    case 'clearAll':
      return emptyData();
    case 'loadSample':
      return createSampleData(action.today);
    case 'replace':
      return action.data;
  }
}
