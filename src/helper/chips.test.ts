import { describe, expect, it } from 'vitest';
import { suggestionChips } from './chips';

describe('suggestionChips', () => {
  it('fits the kind of task', () => {
    expect(suggestionChips('Ch. 4 vocab flashcards')[0]).toBe('Make 10 flashcards');
    expect(suggestionChips('Unit 3 study guide')).toContain('Make a study plan for this test');
    expect(suggestionChips('Poster for project')).toContain('Break this into small steps');
  });
  it('has defaults and always offers a study method and simple explanation', () => {
    const chips = suggestionChips(null);
    expect(chips.slice(0, 3)).toEqual(['Make 5 practice problems', 'Make flashcards for this', 'Quiz me']);
    expect(chips).toContain('What study method fits this task?');
    expect(chips).toContain('Explain it simply');
  });
});
