import { expect, test } from '@playwright/test';
import { openAppWithClock } from './helpers';

test('box breathing follows in, hold, out, hold and finishes', async ({ page }) => {
  await openAppWithClock(page, undefined, '#calm');
  await page.getByRole('button', { name: '1 minute' }).click();
  const label = page.getByText(/^(Breathe in|Hold|Breathe out|Well done|Ready)$/);
  await expect(label).toHaveText('Breathe in');
  await page.clock.fastForward(4_000);
  await expect(label).toHaveText('Hold');
  await page.clock.fastForward(4_000);
  await expect(label).toHaveText('Breathe out');
  await page.clock.fastForward(60_000);
  await expect(label).toHaveText('Well done');
});

test('a guided activity counts down and moves on by itself', async ({ page }) => {
  await openAppWithClock(page, undefined, '#calm');
  await page.getByRole('button', { name: 'Stretch' }).click();
  await expect(page.getByRole('heading', { name: 'Stretch break' })).toBeVisible();
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  await expect(page.getByText('Slowly roll your head side to side.')).toBeVisible();
  await expect(page.getByText('20s')).toBeVisible();
  await page.clock.fastForward(21_000);
  await expect(page.getByText('Shrug your shoulders up to your ears, then drop them.')).toBeVisible();
  await page.getByRole('button', { name: 'Stop' }).click();
  await expect(page.getByText('Ready when you are.')).toBeVisible();
});

test('grounding waits for the student to tap Next', async ({ page }) => {
  await openAppWithClock(page, undefined, '#calm');
  await page.getByRole('button', { name: '5-4-3-2-1' }).click();
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  await expect(page.getByText('Name 5 things you can see.')).toBeVisible();
  await page.clock.fastForward(60_000);
  await expect(page.getByText('Name 5 things you can see.')).toBeVisible();
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Finish' }).click();
  await expect(page.getByText('All done. Notice how you feel now.')).toBeVisible();
});

test('pep talks and support line', async ({ page }) => {
  await openAppWithClock(page, undefined, '#calm');
  await expect(page.getByText('Talk to a parent, teacher or your school counselor.')).toBeVisible();
  await page.getByRole('button', { name: 'Pep talk' }).click();
  const card = page.locator('p[aria-live]').filter({ hasText: /\w/ });
  const first = await card.textContent();
  await page.getByRole('button', { name: 'Another one' }).click();
  await expect(card).not.toHaveText(first!);
});
