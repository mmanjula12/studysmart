import { useState } from 'react';
import type { ScreenProps } from '../../App';
import { Screen } from '../../components/Screen';
import { GUIDED, PEP_TALKS, RESET_IDEAS } from '../../content/calm';
import { Breathing } from './Breathing';
import { Guided } from './Guided';
import styles from './Calm.module.css';

type CalmId = 'breathe' | keyof typeof GUIDED | 'pep';

const OPTIONS: { id: CalmId; label: string }[] = [
  { id: 'breathe', label: 'Breathe' },
  { id: 'ground', label: '5-4-3-2-1' },
  { id: 'finger', label: 'Finger breathing' },
  { id: 'stretch', label: 'Stretch' },
  { id: 'muscle', label: 'Squeeze & release' },
  { id: 'pep', label: 'Pep talk' },
];

function PepTalk() {
  const [i, setI] = useState(() => Math.floor(Math.random() * PEP_TALKS.length));
  const next = () => setI((cur) => (cur + 1 + Math.floor(Math.random() * (PEP_TALKS.length - 1))) % PEP_TALKS.length);
  return (
    <div className={`card ${styles.panel}`}>
      <h2 className={styles.panelTitle}>Pep talk</h2>
      <p className={styles.pep} aria-live="polite">
        {PEP_TALKS[i]}
      </p>
      <div className={styles.buttons}>
        <button type="button" className="btn" onClick={next}>
          Another one
        </button>
      </div>
    </div>
  );
}

export function CalmScreen({ focusHeading }: ScreenProps) {
  const [choice, setChoice] = useState<CalmId>('breathe');

  return (
    <Screen
      title="Calm corner"
      subtitle="Feeling stressed before a test or a big night of homework? Pick something that helps."
      focusHeading={focusHeading}
    >
      <div className={styles.options} role="group" aria-label="Calm activities">
        {OPTIONS.map((o) => (
          <button key={o.id} type="button" aria-pressed={o.id === choice} onClick={() => setChoice(o.id)}>
            {o.label}
          </button>
        ))}
      </div>

      {/* key: switching activity starts it fresh and stops any timer */}
      {choice === 'breathe' && <Breathing />}
      {choice === 'pep' && <PepTalk />}
      {choice !== 'breathe' && choice !== 'pep' && <Guided key={choice} activity={GUIDED[choice]} />}

      <section className="card" aria-labelledby="reset-title">
        <h2 id="reset-title" className={styles.panelTitle}>
          2-minute reset ideas
        </h2>
        <ul className={styles.ideas}>
          {RESET_IDEAS.map((idea) => (
            <li key={idea}>{idea}</li>
          ))}
        </ul>
      </section>

      <p className={styles.support}>
        Feeling stressed a lot? Talk to a parent, teacher or your school counselor. You don’t have to handle it alone.
      </p>
    </Screen>
  );
}
