/**
 * The study helper is OFF unless the site is built with VITE_STUDY_HELPER set.
 * These values are fixed when the site is built, so with the flag off the chat
 * code isn't even included in the published files.
 *
 *   (not set) / off  → no Ask button at all
 *   mock             → canned demo replies, nothing leaves the browser (for demos and tests)
 *   on               → talks to VITE_STUDY_HELPER_URL (a district-approved backend)
 */
export type HelperMode = 'off' | 'mock' | 'on';

const raw = (import.meta.env.VITE_STUDY_HELPER ?? 'off').toLowerCase();
const url = import.meta.env.VITE_STUDY_HELPER_URL ?? '';

export const HELPER_MODE: HelperMode = raw === 'mock' ? 'mock' : raw === 'on' && url ? 'on' : 'off';
export const HELPER_URL = url;
export const HELPER_ENABLED = HELPER_MODE !== 'off';
