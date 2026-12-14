/** Words shown on the focus timer. Edit freely; no code changes needed. */

export const WORK_MESSAGES = [
  'Phone face down. Just this one task.',
  'You’ve got this. One step at a time.',
  'Stuck? Write the question down and keep going.',
];

export const BREAK_MESSAGES = [
  'Break time! Stretch, get water, look outside.',
  'Not your phone! Rest your eyes for a bit.',
];

export const BREAK_IDEAS = [
  'Reach for the sky, then touch your toes. Do it 3 times.',
  'Roll your shoulders back 5 times.',
  'Breathe in for 4, hold for 4, out for 4.',
  'Get a glass of water.',
  'Look out a window at something far away.',
  'Stand up and march in place for 30 seconds.',
  'Squeeze your fists tight for 5 seconds, then let go.',
  'Say one thing you already finished today.',
];

export const pick = <T,>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];
