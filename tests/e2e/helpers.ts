import { expect, type Page } from '@playwright/test';

/** Monday 14 Dec 2026, 4 pm. Fixing the clock makes the sample week predictable. */
export const MONDAY = new Date('2026-12-14T16:00:00');

export async function openApp(page: Page, at: Date = MONDAY, hash = '') {
  await page.clock.setFixedTime(at);
  await page.goto('/' + hash);
  await waitForFirstSave(page);
}

/** The app saves its first-load data just after it appears; wait so a quick reload can't race it. */
async function waitForFirstSave(page: Page) {
  await expect.poll(() => page.evaluate(() => localStorage.getItem('studysmart:data') !== null)).toBe(true);
}

export async function startFresh(page: Page) {
  await page.getByRole('button', { name: 'Start fresh' }).click();
}

/** Like openApp, but with a controllable clock: use page.clock.fastForward() to skip time. */
export async function openAppWithClock(page: Page, at: Date = MONDAY, hash = '') {
  await page.clock.install({ time: at });
  await page.goto('/' + hash);
  await waitForFirstSave(page);
}

/** The text of the chosen option in a dropdown. */
export async function selectedText(page: Page, name: string) {
  return page.getByRole('combobox', { name }).evaluate((el) => (el as HTMLSelectElement).selectedOptions[0]?.textContent ?? '');
}
