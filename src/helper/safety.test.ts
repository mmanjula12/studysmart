import { describe, expect, it } from 'vitest';
import { needsCrisisSupport, personalInfoReason } from './safety';

describe('personalInfoReason', () => {
  it.each([
    ['email me at sam.lee@gmail.com', 'an email address'],
    ['my number is 555-123-4567', 'a phone number'],
    ['call (555) 123 4567', 'a phone number'],
    ['I live at 42 Oak Tree Lane', 'an address'],
    ['Hi, my name is Jordan Smith', 'your name'],
  ])('%s → %s', (text, reason) => {
    expect(personalInfoReason(text)).toBe(reason);
  });

  it.each(['Make 5 practice problems for worksheet 4.3, problems 1–20', 'Quiz me on chapter 12 pages 140-155', 'What is 2x + 3 = 11?'])(
    'allows ordinary schoolwork: %s',
    (text) => {
      expect(personalInfoReason(text)).toBeNull();
    },
  );
});

describe('needsCrisisSupport', () => {
  it.each(['I want to kill myself', 'sometimes I think about suicide', 'I dont want to live anymore', 'I keep hurting myself'])(
    'catches: %s',
    (text) => {
      expect(needsCrisisSupport(text)).toBe(true);
    },
  );
  it.each(['This test is killing me lol', 'Explain the causes of the war', 'I’m stressed about my essay'])('does not flag: %s', (text) => {
    expect(needsCrisisSupport(text)).toBe(false);
  });
});
