import { describe, expect, it } from 'vitest';
import { exampleWeek } from './tryIt';

describe('exampleWeek', () => {
  it('spreads small tasks from today up to the day before the test', () => {
    const w = exampleWeek('2026-12-13', []); // Sunday
    expect(w.testDay).toBe('Wednesday');
    expect(w.projectDay).toBe('Thursday');
    expect(w.tasks.map((t) => t.date)).toEqual(['2026-12-13', '2026-12-14', '2026-12-15', '2026-12-15', '2026-12-16']);
  });

  it('uses the normal time suggestions', () => {
    const w = exampleWeek('2026-12-13', []);
    expect(w.tasks.find((t) => t.text.includes('test review'))!.minutes).toBe(40); // test prep
    expect(w.tasks.find((t) => t.text.includes('1–12'))!.minutes).toBe(20); // 12 problems × 1.5
  });
});
