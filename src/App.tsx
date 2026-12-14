import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import styles from './App.module.css';
import { SampleBanner, SaveWarning } from './components/SampleBanner';
import { TABS, tabFromHash, type TabId } from './components/tabs';
import { CalmScreen } from './features/calm/CalmScreen';
import { FocusScreen } from './features/focus/FocusScreen';
import { LearnScreen } from './features/learn/LearnScreen';
import { TodayScreen } from './features/today/TodayScreen';
import { WeekScreen } from './features/week/WeekScreen';
import { HELPER_ENABLED } from './helper/config';

// The flag is checked right here (not only in helper/config.ts) so the bundler can see
// it's off and leave the chat code out of the published files entirely.
const FLAG = import.meta.env.VITE_STUDY_HELPER;
const StudyHelper =
  (FLAG === 'mock' || FLAG === 'on') && HELPER_ENABLED ? lazy(() => import('./features/helper/StudyHelper')) : null;

export function App() {
  const [tab, setTab] = useState<TabId>(() => tabFromHash(window.location.hash));
  // Only move focus to the heading after the student switches tabs, not on first load.
  const switched = useRef(false);

  useEffect(() => {
    const onHash = () => {
      switched.current = true;
      setTab(tabFromHash(window.location.hash));
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const go = useCallback((id: TabId) => {
    switched.current = true;
    if (window.location.hash !== `#${id}`) window.location.hash = id;
    setTab(id);
    window.scrollTo(0, 0);
  }, []);

  // The task picked with a ▶ button, handed to the Focus screen.
  const [focusTaskId, setFocusTaskId] = useState<string | null>(null);
  const startFocus = useCallback((id: string) => {
    setFocusTaskId(id);
    go('focus');
  }, [go]);

  const screenProps: ScreenProps = { focusHeading: switched.current, go, focusTaskId, startFocus };

  return (
    <div className={styles.app}>
      <a className={styles.skip} href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>
        Skip to content
      </a>
      <header className={styles.header}>
        <div className={styles.brand}>
          <svg viewBox="0 0 64 64" aria-hidden="true" className={styles.logo}>
            <rect width="64" height="64" rx="16" fill="#1F2A44" />
            <path d="M18 33l9 9 19-20" fill="none" stroke="#F2A33A" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>StudySmart</span>
        </div>
        <nav className={styles.nav} aria-label="Main">
          {TABS.map((t) => (
            <a
              key={t.id}
              href={`#${t.id}`}
              className={styles.tab}
              aria-current={t.id === tab ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                go(t.id);
              }}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                dangerouslySetInnerHTML={{ __html: t.icon }}
              />
              {t.label}
            </a>
          ))}
        </nav>
        {StudyHelper && (
          <Suspense fallback={null}>
            <StudyHelper focusTaskId={focusTaskId} />
          </Suspense>
        )}
      </header>

      <main id="main" className={styles.main} tabIndex={-1}>
        <SaveWarning />
        <SampleBanner />
        {tab === 'today' && <TodayScreen {...screenProps} />}
        {tab === 'week' && <WeekScreen {...screenProps} />}
        {tab === 'focus' && <FocusScreen {...screenProps} />}
        {tab === 'calm' && <CalmScreen {...screenProps} />}
        {tab === 'learn' && <LearnScreen {...screenProps} />}
      </main>
    </div>
  );
}

export interface ScreenProps {
  focusHeading: boolean;
  go: (id: TabId) => void;
  focusTaskId: string | null;
  startFocus: (taskId: string) => void;
}
