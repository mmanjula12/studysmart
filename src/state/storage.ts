import { isISODate } from '../logic/dates';
import { MAX_HISTORY, SUBJECTS, type AppData, type Baseline, type HistoryEntry, type Subject, type Task } from './types';

/**
 * Everything is kept in this browser's localStorage under one key. Nothing is
 * ever sent anywhere. Reading is defensive: data that is damaged or from an
 * unknown version is cleaned up or ignored rather than crashing the app.
 */
export const STORAGE_KEY = 'studysmart:data';

export function emptyData(): AppData {
  return { version: 1, tasks: [], baseline: [], history: [], canvasCheckedOn: null, isSample: false };
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;
const str = (v: unknown, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const mins = (v: unknown, fallback: number) =>
  typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.min(600, Math.round(v)) : fallback;
const subject = (v: unknown): Subject => (SUBJECTS.includes(v as Subject) ? (v as Subject) : 'Other');

function parseTask(v: unknown): Task | null {
  if (!isObj(v) || !str(v.id) || !str(v.text) || !isISODate(v.date)) return null;
  return {
    id: str(v.id),
    subject: subject(v.subject),
    text: str(v.text),
    minutes: mins(v.minutes, 20),
    date: v.date,
    done: v.done === true,
    focusedSec: typeof v.focusedSec === 'number' && v.focusedSec > 0 ? v.focusedSec : 0,
    logged: v.logged === true,
  };
}

function parseBaseline(v: unknown): Baseline | null {
  if (!isObj(v) || !str(v.id) || !str(v.text) || !Array.isArray(v.weekdays)) return null;
  const weekdays = [...new Set(v.weekdays.filter((d): d is number => Number.isInteger(d) && d >= 0 && d <= 6))].sort();
  if (!weekdays.length) return null;
  return { id: str(v.id), text: str(v.text), minutes: mins(v.minutes, 30), weekdays };
}

function parseHistory(v: unknown): HistoryEntry | null {
  if (!isObj(v) || !str(v.text)) return null;
  const entry: HistoryEntry = { subject: subject(v.subject), text: str(v.text), minutes: mins(v.minutes, 20) };
  if (v.sample === true) entry.sample = true;
  return entry;
}

const list = <T,>(v: unknown, parse: (x: unknown) => T | null): T[] =>
  Array.isArray(v) ? v.map(parse).filter((x): x is T => x !== null) : [];

/** Turn whatever was stored into valid AppData, or null if it isn't ours. */
export function parseData(raw: unknown): AppData | null {
  if (!isObj(raw) || raw.version !== 1) return null;
  return {
    version: 1,
    tasks: list(raw.tasks, parseTask),
    baseline: list(raw.baseline, parseBaseline),
    history: list(raw.history, parseHistory).slice(-MAX_HISTORY),
    canvasCheckedOn: isISODate(raw.canvasCheckedOn) ? raw.canvasCheckedOn : null,
    isSample: raw.isSample === true,
  };
}

export function parseStored(json: string | null): AppData | null {
  if (!json) return null;
  try {
    return parseData(JSON.parse(json));
  } catch {
    return null;
  }
}

/** Stored data, or null if there is none (first visit) or it can't be read. */
export function loadData(): AppData | null {
  try {
    return parseStored(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

/** Returns false if the browser won't let us save (e.g. storage is blocked or full). */
export function saveData(data: AppData): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function removeData(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* nothing to remove */
  }
}
