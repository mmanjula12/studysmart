import { useEffect, useState } from 'react';
import { STORAGE_KEY } from '../../state/storage';
import { useStore, useToday } from '../../state/store';
import styles from './Learn.module.css';

/** Where the data lives, "Clear all my data" (with a confirm step) and the example week. */
export function YourData() {
  const { data, dispatch } = useStore();
  const today = useToday();
  const [confirming, setConfirming] = useState(false);
  const [status, setStatus] = useState('');

  useEffect(() => {
    if (!status) return;
    const t = window.setTimeout(() => setStatus(''), 5000);
    return () => window.clearTimeout(t);
  }, [status]);

  return (
    <section className={`card ${styles.data}`} aria-labelledby="data-title">
      <h2 id="data-title" className={styles.sectionTitle}>
        Your data
      </h2>
      <p className="muted">
        Everything you type stays in this browser on this device. There’s no account and nothing is sent anywhere,
        so your list won’t appear on another computer or phone. You can delete it at any time.
      </p>

      {!confirming ? (
        <button type="button" className={`btn ${styles.danger}`} onClick={() => setConfirming(true)}>
          Clear all my data
        </button>
      ) : (
        <div className={styles.confirm} role="alertdialog" aria-labelledby="confirm-text">
          <p id="confirm-text">
            <b>Delete everything?</b> This removes all your tasks, weekly activities and past focus times from this
            device. It can’t be undone.
          </p>
          <div className={styles.buttons}>
            <button
              type="button"
              className={`btn ${styles.danger}`}
              autoFocus
              onClick={() => {
                dispatch({ type: 'clearAll' });
                setConfirming(false);
                setStatus('All your data has been deleted from this device.');
              }}
            >
              Yes, delete everything
            </button>
            <button type="button" className="btn secondary" onClick={() => setConfirming(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {!data.isSample && (
        <button
          type="button"
          className="btn quiet"
          onClick={() => {
            dispatch({ type: 'loadSample', today });
            setStatus('The example week is back. Tap “Start fresh” at the top when you’re done.');
          }}
        >
          Show the example week (replaces your data)
        </button>
      )}

      <p className={styles.status} role="status">
        {status}
      </p>
      <p className={styles.fine}>Technical detail: saved in this browser’s local storage under “{STORAGE_KEY}”.</p>
    </section>
  );
}
