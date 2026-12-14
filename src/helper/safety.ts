/**
 * Checks that run in the browser before anything is sent. They don't replace the
 * backend's own filtering; they catch the obvious cases early and kindly.
 */

const EMAIL = /[^\s@]+@[^\s@]+\.[a-z]{2,}/i;
const PHONE = /(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b/;
const STREET = /\b\d{1,5}\s+(?:[a-z]+\s){1,3}(?:street|st|avenue|ave|road|rd|drive|dr|lane|ln|court|ct|boulevard|blvd|way|place|pl)\b/i;
const NAME_INTRO = /\b(?:my name is|my full name is|i am called|i'm called)\b/i;

/** Why a message looks like it has personal details, or null if it looks fine. */
export function personalInfoReason(text: string): string | null {
  if (EMAIL.test(text)) return 'an email address';
  if (PHONE.test(text)) return 'a phone number';
  if (STREET.test(text)) return 'an address';
  if (NAME_INTRO.test(text)) return 'your name';
  return null;
}

const CRISIS =
  /\b(?:kill(?:ing)? myself|suicid\w*|want(?:ing)? to die|wanna die|end(?:ing)? my life|hurt(?:ing)? myself|self[- ]?harm\w*|cut(?:ting)? myself|don'?t want to (?:live|be alive|be here anymore))/i;

/** True if the student may be in danger: we show help right away instead of sending. */
export function needsCrisisSupport(text: string): boolean {
  return CRISIS.test(text);
}

export const CRISIS_MESSAGE =
  'I’m really glad you told me. You deserve support right now from a real person. Please tell a trusted adult (a parent, teacher or your school counselor) right away. You can also call or text 988 any time to reach the Suicide & Crisis Lifeline. If you are in danger, call 911.';
