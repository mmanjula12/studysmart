/**
 * Focus timer, worked out from timestamps rather than by counting ticks, so it
 * stays right when the browser slows or pauses timers in a background tab.
 * Everything here is pure: pass in `now` (milliseconds) and get the state back.
 */

export type ModeId = 'pomodoro' | 'sprint' | 'custom';

export interface FocusMode {
  id: ModeId;
  label: string;
  /** Short line under the label, e.g. "25 + 5". */
  short: string;
  workMin: number;
  breakMin: number;
  tip: string;
}

export const MODES: readonly FocusMode[] = [
  { id: 'pomodoro', label: 'Pomodoro', short: '25 + 5', workMin: 25, breakMin: 5, tip: 'Classic: 25 minutes of focus, then a 5-minute break.' },
  { id: 'sprint', label: 'Sprint', short: '15 + 3', workMin: 15, breakMin: 3, tip: 'Short bursts for when it’s hard to get started.' },
  { id: 'custom', label: 'Custom', short: 'you choose', workMin: 30, breakMin: 5, tip: 'Set your own focus and break times.' },
];

export const CUSTOM_LIMITS = { work: { min: 1, max: 90 }, break: { min: 1, max: 30 } } as const;

/** Demo speed for presentations: 1 minute passes in 1 second. */
export const DEMO_SPEED = 60;

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** Work and break minutes for a mode; custom values are kept within limits. */
export function resolveDurations(
  mode: ModeId,
  custom: { workMin: number; breakMin: number },
): { workMin: number; breakMin: number } {
  if (mode !== 'custom') {
    const m = MODES.find((x) => x.id === mode)!;
    return { workMin: m.workMin, breakMin: m.breakMin };
  }
  const w = Number.isFinite(custom.workMin) && custom.workMin > 0 ? Math.round(custom.workMin) : 30;
  const b = Number.isFinite(custom.breakMin) && custom.breakMin > 0 ? Math.round(custom.breakMin) : 5;
  return {
    workMin: clamp(w, CUSTOM_LIMITS.work.min, CUSTOM_LIMITS.work.max),
    breakMin: clamp(b, CUSTOM_LIMITS.break.min, CUSTOM_LIMITS.break.max),
  };
}

export interface TimerSession {
  workSec: number;
  breakSec: number;
  /** 1 normally, DEMO_SPEED for presentations. */
  speed: number;
  startedAt: number;
  /** When the current pause began, or null while running. */
  pausedAt: number | null;
  /** Total real milliseconds spent paused before the current pause. */
  pausedMs: number;
}

export type Phase = 'work' | 'break';

export interface TimerSnapshot {
  phase: Phase;
  /** 0 for the first work+break cycle, 1 for the second, … */
  cycle: number;
  /** Whole seconds left in this phase, rounded up (shows 25:00 at the start). */
  remainingSec: number;
  phaseSec: number;
  /** 1 at the start of a phase, 0 at its end. For the progress ring. */
  fractionLeft: number;
  /** Total focus (work-phase) seconds so far in this session, in timer time. */
  focusSec: number;
  paused: boolean;
}

export function startSession(
  opts: { workMin: number; breakMin: number; speed?: number },
  now: number,
): TimerSession {
  return {
    workSec: opts.workMin * 60,
    breakSec: opts.breakMin * 60,
    speed: opts.speed ?? 1,
    startedAt: now,
    pausedAt: null,
    pausedMs: 0,
  };
}

export function pauseSession(s: TimerSession, now: number): TimerSession {
  return s.pausedAt === null ? { ...s, pausedAt: now } : s;
}

export function resumeSession(s: TimerSession, now: number): TimerSession {
  if (s.pausedAt === null) return s;
  return { ...s, pausedAt: null, pausedMs: s.pausedMs + Math.max(0, now - s.pausedAt) };
}

/** Seconds of timer time that have run (not counting pauses), sped up in demo mode. */
export function elapsedSec(s: TimerSession, now: number): number {
  const end = s.pausedAt ?? now;
  return Math.max(0, ((end - s.startedAt - s.pausedMs) * s.speed) / 1000);
}

export function snapshot(s: TimerSession, now: number): TimerSnapshot {
  const elapsed = elapsedSec(s, now);
  const cycleSec = s.workSec + s.breakSec;
  const cycle = Math.floor(elapsed / cycleSec);
  const pos = elapsed - cycle * cycleSec;
  const inWork = pos < s.workSec;
  const phaseSec = inWork ? s.workSec : s.breakSec;
  const left = inWork ? s.workSec - pos : cycleSec - pos;
  return {
    phase: inWork ? 'work' : 'break',
    cycle,
    remainingSec: Math.ceil(left - 1e-9),
    phaseSec,
    fractionLeft: left / phaseSec,
    focusSec: cycle * s.workSec + Math.min(pos, s.workSec),
    paused: s.pausedAt !== null,
  };
}
