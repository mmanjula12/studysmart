import type { ScreenProps } from '../../App';
import { ComingSoon } from '../../components/ComingSoon';
import { Screen } from '../../components/Screen';

export function LearnScreen({ focusHeading }: ScreenProps) {
  return (
    <Screen title="Learn" subtitle="Quick study tips, then try them yourself." focusHeading={focusHeading}>
      <ComingSoon milestone={5}>Study tips, the “Try it: plan a real week” walkthrough, and “Clear all my data”.</ComingSoon>
    </Screen>
  );
}
