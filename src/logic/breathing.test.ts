import { describe, expect, it } from 'vitest';
import { breathState, wholeCycles } from './breathing';

describe('box breathing', () => {
  it('rounds up to whole breaths', () => {
    expect(wholeCycles(60)).toBe(64);
    expect(wholeCycles(180)).toBe(192);
  });

  it('goes in → hold → out → hold, 4 seconds each, counting down', () => {
    expect(breathState(0, 60)).toEqual({ done: false, phase: 0, label: 'Breathe in', count: 4, expanded: true });
    expect(breathState(2500, 60)).toMatchObject({ label: 'Breathe in', count: 2 });
    expect(breathState(4000, 60)).toMatchObject({ phase: 1, label: 'Hold', expanded: true });
    expect(breathState(8000, 60)).toMatchObject({ phase: 2, label: 'Breathe out', expanded: false });
    expect(breathState(12000, 60)).toMatchObject({ phase: 3, label: 'Hold', expanded: false });
    expect(breathState(16000, 60)).toMatchObject({ phase: 0, label: 'Breathe in' });
  });

  it('finishes after the last whole breath', () => {
    expect(breathState(63_999, 60).done).toBe(false);
    expect(breathState(64_000, 60)).toEqual({ done: true });
  });
});
