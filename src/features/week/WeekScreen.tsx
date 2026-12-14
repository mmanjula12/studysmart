import { useState } from 'react';
import type { ScreenProps } from '../../App';
import { Screen } from '../../components/Screen';
import { formatMinutes, plural } from '../../logic/format';
import { planWeek, weekTitle } from '../../logic/week';
import { useStore, useToday } from '../../state/store';
import { BaselineSection } from './BaselineSection';
import { DayCard } from './DayCard';
import styles from './Week.module.css';

export function WeekScreen({ focusHeading }: ScreenProps) {
  const { data } = useStore();
  const today = useToday();
  const [offset, setOffset] = useState(0);
  const plan = planWeek(data, today, offset);
  const title = weekTitle(offset, plan.dates[0]);

  return (
    <Screen title="My week" subtitle="Your baseline week plus this week’s tasks. Keep each day doable." focusHeading={focusHeading}>
      <div className={styles.weekBar}>
        <button type="button" className="icon-btn" onClick={() => setOffset((o) => o - 1)} aria-label="Previous week">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <div className={styles.weekInfo} aria-live="polite">
          <h2>{title}</h2>
          <p>
            {formatMinutes(plan.totalMinutes)} planned
            {plan.heavyDays.length > 0 && <span className={styles.heavyCount}> · {plural(plan.heavyDays.length, 'heavy day')}</span>}
          </p>
        </div>
        <button type="button" className="icon-btn" onClick={() => setOffset((o) => o + 1)} aria-label="Next week">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>
      {offset !== 0 && (
        <button type="button" className={`btn quiet ${styles.backToThis}`} onClick={() => setOffset(0)}>
          Back to this week
        </button>
      )}

      <div className={styles.days}>
        {plan.days.map((d) => (
          <DayCard key={d.date} day={d} today={today} weekDays={plan.dates} />
        ))}
      </div>

      <BaselineSection />
    </Screen>
  );
}
