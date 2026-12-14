import { describe, expect, it } from 'vitest';
import { DEMO_SPEED, pauseSession, resolveDurations, resumeSession, snapshot, startSession } from './timer';

const MIN = 60_000;
const T0 = 1_000_000;

describe('resolveDurations', () => {
  it('uses fixed times for Pomodoro and Sprint', () => {
    expect(resolveDurations('pomodoro', { workMin: 50, breakMin: 10 })).toEqual({ workMin: 25, breakMin: 5 });
    expect(resolveDurations('sprint', { workMin: 50, breakMin: 10 })).toEqual({ workMin: 15, breakMin: 3 });
  });
  it('keeps custom times within limits', () => {
    expect(resolveDurations('custom', { workMin: 45, breakMin: 10 })).toEqual({ workMin: 45, breakMin: 10 });
    expect(resolveDurations('custom', { workMin: 500, breakMin: 99 })).toEqual({ workMin: 90, breakMin: 30 });
    expect(resolveDurations('custom', { workMin: NaN, breakMin: 0 })).toEqual({ workMin: 30, breakMin: 5 });
  });
});

describe('snapshot', () => {
  const s = startSession({ workMin: 25, breakMin: 5 }, T0);

  it('starts at 25:00 in the work phase', () => {
    expect(snapshot(s, T0)).toMatchObject({ phase: 'work', cycle: 0, remainingSec: 1500, fractionLeft: 1, focusSec: 0 });
  });

  it('counts down', () => {
    expect(snapshot(s, T0 + 10 * MIN + 500)).toMatchObject({ phase: 'work', remainingSec: 900 });
  });

  it('switches to a 5-minute break after 25 minutes', () => {
    expect(snapshot(s, T0 + 25 * MIN)).toMatchObject({ phase: 'break', cycle: 0, remainingSec: 300, focusSec: 1500 });
  });

  it('goes back to work after the break', () => {
    expect(snapshot(s, T0 + 30 * MIN)).toMatchObject({ phase: 'work', cycle: 1, remainingSec: 1500, focusSec: 1500 });
  });

  it('stays right after a long time in a background tab (several cycles)', () => {
    // 2 h 10 min = 4 full cycles (120 min) + 10 min into the 5th work phase
    expect(snapshot(s, T0 + 130 * MIN)).toMatchObject({ phase: 'work', cycle: 4, remainingSec: 900, focusSec: 4 * 1500 + 600 });
  });

  it('freezes while paused and continues after resuming', () => {
    let p = pauseSession(s, T0 + 5 * MIN);
    expect(snapshot(p, T0 + 50 * MIN)).toMatchObject({ phase: 'work', remainingSec: 1200, paused: true });
    p = resumeSession(p, T0 + 50 * MIN);
    expect(snapshot(p, T0 + 51 * MIN)).toMatchObject({ phase: 'work', remainingSec: 1140, paused: false, focusSec: 360 });
  });

  it('pausing twice or resuming while running changes nothing', () => {
    const p = pauseSession(s, T0 + MIN);
    expect(pauseSession(p, T0 + 2 * MIN)).toBe(p);
    expect(resumeSession(s, T0 + MIN)).toBe(s);
  });

  it('runs 60× faster at demo speed', () => {
    const d = startSession({ workMin: 25, breakMin: 5, speed: DEMO_SPEED }, T0);
    expect(snapshot(d, T0 + 25_000)).toMatchObject({ phase: 'break', remainingSec: 300 });
  });
});
