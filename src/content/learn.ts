/** Study tips for the Learn tab (from the Ready, Set, Study presentation). */
export const TIPS = [
  { title: 'Pomodoro', text: 'Work 25 minutes, then take a 5-minute break. Stretch or get water during the break, but don’t scroll your phone.' },
  { title: 'Practice testing', text: 'Quiz yourself with flashcards or Quizlet instead of re-reading. It builds confidence before a test.' },
  { title: 'Chunk big projects', text: 'Split a project into small pieces across the week so it doesn’t hit you all at once.' },
  { title: 'Use SUCCESS time', text: 'Start the hardest homework at school, while help is nearby.' },
  { title: 'Be specific', text: '“Study” is easy to skip. “Science ch. 4 flashcards, 20 min” gets done.' },
];

export const HELP_STEPS = [
  { letter: 'H', title: 'Have a list', text: 'Write down every assignment and check Canvas daily.', tab: 'Today tab' },
  { letter: 'E', title: 'Estimate time', text: 'Give every task a time guess, so the day’s total is real.', tab: 'Today tab' },
  { letter: 'L', title: 'Lay out the week', text: 'Fit tasks around your weekly activities, and spread out heavy days.', tab: 'Week tab' },
  { letter: 'P', title: 'Pace yourself', text: 'Focus in short sprints, take real breaks, and reset when stressed.', tab: 'Focus and Calm tabs' },
] as const;
