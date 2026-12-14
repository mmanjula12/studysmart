import { useState } from 'react';
import { useNow } from '../../components/useNow';
import { breathState } from '../../logic/breathing';
import styles from './Calm.module.css';

/** Box breathing with a circle that grows as you breathe in and shrinks as you breathe out. */
export function Breathing() {
  const [run, setRun] = useState<{ startedAt: number; seconds: number } | null>(null);
  const [finished, setFinished] = useState(false);
  const now = useNow(run !== null, 200);
  const state = run ? breathState(now - run.startedAt, run.seconds) : null;

  if (run && state?.done) {
    setRun(null);
    setFinished(true);
  }

  const start = (seconds: number) => {
    setFinished(false);
    setRun({ startedAt: Date.now(), seconds });
  };
  const stop = () => {
    setRun(null);
    setFinished(false);
  };

  const active = state && !state.done ? state : null;
  const label = active ? active.label : finished ? 'Well done' : 'Ready';

  return (
    <div className={`card ${styles.panel}`}>
      <h2 className={styles.panelTitle}>Box breathing</h2>
      <div className={styles.breath}>
        <div className={styles.orb} data-big={active?.expanded || undefined} aria-hidden="true">
          {active && <span className={styles.orbCount}>{active.count}</span>}
        </div>
      </div>
      <p className={styles.breathLabel} aria-live="polite">
        {label}
      </p>
      <p className={styles.note}>In for 4, hold for 4, out for 4, hold for 4.</p>
      <div className={styles.buttons}>
        <button type="button" className="btn" onClick={() => start(60)}>
          1 minute
        </button>
        <button type="button" className="btn secondary" onClick={() => start(180)}>
          3 minutes
        </button>
        {run && (
          <button type="button" className="btn secondary" onClick={stop}>
            Stop
          </button>
        )}
      </div>
    </div>
  );
}
