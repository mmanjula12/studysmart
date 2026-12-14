import { useStore } from '../../state/store';
import type { ScreenProps } from '../../App';
import { ComingSoon } from '../../components/ComingSoon';
import { Screen } from '../../components/Screen';

export function FocusScreen({ focusHeading, focusTaskId }: ScreenProps) {
  const { data } = useStore();
  const task = data.tasks.find((t) => t.id === focusTaskId);
  return (
    <Screen title="Focus" subtitle="One task, one timer, no distractions." focusHeading={focusHeading}>
      {task && (
        <div className="card">
          <p className="muted" style={{ fontSize: 13, fontWeight: 800 }}>Working on</p>
          <p>{task.subject}: {task.text}</p>
        </div>
      )}
      <ComingSoon milestone={4}>Pomodoro, Sprint and Custom modes, and a full-screen timer with breaks and break ideas.</ComingSoon>
    </Screen>
  );
}
