/** Words for the Calm corner. Edit freely; no code changes needed. */

export interface GuidedActivity {
  title: string;
  intro: string;
  /** Each step: what to do, and seconds to count down (0 = student taps Next when ready). */
  steps: [text: string, seconds: number][];
}

export const GUIDED: Record<'ground' | 'finger' | 'stretch' | 'muscle', GuidedActivity> = {
  ground: {
    title: '5-4-3-2-1 grounding',
    intro: 'Notice your surroundings to calm a racing mind. Tap Next when you’re ready.',
    steps: [
      ['Name 5 things you can see.', 0],
      ['Name 4 things you can feel.', 0],
      ['Name 3 things you can hear.', 0],
      ['Name 2 things you can smell.', 0],
      ['Name 1 thing you can taste.', 0],
    ],
  },
  finger: {
    title: 'Finger breathing',
    intro: 'Hold up one hand. Trace up each finger as you breathe in, and down as you breathe out.',
    steps: ['Thumb', 'Pointer finger', 'Middle finger', 'Ring finger', 'Pinky'].map((f) => [
      `${f}: breathe in going up… out going down.`,
      8,
    ]),
  },
  stretch: {
    title: 'Stretch break',
    intro: 'Stand up if you can. Move slowly and gently.',
    steps: [
      ['Slowly roll your head side to side.', 20],
      ['Shrug your shoulders up to your ears, then drop them.', 15],
      ['Reach both arms up to the sky.', 15],
      ['Lean gently to the left, then to the right.', 20],
      ['Circle your wrists both ways.', 15],
      ['March in place.', 20],
    ],
  },
  muscle: {
    title: 'Squeeze and release',
    intro: 'Tense each part of your body for a few seconds, then let it go and notice the difference.',
    steps: [
      ['Squeeze your fists tight.', 5],
      ['Let go. Feel your hands relax.', 8],
      ['Lift your shoulders up to your ears.', 5],
      ['Drop them. Let them feel heavy.', 8],
      ['Scrunch up your whole face.', 5],
      ['Relax your face. Unclench your jaw.', 8],
      ['Press your feet hard into the floor.', 5],
      ['Let go. Wiggle your toes.', 8],
    ],
  },
};

export const PEP_TALKS = [
  'You don’t have to finish everything today. Just the next small step.',
  'Mistakes mean you’re learning, not failing.',
  'One grade doesn’t decide who you are.',
  'You’ve handled hard things before. You can handle this.',
  'Done is better than perfect.',
  'It’s okay to ask for help. Smart people do it all the time.',
  'Progress, not perfection.',
  'Take a breath. You’re doing better than you think.',
  'Your best today is enough.',
  'Start with 5 minutes. Starting is the hardest part.',
];

export const RESET_IDEAS = [
  'Get a glass of water.',
  'Walk to another room and back, or around the house once.',
  'Look out a window at something far away for 30 seconds.',
  'Play one favorite song and just listen.',
  'Doodle anything for 2 minutes.',
  'Tidy your desk: a clear space helps a clear head.',
  'Tell someone at home one good thing about your day.',
];
