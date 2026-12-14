import { describe, expect, it } from 'vitest';
import { isVague } from './vague';

describe('isVague', () => {
  it.each(['study', 'Homework', 'math', ' reading ', 'HW', 'study for test', 'Review.'])('"%s" is vague', (t) => {
    expect(isVague(t)).toBe(true);
  });
  it.each(['Ch. 4 vocab flashcards', 'Math worksheet 5.2', 'Study guide questions 1-10', ''])('"%s" is specific enough', (t) => {
    expect(isVague(t)).toBe(false);
  });
});
