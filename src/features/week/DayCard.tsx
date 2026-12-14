import { WEEKDAYS_LONG, weekdayIndex } from '../../logic/dates';
import { formatMinutes } from '../../logic/format';
import { OVERLOAD_ITEMS, OVERLOAD_MINUTES, type DayLoad } from '../../logic/overload';
import { dayHeading, moveTargets } from '../../logic/week';
import { useStore } from '../../state/store';
import styles from './Week.module.css';

interface Props {
  day: DayLoad;
  today: string;
  weekDays: string[];
}

function heavyReason(day: DayLoad): string {
  const parts = [];
  if (day.minutes > OVERLOAD_MINUTES) parts.push(formatMinutes(day.minutes));
  if (day.items > OVERLOAD_ITEMS) parts.push(`${day.items} things`);
  return parts.join(', ');
}

export function DayCard({ day, today, weekDays }: Props) {
  const { dispatch } = useStore();
  const isToday = day.date === today;
  const isPast = day.date < today;
  const headingId = `day-${day.date}`;
  const empty = !day.baseline.length && !day.tasks.length;

  return (
    <section className={styles.day} aria-labelledby={headingId} data-today={isToday || undefined} data-past={isPast || undefined}>
      <div className={styles.dayHead}>
        <h3 id={headingId}>
          {dayHeading(day.date)}
          {isToday && <span className={styles.todayTag}> · today</span>}
        </h3>
        <span className={styles.dayTotal}>
          <span className="visually-hidden">Planned: </span>
          {formatMinutes(day.minutes)}
        </span>
      </div>

      {empty ? (
        <p className={styles.free}>Free day</p>
      ) : (
        <ul className={styles.items}>
          {day.baseline.map((b) => (
            <li key={b.id} className={styles.baseItem}>
              <span aria-hidden="true">↻ </span>
              <span className="visually-hidden">Every week: </span>
              {b.text} · {formatMinutes(b.minutes)}
            </li>
          ))}
          {day.tasks.map((t) => {
            const targets = t.done ? [] : moveTargets(weekDays, today, t.date);
            return (
              <li key={t.id} className={styles.taskItem} data-done={t.done || undefined}>
                <span className={styles.taskLabel}>
                  {t.done && <span className="visually-hidden">Done: </span>}
                  {t.subject}: {t.text} · {formatMinutes(t.minutes)}
                </span>
                {targets.length > 0 && (
                  <select
                    className={styles.move}
                    value=""
                    aria-label={`Move “${t.text}” to another day`}
                    onChange={(e) => e.target.value && dispatch({ type: 'moveTask', id: t.id, date: e.target.value })}
                  >
                    <option value="">Move…</option>
                    {targets.map((d) => (
                      <option key={d} value={d}>
                        {d === today ? 'Today' : WEEKDAYS_LONG[weekdayIndex(d)]}
                      </option>
                    ))}
                  </select>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {day.overloaded && !isPast && (
        <p className="nudge">Heavy day ({heavyReason(day)}). Can you move a task to a lighter day?</p>
      )}
    </section>
  );
}
