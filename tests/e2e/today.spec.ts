import { expect, test } from '@playwright/test';
import { MONDAY, openApp, selectedText, startFresh } from './helpers';

test('shows the example week on first open', async ({ page }) => {
  await openApp(page);
  await expect(page.getByText('This is an example week')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Good afternoon');
  await expect(page.getByText('Monday: 2 tasks left, about 45 min')).toBeVisible();
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '33');
});

test('suggests a time, respects my own time, and can switch back', async ({ page }) => {
  await openApp(page);
  await startFresh(page);
  await page.getByLabel('Subject').selectOption('English');
  await page.getByLabel('What exactly?').fill('Read pages 40–55');
  await expect(page.getByText('Suggested 30 min, about 2 min a page for 16 pages.')).toBeVisible();
  await expect(page.getByLabel('Minutes')).toHaveValue('30');

  await page.getByLabel('Minutes').fill('50');
  await expect(page.getByText('Using your time (50 min). We suggested 30 min.')).toBeVisible();
  await page.getByLabel('What exactly?').fill('Read pages 40–60');
  await expect(page.getByLabel('Minutes')).toHaveValue('50'); // my time is kept

  await page.getByRole('button', { name: /Use \d+ min/ }).click();
  await expect(page.getByLabel('Minutes')).toHaveValue('40');
});

test('learns from past focus times', async ({ page }) => {
  await openApp(page);
  await page.getByLabel('What exactly?').fill('Worksheet 6.1');
  await expect(page.getByText('Suggested 40 min, based on your last 2 similar Math tasks.')).toBeVisible();
});

test('nudges when a task is vague', async ({ page }) => {
  await openApp(page);
  await page.getByLabel('What exactly?').fill('homework');
  await expect(page.getByText('“homework” is easy to skip. What exactly?')).toBeVisible();
  await page.getByLabel('What exactly?').fill('Science ch. 4 flashcards');
  await expect(page.getByText('is easy to skip')).toBeHidden();
});

test('add, complete, delete with undo, and it all survives a reload', async ({ page }) => {
  await openApp(page);
  await startFresh(page);
  await page.getByLabel('What exactly?').fill('Worksheet 5.2, problems 1–20');
  await page.getByRole('button', { name: 'Add to my list' }).click();
  await expect(page.getByLabel('What exactly?')).toHaveValue('');
  await expect(page.getByLabel('What exactly?')).toBeFocused();

  const done = page.getByRole('checkbox', { name: /Worksheet 5\.2/ });
  await expect(done).toBeVisible();
  await expect(page.getByText('Monday: 1 task left, about 30 min')).toBeVisible();
  await done.check();
  await expect(page.getByText('100% done. Nice work!')).toBeVisible();

  await page.reload();
  await expect(page.getByRole('checkbox', { name: /Worksheet 5\.2/ })).toBeChecked();

  await page.getByRole('button', { name: /Delete Worksheet 5\.2/ }).click();
  await expect(page.getByText('Add your first task below.')).toBeVisible();
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByRole('checkbox', { name: /Worksheet 5\.2/ })).toBeVisible();
});

test('a task for another day is confirmed but not shown today', async ({ page }) => {
  await openApp(page);
  await startFresh(page);
  await page.getByRole('combobox', { name: 'Day' }).selectOption({ label: 'Tomorrow (Tuesday)' });
  await page.getByLabel('What exactly?').fill('Spanish vocab quiz');
  await page.getByRole('button', { name: 'Add to my list' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Added “Spanish vocab quiz” to Tomorrow’s list.' })).toBeVisible();
  await expect(page.getByText('Add your first task below.')).toBeVisible();
});

test('"Checked Canvas today?" resets the next day', async ({ page }) => {
  await openApp(page);
  const canvas = page.getByRole('checkbox', { name: /Checked Canvas today/ });
  await canvas.check();
  await page.reload();
  await expect(canvas).toBeChecked();
  await page.clock.setFixedTime(new Date('2026-12-15T08:00:00'));
  await page.reload();
  await expect(canvas).not.toBeChecked();
});

test('unfinished tasks from earlier days can be moved to today', async ({ page }) => {
  await openApp(page); // creates the sample week on Monday
  await page.clock.setFixedTime(new Date('2026-12-16T09:00:00')); // Wednesday
  await page.reload();
  const earlier = page.getByRole('region', { name: 'Still to do from earlier' });
  await expect(earlier.getByText('Worksheet 5.2, problems 1–20')).toBeVisible();
  await expect(earlier.getByText(/planned for Monday/).first()).toBeVisible();
  await earlier.getByRole('button', { name: 'Move to today' }).first().click();
  await expect(page.getByText(/Wednesday: 2 tasks left/)).toBeVisible();
});

test('the ▶ button opens Focus on that task', async ({ page }) => {
  await openApp(page);
  await page.getByRole('button', { name: 'Focus on Ch. 4 vocab flashcards on Quizlet' }).click();
  await expect(page).toHaveURL(/#focus$/);
  expect(await selectedText(page, 'Working on')).toBe('Science: Ch. 4 vocab flashcards on Quizlet');
});

test('never contacts another website', async ({ page, baseURL }) => {
  const outside: string[] = [];
  page.on('request', (r) => {
    if (!r.url().startsWith(baseURL!) && !r.url().startsWith('data:')) outside.push(r.url());
  });
  await openApp(page, MONDAY);
  await page.getByLabel('What exactly?').fill('Read chapter 3');
  await page.getByRole('button', { name: 'Add to my list' }).click();
  for (const tab of ['Week', 'Focus', 'Calm', 'Learn']) await page.getByRole('link', { name: tab }).click();
  expect(outside).toEqual([]);
});
