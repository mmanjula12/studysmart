import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { HELPER_PORT } from '../../playwright.config';
import { openApp, openAppWithClock } from './helpers';

const TABS = ['today', 'week', 'focus', 'calm', 'learn'];

async function scan(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  const summary = results.violations.map((v) => `${v.id}: ${v.help}\n  ${v.nodes.map((n) => n.target.join(' ')).join('\n  ')}`);
  expect(summary, summary.join('\n')).toEqual([]);
}

for (const scheme of ['light', 'dark'] as const) {
  test.describe(`${scheme} mode`, () => {
    test.use({ colorScheme: scheme });

    for (const tab of TABS) {
      test(`${tab} screen has no accessibility problems`, async ({ page }) => {
        await openApp(page, undefined, `#${tab}`);
        if (tab === 'today') await page.getByLabel('What exactly?').fill('homework'); // include the nudge
        if (tab === 'learn') await page.getByRole('button', { name: 'Clear all my data' }).click(); // include the confirm box
        await scan(page);
      });
    }

    test('focus timer has no accessibility problems', async ({ page }) => {
      await openAppWithClock(page, undefined, '#focus');
      await page.getByRole('button', { name: 'Start focus mode' }).click();
      await scan(page);
      await page.clock.fastForward(25 * 60_000);
      await scan(page); // break screen
    });
  });
}

test.describe('study helper', () => {
  test.use({ baseURL: `http://localhost:${HELPER_PORT}` });
  for (const scheme of ['light', 'dark'] as const) {
    test(`chat has no accessibility problems (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await openApp(page);
      await page.getByRole('button', { name: 'Ask' }).click();
      await page.getByRole('button', { name: 'Explain it simply' }).click();
      await expect(page.getByText(/Want me to make practice problems/)).toBeVisible();
      await scan(page);
    });
  }
});

test('every button, field and link is at least 44px tall on a phone', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone check');
  for (const tab of TABS) {
    await openApp(page, undefined, `#${tab}`);
    const small = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('button, select, input:not([type=checkbox]), a[href]')]
        .filter((el) => el.offsetParent !== null && !el.closest('.visually-hidden'))
        .map((el) => ({ el, r: el.getBoundingClientRect() }))
        .filter(({ r }) => r.height < 44 || r.width < 24)
        .map(({ el, r }) => `${el.tagName} "${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 40)}" ${Math.round(r.width)}×${Math.round(r.height)}`),
    );
    expect(small, `${tab}: ${small.join(', ')}`).toEqual([]);
  }
});

test('a task can be added and finished with the keyboard only', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Chromebook keyboards; phones don’t use Tab (and Safari only tabs to text fields by default)');
  await openApp(page);
  await page.getByRole('button', { name: 'Start fresh' }).click();
  await page.getByLabel('What exactly?').focus();
  await page.keyboard.type('Ch. 6 vocab flashcards');
  await page.keyboard.press('Enter');
  const box = page.getByRole('checkbox', { name: /Ch\. 6 vocab flashcards/ });
  await expect(box).toBeVisible();
  // Tab backwards from the form until we reach the task's checkbox
  await page.getByLabel('Subject').focus();
  for (let i = 0; i < 6 && !(await box.evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press('Shift+Tab');
  await expect(box).toBeFocused();
  await page.keyboard.press('Space');
  await expect(box).toBeChecked();
});
