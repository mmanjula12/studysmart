import type { HelperRequest, SendOptions, StudyHelperBackend } from './backend';

const DEMO = '(Demo reply: the real study helper isn’t connected.)\n\n';

function reply(question: string, topic: string): string {
  const q = question.toLowerCase();
  if (/flashcard/.test(q))
    return `Here are 3 flashcards to start:\n1. Front: key word / Back: what it means\n2. Front: a date or name / Back: why it matters\n3. Front: a question from class / Back: the answer in your own words\nTip: say the answer out loud before you flip the card.`;
  if (/practice problem|similar example/.test(q))
    return `Here are 3 practice problems for ${topic}:\n1. A warm-up problem like the first one in your homework.\n2. One a little harder.\n3. One that mixes two ideas.\n\nAnswers (check after you try!):\n1. …\n2. …\n3. …`;
  if (/quiz/.test(q)) return `Let’s go! Question 1: In your own words, what is the main idea of ${topic}? Type your answer and I’ll tell you how you did.`;
  if (/plan|steps|start|outline/.test(q))
    return `Let’s break it down:\n1. Gather what you need (5 min)\n2. Do the easiest part first (10 min)\n3. Do the hardest part while you’re fresh (15 min)\n4. Check your work (5 min)\nTake a short break between steps 2 and 3.`;
  return `Good question! Try this: explain ${topic} out loud as if you were teaching a friend. Where you get stuck is what to review next. Want me to make practice problems or flashcards?`;
}

/** Canned replies for demos and tests. Nothing leaves the browser. */
export class MockBackend implements StudyHelperBackend {
  constructor(private delayMs = 15) {}

  async send({ messages, task }: HelperRequest, { signal, onText }: SendOptions = {}): Promise<string> {
    const question = messages[messages.length - 1]?.content ?? '';
    const full = DEMO + reply(question, task ? `“${task.text}”` : 'this topic');
    let out = '';
    for (const word of full.split(/(?<=\s)/)) {
      if (signal?.aborted) throw new DOMException('Stopped', 'AbortError');
      out += word;
      onText?.(out);
      if (this.delayMs) await new Promise((r) => setTimeout(r, this.delayMs));
    }
    return out;
  }
}
