import { createContext, useCallback, useContext, useEffect, useRef, useState, type Dispatch, type ReactNode } from 'react';
import { toISODate } from '../logic/dates';
import { pruneOldTasks } from '../logic/today';
import { reducer, type Action } from './reducer';
import { createSampleData } from './sampleData';
import { STORAGE_KEY, emptyData, loadData, parseStored, saveData } from './storage';
import type { AppData } from './types';

interface Store {
  data: AppData;
  dispatch: Dispatch<Action>;
  /** False if the browser refused to save (private window, storage blocked or full). */
  canSave: boolean;
}

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children, initial }: { children: ReactNode; initial?: AppData }) {
  const [data, setData] = useState<AppData>(() => {
    const today = toISODate(new Date());
    return initial ?? pruneOldTasks(loadData() ?? createSampleData(today), today);
  });
  const [canSave, setCanSave] = useState(true);
  const dataRef = useRef(data);
  const lastSaved = useRef('');

  const persist = useCallback((next: AppData) => {
    const json = JSON.stringify(next);
    if (json === lastSaved.current) return;
    lastSaved.current = json;
    setCanSave(saveData(next));
  }, []);

  // Each change is saved straight away, not after the next render, so nothing is
  // lost if the tab closes right after (e.g. focus time saved on page close).
  const dispatch = useCallback<Dispatch<Action>>(
    (action) => {
      const next = reducer(dataRef.current, action);
      if (next === dataRef.current) return;
      dataRef.current = next;
      persist(next);
      setData(next);
    },
    [persist],
  );

  // Save the first-load data too (the example week, or tidied-up data).
  useEffect(() => persist(dataRef.current), [persist]);

  // If the app is open in two tabs, keep them in step.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY && e.key !== null) return;
      const next = parseStored(e.newValue) ?? emptyData();
      lastSaved.current = JSON.stringify(next);
      dataRef.current = next;
      setData(next);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return <StoreContext.Provider value={{ data, dispatch, canSave }}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useStore must be used inside <StoreProvider>');
  return store;
}

/** Today's date (YYYY-MM-DD). Updates after midnight if the page is left open. */
export function useToday(): string {
  const [today, setToday] = useState(() => toISODate(new Date()));
  useEffect(() => {
    const check = () => setToday(toISODate(new Date()));
    const id = window.setInterval(check, 60_000);
    document.addEventListener('visibilitychange', check);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', check);
    };
  }, []);
  return today;
}
