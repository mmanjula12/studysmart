import type { ScreenProps } from '../../App';
import { ComingSoon } from '../../components/ComingSoon';
import { Screen } from '../../components/Screen';

export function FocusScreen({ focusHeading }: ScreenProps) {
  return (
    <Screen title="Focus" subtitle="One task, one timer, no distractions." focusHeading={focusHeading}>
      <ComingSoon milestone={4}>Pomodoro, Sprint and Custom modes, and a full-screen timer with breaks and break ideas.</ComingSoon>
    </Screen>
  );
}
