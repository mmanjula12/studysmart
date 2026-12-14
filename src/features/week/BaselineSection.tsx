import { useState, type FormEvent } from 'react';
import { WEEKDAYS, WEEKDAYS_LONG } from '../../logic/dates';
import { formatMinutes } from '../../logic/format';
import { useStore } from '../../state/store';
import styles from './Week.module.css';

/** Things that happen every week (practice, lessons), and a form to add them. */
export function BaselineSection() {
  const { data, dispatch } = useStore();
  const [text, setText] = useState('');
  const [minutes, setMinutes] = useState('60');
  const [days, setDays] = useState<number[]>([]);
  const [error, setError] = useState('');

  const toggle = (i: number) => {
    setError('');
    setDays((d) => (d.includes(i) ? d.filter((x) => x !== i) : [...d, i]));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    if (!days.length) {
      setError('Pick at least one day.');
      return;
    }
    dispatch({ type: 'addBaseline', item: { text, minutes: Number(minutes) || 30, weekdays: days } });
    setText('');
    setDays([]);
  };

  return (
    <section className={styles.baseline} aria-labelledby="baseline-title">
      <h2 id="baseline-title" className={styles.sectionTitle}>
        Baseline <span className={styles.sectionNote}>(repeats every week)</span>
      </h2>

      <div className="card">
        {data.baseline.length ? (
          <ul className={styles.baseList}>
            {data.baseline.map((b) => (
              <li key={b.id}>
                <span>
                  <b>{b.text}</b>
                  <span className={styles.meta}>
                    {b.weekdays.map((d) => WEEKDAYS[d]).join(', ')} · {formatMinutes(b.minutes)}
                  </span>
                </span>
                <button
                  type="button"
                  className="icon-btn ghost"
                  aria-label={`Remove ${b.text}`}
                  title="Remove"
                  onClick={() => dispatch({ type: 'deleteBaseline', id: b.id })}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.free}>Add things that happen every week, like practice or lessons.</p>
        )}
      </div>

      <form className={`card ${styles.baseForm}`} onSubmit={submit} aria-label="Add a weekly activity">
        <div className="form-row">
          <label className="field wide">
            Activity
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. Soccer practice" maxLength={80} required />
          </label>
          <label className="field narrow">
            Minutes
            <input type="number" inputMode="numeric" min={5} max={300} step={5} value={minutes} onChange={(e) => setMinutes(e.target.value)} required />
          </label>
        </div>
        <fieldset className={styles.daysField}>
          <legend>Days</legend>
          <div className={styles.dayToggles}>
            {WEEKDAYS.map((d, i) => (
              <button
                key={d}
                type="button"
                className={styles.dayToggle}
                aria-pressed={days.includes(i)}
                aria-label={WEEKDAYS_LONG[i]}
                onClick={() => toggle(i)}
              >
                {d}
              </button>
            ))}
          </div>
        </fieldset>
        <p role="alert" className={error ? 'nudge' : styles.noError}>
          {error}
        </p>
        <button className="btn secondary">Add to baseline</button>
      </form>
    </section>
  );
}
