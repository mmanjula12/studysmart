import type { ScreenProps } from '../../App';
import { ComingSoon } from '../../components/ComingSoon';
import { Screen } from '../../components/Screen';
import { WEEKDAYS_LONG, weekdayIndex } from '../../logic/dates';
import { formatMinutes, plural } from '../../logic/format';
import { useStore, useToday } from '../../state/store';

export function greeting(hour: number): string {
  return hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
}

export function TodayScreen({ focusHeading }: ScreenProps) {
  const { data } = useStore();
  const today = useToday();
  const todays = data.tasks.filter((t) => t.date === today);
  const left = todays.filter((t) => !t.done);
  const minutes = left.reduce((sum, t) => sum + t.minutes, 0);

  return (
    <Screen
      title={greeting(new Date().getHours())}
      subtitle={
        todays.length
          ? `${WEEKDAYS_LONG[weekdayIndex(today)]}: ${plural(left.length, 'task')} left, about ${formatMinutes(minutes)}`
          : `${WEEKDAYS_LONG[weekdayIndex(today)]}: nothing on your list yet`
      }
      focusHeading={focusHeading}
    >
      <div className="card">
        <p style={{ fontWeight: 800 }}>Saved on this device</p>
        <p className="muted">
          {plural(data.tasks.length, 'task')}, {data.baseline.length} weekly {data.baseline.length === 1 ? 'activity' : 'activities'} and{' '}
          {plural(data.history.length, 'past time')}.
        </p>
      </div>
      <ComingSoon milestone={2}>
        Your task list, progress bar, “Checked Canvas today?”, adding tasks with suggested times, and the
        nudge for vague tasks.
      </ComingSoon>
    </Screen>
  );
}
