import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react';
import { suggestEstimate } from '../../logic/estimate';
import { formatMinutes } from '../../logic/format';
import { dayOptions } from '../../logic/today';
import { isVague } from '../../logic/vague';
import { useStore } from '../../state/store';
import { SUBJECTS, type Subject } from '../../state/types';
import styles from './Today.module.css';

export function AddTaskForm({ today }: { today: string }) {
  const { data, dispatch } = useStore();
  const id = useId();
  const days = useMemo(() => dayOptions(today), [today]);

  const [subject, setSubject] = useState<Subject>('Math');
  const [date, setDate] = useState(today);
  const [text, setText] = useState('');
  const [minutes, setMinutes] = useState('20');
  /** True once the student types their own minutes; then we stop overwriting it. */
  const [manual, setManual] = useState(false);
  const [status, setStatus] = useState('');
  const textRef = useRef<HTMLInputElement>(null);

  // If the day rolls over while the page is open, keep the chosen day valid.
  useEffect(() => {
    if (!days.some((d) => d.date === date)) setDate(today);
  }, [days, date, today]);

  const trimmed = text.trim();
  const suggestion = useMemo(
    () => (trimmed ? suggestEstimate(subject, trimmed, data.history) : null),
    [subject, trimmed, data.history],
  );

  // Fill in the suggested time as the student types, unless they've set their own.
  useEffect(() => {
    if (suggestion && !manual) setMinutes(String(suggestion.minutes));
  }, [suggestion, manual]);

  useEffect(() => {
    if (!status) return;
    const t = window.setTimeout(() => setStatus(''), 4000);
    return () => window.clearTimeout(t);
  }, [status]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!trimmed) return;
    dispatch({ type: 'addTask', task: { subject, text: trimmed, minutes: Number(minutes) || 20, date } });
    const day = days.find((d) => d.date === date)!;
    setStatus(date === today ? `Added “${trimmed}” to today.` : `Added “${trimmed}” to ${day.label.replace(/ \(.*\)/, '')}’s list.`);
    setText('');
    setManual(false);
    textRef.current?.focus();
  };

  return (
    <form className={`card ${styles.form}`} onSubmit={submit} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className={styles.formTitle}>
        Add a task
      </h2>
      <div className={styles.row}>
        <label className={styles.field}>
          Subject
          <select value={subject} onChange={(e) => setSubject(e.target.value as Subject)}>
            {SUBJECTS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label className={styles.field}>
          Day
          <select value={date} onChange={(e) => setDate(e.target.value)}>
            {days.map((d) => (
              <option key={d.date} value={d.date}>
                {d.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className={styles.row}>
        <label className={`${styles.field} ${styles.wide}`}>
          What exactly?
          <input
            ref={textRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="e.g. Ch. 4 vocab flashcards"
            maxLength={120}
            required
            aria-describedby={`${id}-vague`}
          />
        </label>
        <label className={`${styles.field} ${styles.narrow}`}>
          Minutes
          <input
            type="number"
            inputMode="numeric"
            min={5}
            max={240}
            step={5}
            value={minutes}
            onChange={(e) => {
              setMinutes(e.target.value);
              setManual(true);
            }}
            required
            aria-describedby={`${id}-sugg`}
          />
        </label>
      </div>

      <p id={`${id}-sugg`} className={styles.sugg} data-manual={manual && suggestion ? true : undefined} aria-live="polite">
        {!suggestion && 'Type a task and we’ll suggest a time. You can always change it.'}
        {suggestion && !manual && `Suggested ${suggestion.minutes} min, ${suggestion.reason}. Change it if you like.`}
        {suggestion && manual && (
          <>
            Using your time ({formatMinutes(Number(minutes) || 0)}). We suggested {suggestion.minutes} min.{' '}
            <button type="button" className={styles.linkBtn} onClick={() => setManual(false)}>
              Use {suggestion.minutes} min
            </button>
          </>
        )}
      </p>

      <div id={`${id}-vague`} aria-live="polite">
        {isVague(trimmed) && (
          <p className={styles.nudge}>
            “{trimmed}” is easy to skip. What exactly? Try something like “Ch. 4 flashcards”.
          </p>
        )}
      </div>

      <button className={`btn ${styles.full}`}>Add to my list</button>
      <p className={styles.status} role="status">
        {status}
      </p>
    </form>
  );
}
