import { useStore } from '../state/store';
import styles from './SampleBanner.module.css';

/** Shown while the example data from first open is still there. */
export function SampleBanner() {
  const { data, dispatch } = useStore();
  if (!data.isSample) return null;
  return (
    <div className={styles.banner} role="note" aria-label="Example data">
      <p>
        <b>This is an example week</b> so you can see how StudySmart works. It isn’t anyone’s real homework.
      </p>
      <button type="button" className="btn" onClick={() => dispatch({ type: 'clearAll' })}>
        Start fresh
      </button>
    </div>
  );
}

/** Shown if the browser refuses to save (e.g. a private window with storage blocked). */
export function SaveWarning() {
  const { canSave } = useStore();
  if (canSave) return null;
  return (
    <div className={styles.warning} role="alert">
      This browser isn’t letting StudySmart save, so your list will disappear when you close the page. Try a
      normal (not private) window.
    </div>
  );
}
