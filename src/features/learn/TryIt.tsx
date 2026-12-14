import { useState } from 'react';
import type { TabId } from '../../components/tabs';
import { exampleWeek } from '../../logic/tryIt';
import { useStore, useToday } from '../../state/store';
import styles from './Learn.module.css';

/** A 4-step walkthrough of HELP using an example week. */
export function TryIt({ go }: { go: (id: TabId) => void }) {
  const { data, dispatch } = useStore();
  const today = useToday();
  const [step, setStep] = useState(0);
  const [added, setAdded] = useState(false);
  const example = exampleWeek(today, data.history);

  const steps = [
    {
      title: 'H · Have a list',
      text: `Say you have a math test on ${example.testDay} and a science project due ${example.projectDay}. First, get everything on one list, broken into small, specific tasks.`,
      action: added ? 'Added ✓' : 'Add the example tasks',
      run: () => {
        if (added) return;
        example.tasks.forEach((task) => dispatch({ type: 'addTask', task }));
        setAdded(true);
        setStep(1);
      },
    },
    {
      title: 'E · Estimate time',
      text: 'Each task got a suggested time, from your past tasks or typical times. The big project is split into pieces so no single night is huge.',
      action: 'See my list',
      run: () => go('today'),
    },
    {
      title: 'L · Lay out the week',
      text: 'The tasks are spread across the days before the test, around your weekly activities. If a day shows a heavy-day warning, move something to a lighter day.',
      action: 'Open my week',
      run: () => go('week'),
    },
    {
      title: 'P · Pace yourself',
      text: 'Pick a task and start a focus sprint, then take a real break. Feeling stressed? The Calm tab has breathing and stretches.',
      action: 'Start focusing',
      run: () => go('focus'),
    },
  ];
  const s = steps[step];
  const last = step === steps.length - 1;

  return (
    <section className={`card ${styles.tryIt}`} aria-labelledby="try-title">
      <div className={styles.dots} aria-hidden="true">
        {steps.map((_, i) => (
          <i key={i} data-on={i <= step || undefined} />
        ))}
      </div>
      <p className={styles.kicker} id="try-title">
        Try it: plan a real week · step {step + 1} of {steps.length}
      </p>
      <h3 className={styles.stepTitle} aria-live="polite">
        {s.title}
      </h3>
      <p>{s.text}</p>
      <div className={styles.buttons}>
        <button type="button" className="btn" onClick={s.run} disabled={step === 0 && added}>
          {s.action}
        </button>
        <button
          type="button"
          className="btn secondary"
          onClick={() => {
            setStep(last ? 0 : step + 1);
            if (last) setAdded(false);
          }}
        >
          {last ? 'Start over' : 'Next step'}
        </button>
      </div>
    </section>
  );
}
