import { useCallback, useEffect, useRef, useState } from 'react';
import { BREAK_IDEAS, BREAK_MESSAGES, WORK_MESSAGES, pick } from '../../content/focus';
import { formatClock } from '../../logic/format';
import { pauseSession, resumeSession, snapshot, type TimerSession } from '../../logic/timer';
import { useStore } from '../../state/store';
import type { Task } from '../../state/types';
import styles from './Focus.module.css';

interface Props {
  session: TimerSession;
  task: Task | null;
  onClose: (result: { focusSec: number; done: boolean }) => void;
}

const RING = 2 * Math.PI * 44; // circumference for r = 44

/** How often focus time is saved to the task while the timer runs (real seconds). */
const SAVE_EVERY_MS = 15_000;

/**
 * The full-screen, distraction-free timer. It's a modal <dialog>, so keyboard focus
 * stays inside it and Escape works like Exit. Time is worked out from timestamps
 * (see logic/timer.ts), so it stays right in a background tab.
 */
export function FocusSession({ session, task, onClose }: Props) {
  const { dispatch } = useStore();
  const dialog = useRef<HTMLDialogElement>(null);
  const [timer, setTimer] = useState(session);
  const [now, setNow] = useState(() => Date.now());
  const timerRef = useRef(timer);
  timerRef.current = timer;

  const snap = snapshot(timer, now);
  const [message, setMessage] = useState(() => pick(WORK_MESSAGES));
  const [announce, setAnnounce] = useState('');
  const ideaIndex = useRef(Math.floor(Math.random() * BREAK_IDEAS.length));

  // Save focus time to the task bit by bit, so closing the tab doesn't lose it.
  const credited = useRef(0);
  const saveFocusTime = useCallback(() => {
    const focusSec = snapshot(timerRef.current, Date.now()).focusSec;
    const whole = Math.floor(focusSec);
    if (task && whole > credited.current) {
      dispatch({ type: 'addFocusTime', id: task.id, seconds: whole - credited.current });
      credited.current = whole;
    }
    return focusSec;
  }, [task, dispatch]);

  // Open as a modal; stop the page behind from scrolling.
  useEffect(() => {
    const d = dialog.current;
    if (d && !d.open) d.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = overflow;
      if (d?.open) d.close();
    };
  }, []);

  // Redraw a few times a second; save progress regularly and when the page is hidden.
  useEffect(() => {
    const tick = window.setInterval(() => setNow(Date.now()), 250);
    const save = window.setInterval(saveFocusTime, SAVE_EVERY_MS);
    const onHide = () => document.visibilityState === 'hidden' && saveFocusTime();
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', saveFocusTime);
    return () => {
      window.clearInterval(tick);
      window.clearInterval(save);
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', saveFocusTime);
    };
  }, [saveFocusTime]);

  // New message when the phase changes, and tell screen-reader users.
  const phaseKey = `${snap.phase}-${snap.cycle}`;
  const lastPhase = useRef(phaseKey);
  useEffect(() => {
    if (lastPhase.current === phaseKey) return;
    lastPhase.current = phaseKey;
    const isBreakNow = phaseKey.startsWith('break');
    setMessage(pick(isBreakNow ? BREAK_MESSAGES : WORK_MESSAGES));
    setAnnounce(isBreakNow ? 'Break time.' : 'Back to focus.');
  }, [phaseKey]);

  // Show the time in the browser tab title.
  useEffect(() => {
    const before = document.title;
    return () => {
      document.title = before;
    };
  }, []);
  useEffect(() => {
    document.title = `${formatClock(snap.remainingSec)} ${snap.phase === 'work' ? 'Focus' : 'Break'} · StudySmart`;
  }, [snap.remainingSec, snap.phase]);

  const togglePause = () => {
    const t = Date.now();
    setTimer((s) => (s.pausedAt === null ? pauseSession(s, t) : resumeSession(s, t)));
    setNow(t);
  };
  const exit = () => onClose({ focusSec: saveFocusTime(), done: false });
  const done = () => {
    const focusSec = saveFocusTime();
    if (task) dispatch({ type: 'setDone', id: task.id, done: true });
    onClose({ focusSec, done: true });
  };
  const nextIdea = () => {
    ideaIndex.current = (ideaIndex.current + 1) % BREAK_IDEAS.length;
    setMessage(BREAK_IDEAS[ideaIndex.current]);
  };

  const isBreak = snap.phase === 'break';
  const phaseLabel = snap.paused ? 'Paused' : isBreak ? 'Break' : 'Focus';

  return (
    <dialog
      ref={dialog}
      className={styles.zen}
      aria-label="Focus timer"
      onCancel={(e) => {
        e.preventDefault();
        exit();
      }}
    >
      <div className={styles.zenInner} data-phase={snap.phase}>
        <p className={styles.zenTask}>{task ? `${task.subject}: ${task.text}` : 'Focus session'}</p>
        {timer.speed > 1 && <p className={styles.demoTag}>Demo speed</p>}

        <div className={styles.ring}>
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="50" r="44" className={styles.ringTrack} />
            <circle
              cx="50"
              cy="50"
              r="44"
              className={styles.ringArc}
              strokeDasharray={RING}
              strokeDashoffset={RING * (1 - snap.fractionLeft)}
            />
          </svg>
          <div className={styles.ringText} role="timer" aria-label={`${phaseLabel}: ${formatClock(snap.remainingSec)} left`}>
            <span className={styles.time}>{formatClock(snap.remainingSec)}</span>
            <span className={styles.phase}>{phaseLabel}</span>
          </div>
        </div>

        <p className={styles.message}>{message}</p>
        <p className="visually-hidden" aria-live="assertive">
          {announce}
        </p>

        <div className={styles.zenButtons}>
          <button type="button" className="btn" onClick={togglePause}>
            {snap.paused ? 'Resume' : 'Pause'}
          </button>
          {task && (
            <button type="button" className={`btn ${styles.zenSecondary}`} onClick={done}>
              Done with task
            </button>
          )}
          <button type="button" className={`btn ${styles.zenQuiet}`} onClick={exit}>
            Exit
          </button>
        </div>
        {isBreak && (
          <button type="button" className={`btn ${styles.zenQuiet} ${styles.ideaBtn}`} onClick={nextIdea}>
            Give me a break idea
          </button>
        )}
      </div>
    </dialog>
  );
}
