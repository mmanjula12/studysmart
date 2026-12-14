import { categorize } from '../logic/estimate';

/** Suggested questions that fit the kind of task (from the prototype). */
const BY_CATEGORY: Record<string, string[]> = {
  'test-prep': ['Make 5 practice problems', 'Make a study plan for this test', 'Quiz me'],
  flashcards: ['Make 10 flashcards', 'Quiz me on these', 'Tips to memorize faster'],
  reading: ['Give me 3 questions to check I understood', 'How should I take notes?'],
  writing: ['Help me make an outline', 'Give me a checklist before I turn it in'],
  project: ['Break this into small steps', 'How do I start?'],
  practice: ['Give me a similar example problem', 'Make 5 practice problems'],
  notes: ['How should I organize my notes?'],
  lab: ['Help me plan the lab write-up'],
};
const DEFAULT = ['Make 5 practice problems', 'Make flashcards for this', 'Quiz me'];
const ALWAYS = ['What study method fits this task?', 'Explain it simply'];

export function suggestionChips(taskText: string | null): string[] {
  const cat = taskText ? categorize(taskText) : null;
  return [...(cat ? BY_CATEGORY[cat.id] : DEFAULT), ...ALWAYS];
}
