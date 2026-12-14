import type { ScreenProps } from '../../App';
import { Screen } from '../../components/Screen';
import { HELP_STEPS, TIPS } from '../../content/learn';
import { TryIt } from './TryIt';
import { YourData } from './YourData';
import styles from './Learn.module.css';

export function LearnScreen({ focusHeading, go }: ScreenProps) {
  return (
    <Screen title="Learn" subtitle="Quick study tips, then try them yourself." focusHeading={focusHeading}>
      <section aria-labelledby="help-title" className={styles.section}>
        <h2 id="help-title" className={styles.sectionTitle}>
          The HELP method
        </h2>
        <ol className={styles.help}>
          {HELP_STEPS.map((h) => (
            <li key={h.letter}>
              <span className={styles.letter} aria-hidden="true">
                {h.letter}
              </span>
              <span>
                <b>{h.title}</b>
                <span className={styles.helpText}>
                  {h.text} <i>{h.tab}.</i>
                </span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <TryIt go={go} />

      <section aria-labelledby="tips-title" className={styles.section}>
        <h2 id="tips-title" className={styles.sectionTitle}>
          Study tips
        </h2>
        <div className={styles.tips}>
          {TIPS.map((t) => (
            <div key={t.title} className="card">
              <h3 className={styles.tipTitle}>{t.title}</h3>
              <p className="muted">{t.text}</p>
            </div>
          ))}
        </div>
      </section>

      <YourData />
    </Screen>
  );
}
