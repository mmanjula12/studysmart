import type { ScreenProps } from '../../App';
import { ComingSoon } from '../../components/ComingSoon';
import { Screen } from '../../components/Screen';

export function WeekScreen({ focusHeading }: ScreenProps) {
  return (
    <Screen title="My week" subtitle="Your baseline week plus this week’s tasks. Keep each day doable." focusHeading={focusHeading}>
      <ComingSoon milestone={3}>Monday to Sunday with a total for each day, a warning on heavy days, and your repeating weekly activities.</ComingSoon>
    </Screen>
  );
}
