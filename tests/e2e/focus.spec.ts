import { expect, test } from '@playwright/test';
import { openAppWithClock, selectedText } from './helpers';

const MIN = 60_000;

test('shows each mode’s times before starting', async ({ page }) => {
  await openAppWithClock(page, undefined, '#focus');
  const preview = page.getByLabel(/minutes of focus/);
  await expect(preview).toHaveAccessibleName('25 minutes of focus, then a 5-minute break');
  await page.getByRole('button', { name: /Sprint/ }).click();
  await expect(preview).toHaveAccessibleName('15 minutes of focus, then a 3-minute break');
  await page.getByRole('button', { name: /Custom/ }).click();
  await page.getByLabel('Focus minutes').fill('40');
  await page.getByLabel('Break minutes').fill('10');
  await expect(page.getByText('40:00')).toBeVisible();
  await expect(page.getByText('10:00')).toBeVisible();
  await page.getByLabel('Focus minutes').fill('500');
  await expect(page.getByText('90:00')).toBeVisible(); // kept within limits
});

test('runs focus and break cycles, pauses, and records focus time', async ({ page }) => {
  await openAppWithClock(page);
  await page.getByRole('button', { name: 'Focus on Worksheet 5.2, problems 1–20' }).click();
  expect(await selectedText(page, 'Working on')).toBe('Math: Worksheet 5.2, problems 1–20');
  await page.getByRole('button', { name: 'Start focus mode' }).click();

  const timer = page.getByRole('dialog', { name: 'Focus timer' });
  await expect(timer).toBeVisible();
  await expect(timer.getByText('Math: Worksheet 5.2, problems 1–20')).toBeVisible();
  await expect(timer.getByRole('timer')).toHaveAccessibleName('Focus: 25:00 left');

  await page.clock.fastForward(10 * MIN);
  await expect(timer.getByRole('timer')).toHaveAccessibleName('Focus: 15:00 left');

  await timer.getByRole('button', { name: 'Pause' }).click();
  await page.clock.fastForward(5 * MIN);
  await expect(timer.getByRole('timer')).toHaveAccessibleName('Paused: 15:00 left');
  await timer.getByRole('button', { name: 'Resume' }).click();

  await page.clock.fastForward(15 * MIN);
  await expect(timer.getByRole('timer')).toHaveAccessibleName('Break: 5:00 left');
  await timer.getByRole('button', { name: 'Give me a break idea' }).click();

  await page.clock.fastForward(5 * MIN);
  await expect(timer.getByRole('timer')).toHaveAccessibleName('Focus: 25:00 left');
  await expect(timer.getByRole('button', { name: 'Give me a break idea' })).toBeHidden();

  await timer.getByRole('button', { name: 'Exit' }).click();
  await expect(timer).toBeHidden();
  await expect(page.getByText('Nice work! You focused for 25 min on “Worksheet 5.2, problems 1–20”.')).toBeVisible();

  await page.getByRole('link', { name: 'Today' }).click();
  await expect(page.getByText('Math · est. 30 min · focused 25 min')).toBeVisible();
});

test('"Done with task" completes it and future estimates learn from it', async ({ page }) => {
  await openAppWithClock(page);
  await page.getByRole('button', { name: 'Focus on Ch. 4 vocab flashcards on Quizlet' }).click();
  await page.getByRole('button', { name: /Sprint/ }).click();
  await page.getByRole('button', { name: 'Start focus mode' }).click();
  await page.clock.fastForward(15 * MIN + 3 * MIN + 10 * MIN); // one sprint, one break, 10 more minutes
  await page.getByRole('button', { name: 'Done with task' }).click();

  await expect(page).toHaveURL(/#today$/);
  await expect(page.getByRole('checkbox', { name: /Ch\. 4 vocab flashcards/ })).toBeChecked();

  // Past flashcards: the sample's 15 min and this real 25 min → average 20
  await page.getByLabel('Subject').selectOption('Science');
  await page.getByLabel('What exactly?').fill('Ch. 5 vocab flashcards');
  await expect(page.getByText('Suggested 20 min, based on your last 2 similar Science tasks.')).toBeVisible();
});

test('demo speed: a whole Pomodoro passes in 25 seconds', async ({ page }) => {
  await openAppWithClock(page, undefined, '#focus');
  await page.getByLabel('Demo speed for presenting').check();
  await page.getByRole('button', { name: 'Start focus mode' }).click();
  const timer = page.getByRole('dialog', { name: 'Focus timer' });
  await expect(timer.getByText('Demo speed')).toBeVisible();
  await page.clock.fastForward(25_000);
  // Real time keeps passing (1 s = 1 timer minute), so just check it's on a break.
  await expect(timer.getByRole('timer')).toHaveAccessibleName(/^Break: [1-5]:\d\d left$/);
});

test('focus time is kept even if the tab is closed mid-session', async ({ page }) => {
  await openAppWithClock(page);
  await page.getByRole('button', { name: 'Focus on Worksheet 5.2, problems 1–20' }).click();
  await page.getByRole('button', { name: 'Start focus mode' }).click();
  await page.clock.fastForward(12 * MIN);
  await page.reload(); // like closing the tab without pressing Exit
  await page.getByRole('link', { name: 'Today' }).click();
  await expect(page.getByText('Math · est. 30 min · focused 12 min')).toBeVisible();
});

test('Escape leaves the timer; keyboard focus never reaches the page behind it', async ({ page }) => {
  await openAppWithClock(page, undefined, '#focus');
  await page.getByRole('button', { name: 'Start focus mode' }).click();
  const timer = page.getByRole('dialog', { name: 'Focus timer' });
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press('Tab');
    // Inside the timer, or out in the browser's own toolbar (body) — never the page behind.
    const ok = await timer.evaluate((d) => d.contains(document.activeElement) || document.activeElement === document.body);
    expect(ok).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(timer).toBeHidden();
});
