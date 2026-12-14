import { expect, test } from '@playwright/test';
import { openApp, startFresh } from './helpers';

test('"Try it" walks through HELP with an example week', async ({ page }) => {
  await openApp(page, undefined, '#learn'); // Monday
  await startFresh(page);
  await expect(page.getByText('Say you have a math test on Thursday and a science project due Friday.')).toBeVisible();
  await page.getByRole('button', { name: 'Add the example tasks' }).click();
  await expect(page.getByRole('heading', { name: 'E · Estimate time' })).toBeVisible();

  await page.getByRole('button', { name: 'See my list' }).click();
  await expect(page.getByRole('checkbox', { name: /Project: research and notes/ })).toBeVisible();

  await page.getByRole('link', { name: 'Learn' }).click();
  // The walkthrough starts again when you come back; adding twice would duplicate, so check the week instead.
  await page.getByRole('link', { name: 'Week' }).click();
  await expect(page.getByRole('region', { name: 'Wed, Dec 16' })).toContainText('Redo missed practice problems 1–12 · 20 min');
  await expect(page.getByRole('region', { name: 'Thu, Dec 17' })).toContainText('Project: write summary');
});

test('clear all my data asks first, then deletes everything', async ({ page }) => {
  await openApp(page, undefined, '#learn');
  await page.getByRole('button', { name: 'Clear all my data' }).click();
  await expect(page.getByText('Delete everything?')).toBeVisible();
  await page.getByRole('button', { name: 'Cancel' }).click();
  await page.getByRole('link', { name: 'Today' }).click();
  await expect(page.getByText('Monday: 2 tasks left')).toBeVisible(); // nothing deleted

  await page.getByRole('link', { name: 'Learn' }).click();
  await page.getByRole('button', { name: 'Clear all my data' }).click();
  await page.getByRole('button', { name: 'Yes, delete everything' }).click();
  await expect(page.getByText('All your data has been deleted from this device.')).toBeVisible();

  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('studysmart:data')!));
  expect(stored).toMatchObject({ tasks: [], baseline: [], history: [], canvasCheckedOn: null, isSample: false });
  await page.reload();
  await page.getByRole('link', { name: 'Today' }).click();
  await expect(page.getByText('nothing on your list yet')).toBeVisible();
});

test('the example week can be brought back for a demo', async ({ page }) => {
  await openApp(page, undefined, '#learn');
  await startFresh(page);
  await page.getByRole('button', { name: /Show the example week/ }).click();
  await expect(page.getByText('This is an example week')).toBeVisible();
});
