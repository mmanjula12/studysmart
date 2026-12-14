import { useState } from 'react';
import { useNow } from '../../components/useNow';
import type { GuidedActivity } from '../../content/calm';
import styles from './Calm.module.css';

/** Step-by-step activity. Timed steps count down and move on by themselves. */
export function Guided({ activity }: { activity: GuidedActivity }) {
  const { steps } = activity;
  // -1 = not started, steps.length = finished
  const [step, setStep] = useState(-1);
  const [stepStart, setStepStart] = useState(0);
  const seconds = step >= 0 && step < steps.length ? steps[step][1] : 0;
  const now = useNow(seconds > 0, 250);
  const left = seconds ? Math.min(seconds, Math.max(0, seconds - Math.floor((now - stepStart) / 1000))) : 0;

  const goTo = (i: number) => {
    setStep(i);
    setStepStart(Date.now());
  };
  if (seconds > 0 && left === 0) goTo(step + 1);

  const finished = step >= steps.length;
  const text = step < 0 ? 'Ready when you are.' : finished ? 'All done. Notice how you feel now.' : steps[step][0];
  const nextLabel = step < 0 ? 'Start' : finished ? 'Again' : step === steps.length - 1 ? 'Finish' : 'Next';

  return (
    <div className={`card ${styles.panel}`}>
      <h2 className={styles.panelTitle}>{activity.title}</h2>
      <p className={styles.note}>{activity.intro}</p>
      <div className={styles.step}>
        <p className={styles.stepText} aria-live="polite">
          {step >= 0 && !finished && <span className="visually-hidden">Step {step + 1} of {steps.length}: </span>}
          {text}
        </p>
        {seconds > 0 && (
          <p className={styles.stepCount} aria-hidden="true">
            {left}s
          </p>
        )}
      </div>
      <div className={styles.dots} aria-hidden="true">
        {steps.map((_, i) => (
          <i key={i} data-on={i <= step || undefined} />
        ))}
      </div>
      <div className={styles.buttons}>
        <button type="button" className="btn" onClick={() => goTo(finished ? 0 : step + 1)}>
          {nextLabel}
        </button>
        {step >= 0 && !finished && (
          <button type="button" className="btn secondary" onClick={() => setStep(-1)}>
            Stop
          </button>
        )}
      </div>
    </div>
  );
}
