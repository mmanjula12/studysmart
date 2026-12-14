/** Box breathing: in 4, hold 4, out 4, hold 4. Worked out from elapsed time. */

export const BREATH_PHASES = ['Breathe in', 'Hold', 'Breathe out', 'Hold'] as const;
export const BREATH_PHASE_SEC = 4;
const CYCLE_SEC = BREATH_PHASE_SEC * BREATH_PHASES.length;

/** Round a length up to whole breaths, so it never stops halfway through one. */
export function wholeCycles(seconds: number): number {
  return Math.max(1, Math.ceil(seconds / CYCLE_SEC)) * CYCLE_SEC;
}

export type BreathState =
  | { done: true }
  | { done: false; phase: number; label: string; count: number; expanded: boolean };

export function breathState(elapsedMs: number, totalSec: number): BreathState {
  const sec = Math.max(0, elapsedMs) / 1000;
  if (sec >= wholeCycles(totalSec)) return { done: true };
  const phase = Math.floor(sec / BREATH_PHASE_SEC) % BREATH_PHASES.length;
  return {
    done: false,
    phase,
    label: BREATH_PHASES[phase],
    /** 4, 3, 2, 1 within each phase */
    count: BREATH_PHASE_SEC - Math.floor(sec % BREATH_PHASE_SEC),
    /** The circle is big while breathing in and holding after. */
    expanded: phase === 0 || phase === 1,
  };
}
