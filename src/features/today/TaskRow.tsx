import { formatMinutes } from '../../logic/format';
import type { Task } from '../../state/types';
import styles from './Today.module.css';

interface Props {
  task: Task;
  onDone: (done: boolean) => void;
  onFocus: () => void;
  onDelete: () => void;
  /** Extra line, e.g. "Planned for Thursday". */
  note?: string;
  /** Extra action, e.g. "Move to today". */
  extra?: { label: string; onClick: () => void };
}

export function TaskRow({ task, onDone, onFocus, onDelete, note, extra }: Props) {
  const focusedMin = Math.round(task.focusedSec / 60);
  const checkId = `done-${task.id}`;
  return (
    <li className={styles.task} data-done={task.done || undefined}>
      <input
        id={checkId}
        type="checkbox"
        className={styles.check}
        checked={task.done}
        onChange={(e) => onDone(e.target.checked)}
      />
      <label htmlFor={checkId} className={styles.taskText}>
        <span className={styles.taskName}>
          <span className="visually-hidden">Done: </span>
          {task.text}
        </span>
        <span className={styles.taskMeta}>
          {task.subject} · est. {formatMinutes(task.minutes)}
          {focusedMin >= 1 && ` · focused ${formatMinutes(focusedMin)}`}
          {note && ` · ${note}`}
        </span>
      </label>
      {extra && !task.done && (
        <button type="button" className={`btn secondary ${styles.small}`} onClick={extra.onClick}>
          {extra.label}
        </button>
      )}
      {!task.done && (
        <button type="button" className={styles.iconBtn} onClick={onFocus} aria-label={`Focus on ${task.text}`} title="Focus on this task">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M7 4l13 8-13 8z" />
          </svg>
        </button>
      )}
      <button type="button" className={`${styles.iconBtn} ${styles.ghost}`} onClick={onDelete} aria-label={`Delete ${task.text}`} title="Delete">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </li>
  );
}
