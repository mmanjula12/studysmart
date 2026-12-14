import { describe, expect, it } from 'vitest';
import type { HistoryEntry } from '../state/types';
import { categorize, keywords, rangeCount, roundTo5, suggestEstimate } from './estimate';

const h = (subject: HistoryEntry['subject'], text: string, minutes: number): HistoryEntry => ({ subject, text, minutes });

describe('roundTo5', () => {
  it('rounds to the nearest 5 and never below 5', () => {
    expect(roundTo5(37.5)).toBe(40);
    expect(roundTo5(37)).toBe(35);
    expect(roundTo5(1)).toBe(5);
    expect(roundTo5(0)).toBe(5);
  });
});

describe('keywords', () => {
  it('drops short and common words', () => {
    expect(keywords('Read the Ch. 4 vocab for my test')).toEqual(['vocab', 'test']);
  });
});

describe('categorize', () => {
  it.each([
    ['Ch. 4 vocab flashcards', 'flashcards'],
    ['Quizlet set for unit 3', 'flashcards'],
    ['Persuasive essay draft', 'writing'],
    ['Poster for history project', 'project'],
    ['Study guide for unit test', 'test-prep'],
    ['Worksheet 5.2', 'practice'],
    ['Density experiment', 'lab'],
    ['Outline chapter 6', 'notes'],
    ['Chapter 7', 'reading'],
  ])('%s → %s', (text, id) => {
    expect(categorize(text)?.id).toBe(id);
  });

  it('returns null when nothing matches', () => {
    expect(categorize('Bring permission slip')).toBeNull();
  });

  it('does not match words that only contain a keyword', () => {
    expect(categorize('Label the diagram')).toBeNull(); // not "lab"
    expect(categorize('Contest entry')).toBeNull(); // not "test"
  });
});

describe('rangeCount', () => {
  it('counts an inclusive range with a hyphen, en dash or "to"', () => {
    expect(rangeCount('pages 20-35')).toBe(16);
    expect(rangeCount('problems 1–20')).toBe(20);
    expect(rangeCount('pages 10 to 19')).toBe(10);
  });
  it('skips backwards or huge ranges and uses the next valid one', () => {
    expect(rangeCount('Worksheet 4-3 problems 1-12')).toBe(12);
    expect(rangeCount('years 1800-2020')).toBeNull();
  });
});

describe('suggestEstimate', () => {
  it('a) averages the last 5 similar tasks in the same subject', () => {
    const history = [
      h('Math', 'Worksheet 1', 100), // oldest, dropped (only last 5 count)
      h('Math', 'Worksheet 2', 30),
      h('Math', 'Worksheet 3', 35),
      h('Math', 'Worksheet 4', 40),
      h('Math', 'Worksheet 5', 40),
      h('Math', 'Worksheet 6', 45),
      h('Science', 'Worksheet 7', 5), // other subject: ignored
    ];
    const e = suggestEstimate('Math', 'Worksheet 7.1', history);
    expect(e).toEqual({ minutes: 40, reason: 'based on your last 5 similar Math tasks', source: 'history' });
  });

  it('a) matches on same category even with no shared keyword', () => {
    const e = suggestEstimate('Science', 'Quizlet unit 5', [h('Science', 'Ch. 3 vocab flashcards', 18)]);
    expect(e).toMatchObject({ minutes: 20, source: 'history', reason: 'based on a similar Science task you did before' });
  });

  it('a) ignores history from another subject', () => {
    const e = suggestEstimate('English', 'Worksheet 2', [h('Math', 'Worksheet 1', 50)]);
    expect(e.source).not.toBe('history');
  });

  it('b) about 2 minutes per page', () => {
    expect(suggestEstimate('English', 'Read pages 40–55', [])).toEqual({
      minutes: 30,
      reason: 'about 2 min a page for 16 pages',
      source: 'count',
    });
  });

  it('b) about 1.5 minutes per problem', () => {
    expect(suggestEstimate('Math', 'Problems 1-20', [])).toMatchObject({ minutes: 30, source: 'count' });
    expect(suggestEstimate('Math', 'Worksheet 5.2, #1-31', [])).toMatchObject({ minutes: 45, source: 'count' });
  });

  it('b) caps counted estimates at 2 hours', () => {
    expect(suggestEstimate('English', 'Read pages 1-150', []).minutes).toBe(120);
  });

  it('c) typical time by category', () => {
    expect(suggestEstimate('History', 'Unit 3 study guide', [])).toEqual({
      minutes: 40,
      reason: 'typical time for test prep',
      source: 'category',
    });
    expect(suggestEstimate('Science', 'Ch. 4 flashcards', []).minutes).toBe(15);
    expect(suggestEstimate('English', 'Essay intro paragraph', []).minutes).toBe(45);
  });

  it('d) defaults to 20 minutes', () => {
    expect(suggestEstimate('Other', 'Bring permission slip', [])).toEqual({
      minutes: 20,
      reason: 'a starting guess',
      source: 'default',
    });
  });
});
