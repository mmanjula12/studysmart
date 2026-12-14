import type { Page } from '@playwright/test';

/** Monday 14 Dec 2026, 4 pm. Fixing the clock makes the sample week predictable. */
export const MONDAY = new Date('2026-12-14T16:00:00');

export async function openApp(page: Page, at: Date = MONDAY, hash = '') {
  await page.clock.setFixedTime(at);
  await page.goto('/' + hash);
}

export async function startFresh(page: Page) {
  await page.getByRole('button', { name: 'Start fresh' }).click();
}
