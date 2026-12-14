import { expect, test, type Page } from '@playwright/test';
import { openApp, startFresh } from './helpers';

const day = (page: Page, name: string | RegExp) => page.getByRole('region', { name });

test('shows the baseline and tasks for each day with totals', async ({ page }) => {
  await openApp(page, undefined, '#week'); // Monday 14 Dec
  await expect(page.getByRole('heading', { name: 'This week' })).toBeVisible();
  const mon = day(page, /Mon, Dec 14/);
  await expect(mon).toContainText('today');
  await expect(mon).toContainText('Piano · 30 min');
  await expect(mon).toContainText('1 h 15 min'); // piano 30 + unfinished 30 + 15
  await expect(day(page, 'Tue, Dec 15')).toContainText('Soccer practice · 1 h 30 min');
  await expect(day(page, 'Wed, Dec 16')).toContainText('History: Outline for project poster');
  await expect(day(page, 'Sat, Dec 19')).toContainText('Free day');
});

test('warns about a heavy day and the warning goes away after moving a task', async ({ page }) => {
  await openApp(page);
  await startFresh(page);
  for (const [text, min] of [['Science project: build model', '120'], ['Essay draft', '100']]) {
    await page.getByLabel('What exactly?').fill(text);
    await page.getByLabel('Minutes').fill(min);
    await page.getByRole('button', { name: 'Add to my list' }).click();
  }
  await page.getByRole('link', { name: 'Week' }).click();
  const mon = day(page, /Mon, Dec 14/);
  await expect(mon.getByText('Heavy day (3 h 40 min). Can you move a task to a lighter day?')).toBeVisible();
  await expect(page.getByText('1 heavy day')).toBeVisible();

  await page.getByRole('combobox', { name: 'Move “Essay draft” to another day' }).selectOption({ label: 'Wednesday' });
  await expect(mon.getByText('Heavy day')).toBeHidden();
  await expect(day(page, 'Wed, Dec 16')).toContainText('Essay draft');
});

test('more than 5 things in a day is also heavy', async ({ page }) => {
  await openApp(page);
  await startFresh(page);
  for (let i = 1; i <= 6; i++) {
    await page.getByLabel('What exactly?').fill(`Flashcards set ${i}`);
    await page.getByRole('button', { name: 'Add to my list' }).click();
  }
  await page.getByRole('link', { name: 'Week' }).click();
  await expect(day(page, /Mon, Dec 14/).getByText('Heavy day (6 things)')).toBeVisible();
});

test('add and remove a weekly activity', async ({ page }) => {
  await openApp(page, undefined, '#week');
  await startFresh(page);
  await page.getByLabel('Activity', { exact: true }).fill('Swim team');
  await page.getByLabel('Minutes').fill('75');
  await page.getByRole('button', { name: 'Add to baseline' }).click();
  await expect(page.getByRole('alert')).toHaveText('Pick at least one day.');

  await page.getByRole('button', { name: 'Sat', exact: true }).click();
  await page.getByRole('button', { name: 'Sun', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Sun', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Add to baseline' }).click();

  await expect(page.getByText('Sat, Sun · 1 h 15 min')).toBeVisible();
  await expect(day(page, 'Sat, Dec 19')).toContainText('Swim team · 1 h 15 min');
  await page.reload();
  await expect(day(page, 'Sun, Dec 20')).toContainText('Swim team');

  await page.getByRole('button', { name: 'Remove Swim team' }).click();
  await expect(day(page, 'Sat, Dec 19')).toContainText('Free day');
});

test('next week shows tasks planned past Sunday', async ({ page }) => {
  await openApp(page, new Date('2026-12-19T10:00:00')); // Saturday
  await startFresh(page);
  await page.getByRole('combobox', { name: 'Day' }).selectOption({ label: 'Tuesday' });
  await page.getByLabel('What exactly?').fill('Unit 4 test review');
  await page.getByRole('button', { name: 'Add to my list' }).click();
  await page.getByRole('link', { name: 'Week' }).click();
  await page.getByRole('button', { name: 'Next week' }).click();
  await expect(page.getByRole('heading', { name: 'Next week' })).toBeVisible();
  await expect(day(page, 'Tue, Dec 22')).toContainText('Unit 4 test review');
  await page.getByRole('button', { name: 'Back to this week' }).click();
  await expect(page.getByRole('heading', { name: 'This week' })).toBeVisible();
});
