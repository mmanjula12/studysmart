import type { HistoryEntry, Subject } from '../state/types';

/**
 * Suggested time for a new task. Rules, in order:
 *  a) the student's own focus time on similar past tasks (same subject, and a shared
 *     keyword or the same category), averaging up to the last 5;
 *  b) a count: about 2 min per page, or about 1.5 min per problem, for a range like "1–20";
 *  c) a typical time for the kind of task;
 *  d) 20 minutes.
 * Always rounded to 5 minutes.
 */

export type CategoryId =
  | 'flashcards'
  | 'writing'
  | 'project'
  | 'test-prep'
  | 'practice'
  | 'lab'
  | 'notes'
  | 'reading';

export interface Category {
  id: CategoryId;
  /** How the category reads in a sentence: "typical time for {label}". */
  label: string;
  minutes: number;
  pattern: RegExp;
}

/** Checked in order; the first match wins (so "Quizlet" is flashcards, not a quiz). */
export const CATEGORIES: readonly Category[] = [
  { id: 'flashcards', label: 'flashcards', minutes: 15, pattern: /flash ?cards?|vocab|quizlet|memori[sz]e/ },
  { id: 'writing', label: 'writing', minutes: 45, pattern: /essay|paragraph|\bwrit(e|ing)|draft|journal/ },
  { id: 'project', label: 'project work', minutes: 45, pattern: /project|poster|\bmodel|presentation|slides|diorama/ },
  { id: 'test-prep', label: 'test prep', minutes: 40, pattern: /\b(test|quiz|exam)|study guide|review|\bprep/ },
  { id: 'practice', label: 'practice problems', minutes: 30, pattern: /worksheet|problems?|practice|exercises?|\bmath\b/ },
  { id: 'lab', label: 'lab work', minutes: 40, pattern: /\blab\b|experiment/ },
  { id: 'notes', label: 'notes', minutes: 25, pattern: /outline|\bnotes?\b|summar/ },
  { id: 'reading', label: 'reading', minutes: 25, pattern: /\bread|chapter|\bpages?\b|\bch\b|\bpp\b/ },
];

export const DEFAULT_MINUTES = 20;
export const HISTORY_SAMPLE_SIZE = 5;
const MAX_COUNT_MINUTES = 120;
const MAX_RANGE = 200;

export type EstimateSource = 'history' | 'count' | 'category' | 'default';

export interface Estimate {
  minutes: number;
  /** Finishes the sentence "Suggested 30 min, …". */
  reason: string;
  source: EstimateSource;
}

const STOP_WORDS = new Set(['the', 'and', 'for', 'with', 'on', 'of', 'to', 'a', 'an', 'in', 'my', 'do', 'write', 'read']);

export function keywords(text: string): string[] {
  return (text.toLowerCase().match(/[a-z]+/g) ?? []).filter((w) => w.length > 2 && !STOP_WORDS.has(w));
}

export function categorize(text: string): Category | null {
  const lower = text.toLowerCase();
  return CATEGORIES.find((c) => c.pattern.test(lower)) ?? null;
}

/** Nearest 5 minutes, never less than 5. */
export function roundTo5(minutes: number): number {
  return Math.max(5, Math.round(minutes / 5) * 5);
}

function isSimilar(entry: HistoryEntry, subject: Subject, words: string[], category: Category | null): boolean {
  if (entry.subject !== subject) return false;
  if (keywords(entry.text).some((w) => words.includes(w))) return true;
  return category !== null && categorize(entry.text)?.id === category.id;
}

/** The first valid "a–b" range in the text, e.g. "pages 20–35" → 16 items. */
export function rangeCount(text: string): number | null {
  for (const m of text.matchAll(/(\d+)\s*(?:[–—-]|to)\s*(\d+)/g)) {
    const a = Number(m[1]);
    const b = Number(m[2]);
    if (b > a && b - a < MAX_RANGE) return b - a + 1;
  }
  return null;
}

export function suggestEstimate(subject: Subject, text: string, history: readonly HistoryEntry[]): Estimate {
  const words = keywords(text);
  const category = categorize(text);

  // a) the student's own past tasks
  const similar = history.filter((h) => isSimilar(h, subject, words, category)).slice(-HISTORY_SAMPLE_SIZE);
  if (similar.length) {
    const avg = similar.reduce((sum, h) => sum + h.minutes, 0) / similar.length;
    return {
      minutes: roundTo5(avg),
      reason:
        similar.length > 1
          ? `based on your last ${similar.length} similar ${subject} tasks`
          : `based on a similar ${subject} task you did before`,
      source: 'history',
    };
  }

  // b) counting pages or problems
  const lower = text.toLowerCase();
  const n = rangeCount(lower);
  if (n !== null) {
    if (/page|\bpp\b|read/.test(lower)) {
      return {
        minutes: roundTo5(Math.min(MAX_COUNT_MINUTES, n * 2)),
        reason: `about 2 min a page for ${n} pages`,
        source: 'count',
      };
    }
    if (/problem|question|#|exercise/.test(lower) || category?.id === 'practice') {
      return {
        minutes: roundTo5(Math.min(MAX_COUNT_MINUTES, n * 1.5)),
        reason: `about 1.5 min each for ${n} problems`,
        source: 'count',
      };
    }
  }

  // c) typical time for the kind of task
  if (category) {
    return { minutes: category.minutes, reason: `typical time for ${category.label}`, source: 'category' };
  }

  // d) a starting guess
  return { minutes: DEFAULT_MINUTES, reason: 'a starting guess', source: 'default' };
}
