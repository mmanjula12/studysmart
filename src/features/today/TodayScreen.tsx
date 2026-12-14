import { useEffect, useState } from 'react';
import type { ScreenProps } from '../../App';
import { Screen } from '../../components/Screen';
import { WEEKDAYS_LONG, weekdayIndex } from '../../logic/dates';
import { formatMinutes, plural } from '../../logic/format';
import { greeting, pastDayLabel, summarizeToday } from '../../logic/today';
import { useStore, useToday } from '../../state/store';
import type { Task } from '../../state/types';
import { AddTaskForm } from './AddTaskForm';
import { TaskRow } from './TaskRow';
import styles from './Today.module.css';

export function TodayScreen({ focusHeading, startFocus }: ScreenProps) {
  const { data, dispatch } = useStore();
  const today = useToday();
  const s = summarizeToday(data.tasks, today);
  const dayName = WEEKDAYS_LONG[weekdayIndex(today)];

  // The last deleted task, so it can be undone for a few seconds.
  const [deleted, setDeleted] = useState<{ task: Task; index: number } | null>(null);
  useEffect(() => {
    if (!deleted) return;
    const t = window.setTimeout(() => setDeleted(null), 8000);
    return () => window.clearTimeout(t);
  }, [deleted]);

  const remove = (task: Task) => {
    setDeleted({ task, index: data.tasks.findIndex((t) => t.id === task.id) });
    dispatch({ type: 'deleteTask', id: task.id });
  };
  const rowProps = (task: Task) => ({
    task,
    onDone: (done: boolean) => dispatch({ type: 'setDone', id: task.id, done }),
    onFocus: () => startFocus(task.id),
    onDelete: () => remove(task),
  });

  return (
    <Screen
      title={greeting(new Date().getHours())}
      subtitle={
        s.today.length
          ? `${dayName}: ${plural(s.left.length, 'task')} left, about ${formatMinutes(s.minutesLeft)}`
          : `${dayName}: nothing on your list yet`
      }
      focusHeading={focusHeading}
    >
      {s.today.length > 0 && (
        <div>
          <div
            className={styles.progress}
            role="progressbar"
            aria-label="Today’s tasks done"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={s.percentDone}
          >
            <i style={{ width: `${s.percentDone}%` }} />
          </div>
          <p className={styles.progressText}>
            {s.percentDone}% done{s.percentDone === 100 && '. Nice work!'}
          </p>
        </div>
      )}

      <label className={`card ${styles.canvas}`}>
        <input
          type="checkbox"
          className={styles.check}
          checked={data.canvasCheckedOn === today}
          onChange={(e) => dispatch({ type: 'setCanvasChecked', date: e.target.checked ? today : null })}
        />
        <span>
          <b>Checked Canvas today?</b>
          <span className={styles.taskMeta}>New assignments go on your list right away.</span>
        </span>
      </label>

      {s.earlier.length > 0 && (
        <section className="card" aria-labelledby="earlier-title">
          <h2 id="earlier-title" className={styles.listTitle}>
            Still to do from earlier
          </h2>
          <ul className={styles.list}>
            {s.earlier.map((t) => (
              <TaskRow
                key={t.id}
                {...rowProps(t)}
                note={`planned ${pastDayLabel(t.date, today) === 'yesterday' ? '' : 'for '}${pastDayLabel(t.date, today)}`}
                extra={{ label: 'Move to today', onClick: () => dispatch({ type: 'moveTask', id: t.id, date: today }) }}
              />
            ))}
          </ul>
        </section>
      )}

      <section className="card" aria-labelledby="today-title">
        <h2 id="today-title" className="visually-hidden">
          Today’s list
        </h2>
        {s.today.length ? (
          <ul className={styles.list}>
            {s.today.map((t) => (
              <TaskRow key={t.id} {...rowProps(t)} />
            ))}
          </ul>
        ) : (
          <p className={styles.empty}>Add your first task below.</p>
        )}
      </section>

      <div className={styles.undoSlot} role="status">
        {deleted && (
          <div className={styles.undo}>
            <span>Deleted “{deleted.task.text}”.</span>
            <button
              type="button"
              className="btn secondary"
              onClick={() => {
                dispatch({ type: 'restoreTask', task: deleted.task, index: deleted.index });
                setDeleted(null);
              }}
            >
              Undo
            </button>
          </div>
        )}
      </div>

      <AddTaskForm today={today} />
    </Screen>
  );
}
