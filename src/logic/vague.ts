/** Task names too vague to act on ("study", "homework", "math" …). */
const VAGUE =
  /^(study|studying|homework|hw|do (my )?homework|math|science|english|history|spanish|read|reading|project|review|work|test|quiz|study for (a |the |my )?(test|quiz))$/i;

export function isVague(text: string): boolean {
  return VAGUE.test(text.trim().replace(/[.!]+$/, ''));
}
