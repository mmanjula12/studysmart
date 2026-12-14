import { useEffect, useState } from 'react';
import type { ScreenProps } from '../../App';
import { Screen } from '../../components/Screen';
import { WEEKDAYS, weekdayIndex } from '../../logic/dates';
import { formatClock, formatMinutes } from '../../logic/format';
import { CUSTOM_LIMITS, DEMO_SPEED, MODES, resolveDurations, startSession, type ModeId, type TimerSession } from '../../logic/timer';
import { useStore, useToday } from '../../state/store';
import { FocusSession } from './FocusSession';
import styles from './Focus.module.css';

export function FocusScreen({ focusHeading, focusTaskId, go }: ScreenProps) {
  const { data } = useStore();
  const today = useToday();

  // Unfinished tasks, earliest day first (today's and overdue ones come first).
  const open = data.tasks.filter((t) => !t.done).sort((a, b) => a.date.localeCompare(b.date));
  const [taskId, setTaskId] = useState(() => focusTaskId ?? open.find((t) => t.date >= today)?.id ?? open[0]?.id ?? '');
  useEffect(() => {
    if (focusTaskId) setTaskId(focusTaskId);
  }, [focusTaskId]);
  const task = open.find((t) => t.id === taskId) ?? null;

  const [mode, setMode] = useState<ModeId>('pomodoro');
  const [customWork, setCustomWork] = useState('30');
  const [customBreak, setCustomBreak] = useState('5');
  const [demo, setDemo] = useState(false);
  const { workMin, breakMin } = resolveDurations(mode, { workMin: Number(customWork), breakMin: Number(customBreak) });
  const tip = MODES.find((m) => m.id === mode)!.tip;

  const [session, setSession] = useState<{ timer: TimerSession; taskId: string | null } | null>(null);
  const [summary, setSummary] = useState('');

  const start = () => {
    setSummary('');
    setSession({ timer: startSession({ workMin, breakMin, speed: demo ? DEMO_SPEED : 1 }, Date.now()), taskId: task?.id ?? null });
  };

  const sessionTask = session?.taskId ? data.tasks.find((t) => t.id === session.taskId) ?? null : null;

  return (
    <Screen title="Focus" subtitle="One task, one timer, no distractions." focusHeading={focusHeading}>
      {summary && (
        <p className={styles.summary} role="status">
          {summary}
        </p>
      )}

      <label className="field">
        Working on
        <select value={task?.id ?? ''} onChange={(e) => setTaskId(e.target.value)}>
          {open.map((t) => (
            <option key={t.id} value={t.id}>
              {t.subject}: {t.text}
              {t.date !== today && ` (${t.date < today ? 'from ' : ''}${WEEKDAYS[weekdayIndex(t.date)]})`}
            </option>
          ))}
          <option value="">{open.length ? 'Just focus (no task)' : 'Just focus (add tasks on the Today tab)'}</option>
        </select>
      </label>

      <div className={styles.modes} role="group" aria-label="Timer type">
        {MODES.map((m) => (
          <button key={m.id} type="button" aria-pressed={m.id === mode} onClick={() => setMode(m.id)}>
            {m.label}
            <span>{m.short}</span>
          </button>
        ))}
      </div>

      {mode === 'custom' && (
        <div className="form-row">
          <label className="field">
            Focus minutes
            <input
              type="number"
              inputMode="numeric"
              min={CUSTOM_LIMITS.work.min}
              max={CUSTOM_LIMITS.work.max}
              value={customWork}
              onChange={(e) => setCustomWork(e.target.value)}
            />
          </label>
          <label className="field">
            Break minutes
            <input
              type="number"
              inputMode="numeric"
              min={CUSTOM_LIMITS.break.min}
              max={CUSTOM_LIMITS.break.max}
              value={customBreak}
              onChange={(e) => setCustomBreak(e.target.value)}
            />
          </label>
        </div>
      )}

      <div className={styles.preview} role="group" aria-live="polite" aria-label={`${workMin} minutes of focus, then a ${breakMin}-minute break`}>
        <div className={styles.pv} aria-hidden="true">
          <span className={styles.pvNum}>{formatClock(workMin * 60)}</span>
          <span className={styles.pvLabel}>focus</span>
        </div>
        <span className={styles.pvPlus} aria-hidden="true">
          +
        </span>
        <div className={`${styles.pv} ${styles.pvBreak}`} aria-hidden="true">
          <span className={styles.pvNum}>{formatClock(breakMin * 60)}</span>
          <span className={styles.pvLabel}>break</span>
        </div>
      </div>
      <p className={styles.tip}>{tip}</p>

      <button type="button" className="btn" onClick={start}>
        Start focus mode
      </button>
      <label className={styles.demo}>
        <input type="checkbox" checked={demo} onChange={(e) => setDemo(e.target.checked)} />
        Demo speed for presenting (1 minute passes in 1 second)
      </label>

      {session && (
        <FocusSession
          session={session.timer}
          task={sessionTask}
          onClose={({ focusSec, done }) => {
            setSession(null);
            if (done) {
              go('today');
              return;
            }
            const min = Math.round(focusSec / 60);
            setSummary(
              min >= 1
                ? `Nice work! You focused for ${formatMinutes(min)}${sessionTask ? ` on “${sessionTask.text}”` : ''}.`
                : 'Session ended. Ready when you are.',
            );
          }}
        />
      )}
    </Screen>
  );
}
