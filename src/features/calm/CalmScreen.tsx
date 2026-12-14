import type { ScreenProps } from '../../App';
import { ComingSoon } from '../../components/ComingSoon';
import { Screen } from '../../components/Screen';

export function CalmScreen({ focusHeading }: ScreenProps) {
  return (
    <Screen title="Calm corner" subtitle="Feeling stressed before a test or a big night of homework? Pick something that helps." focusHeading={focusHeading}>
      <ComingSoon milestone={5}>Box breathing, guided activities, pep talks and 2-minute reset ideas.</ComingSoon>
    </Screen>
  );
}
