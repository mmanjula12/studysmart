import { afterEach, describe, expect, it, vi } from 'vitest';
import { createSampleData } from './sampleData';
import { STORAGE_KEY, emptyData, loadData, parseData, parseStored, saveData } from './storage';

describe('parseData', () => {
  it('round-trips valid data', () => {
    const d = createSampleData('2026-12-14');
    expect(parseStored(JSON.stringify(d))).toEqual(d);
  });

  it('rejects things that are not ours', () => {
    expect(parseData(null)).toBeNull();
    expect(parseData({ version: 2 })).toBeNull();
    expect(parseData('hello')).toBeNull();
    expect(parseStored('{not json')).toBeNull();
  });

  it('drops broken items and repairs bad fields instead of crashing', () => {
    const d = parseData({
      version: 1,
      tasks: [
        { id: 'a', subject: 'Art', text: 'Sketch', minutes: -4, date: '2026-12-14', done: 'yes' },
        { id: 'b', text: 'No date' },
        'junk',
      ],
      baseline: [{ id: 'c', text: 'Soccer', minutes: 90, weekdays: [1, 3, 9, 3] }, { id: 'd', text: 'x', weekdays: [] }],
      history: 'nope',
      canvasCheckedOn: 'today',
    });
    expect(d).toEqual({
      ...emptyData(),
      tasks: [{ id: 'a', subject: 'Other', text: 'Sketch', minutes: 20, date: '2026-12-14', done: false, focusedSec: 0, logged: false }],
      baseline: [{ id: 'c', text: 'Soccer', minutes: 90, weekdays: [1, 3] }],
    });
  });
});

describe('saving', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('saves to and loads from localStorage', () => {
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    });
    expect(loadData()).toBeNull();
    const d = createSampleData('2026-12-14');
    expect(saveData(d)).toBe(true);
    expect(store.has(STORAGE_KEY)).toBe(true);
    expect(loadData()).toEqual(d);
  });

  it('reports failure when the browser blocks storage', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => { throw new Error('blocked'); },
      setItem: () => { throw new Error('blocked'); },
    });
    expect(loadData()).toBeNull();
    expect(saveData(emptyData())).toBe(false);
  });
});
