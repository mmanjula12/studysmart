import { expect, test } from '@playwright/test';
import { readFileSync, readdirSync } from 'node:fs';
import { HELPER_PORT } from '../../playwright.config';
import { openApp } from './helpers';

test.describe('flag off (the default build)', () => {
  test('there is no Ask button', async ({ page }) => {
    await openApp(page);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Ask' })).toHaveCount(0);
  });

  test('the chat code is not in the published files at all', () => {
    const js = readdirSync('dist/assets').filter((f) => f.endsWith('.js'));
    for (const f of js) {
      const code = readFileSync(`dist/assets/${f}`, 'utf8');
      expect(code).not.toContain('graded homework');
      expect(code).not.toContain('Study helper');
    }
  });
});

test.describe('flag on, demo backend', () => {
  test.use({ baseURL: `http://localhost:${HELPER_PORT}` });

  test('ask about the current task with a suggestion chip', async ({ page }) => {
    await openApp(page);
    await page.getByRole('button', { name: 'Ask' }).click();
    const chat = page.getByRole('dialog', { name: 'Study helper' });
    await expect(chat).toBeVisible();
    await expect(chat.getByText('Demo mode')).toBeVisible();
    await expect(chat.getByRole('combobox', { name: 'Helping with' })).toHaveValue(/.+/);

    await chat.getByRole('combobox', { name: 'Helping with' }).selectOption({ label: 'Science: Ch. 4 vocab flashcards on Quizlet' });
    await chat.getByRole('button', { name: 'Make 10 flashcards' }).click();
    await expect(chat.getByText('You: Make 10 flashcards')).toBeVisible();
    await expect(chat.getByText(/Front: key word \/ Back: what it means/)).toBeVisible();

    await chat.getByLabel('Your question').fill('Quiz me');
    await chat.getByRole('button', { name: 'Send' }).click();
    await expect(chat.getByText(/Question 1: .*Ch\. 4 vocab flashcards on Quizlet/)).toBeVisible();

    await chat.getByRole('button', { name: 'New chat' }).click();
    await expect(chat.getByText('You: Quiz me')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(chat).toBeHidden();
  });

  test('personal details are caught before sending', async ({ page }) => {
    await openApp(page);
    await page.getByRole('button', { name: 'Ask' }).click();
    const chat = page.getByRole('dialog', { name: 'Study helper' });
    await chat.getByLabel('Your question').fill('my email is sam@example.com, can you help');
    await chat.getByRole('button', { name: 'Send' }).click();
    await expect(chat.getByRole('alert')).toHaveText('It looks like that has an email address. Please leave out personal details, then try again.');
    await expect(chat.getByText('You: my email')).toHaveCount(0);
    await expect(chat.getByLabel('Your question')).toHaveValue('my email is sam@example.com, can you help');
  });

  test('a student in distress gets help right away', async ({ page }) => {
    await openApp(page);
    await page.getByRole('button', { name: 'Ask' }).click();
    const chat = page.getByRole('dialog', { name: 'Study helper' });
    await chat.getByLabel('Your question').fill('I want to hurt myself');
    await chat.getByRole('button', { name: 'Send' }).click();
    await expect(chat.getByText(/call or text 988/)).toBeVisible();
    await expect(chat.getByText(/call 911/)).toBeVisible();
    await expect(chat.getByText('Demo reply')).toHaveCount(0); // answered locally, not by the backend
  });

  test('the demo backend never contacts another website', async ({ page, baseURL }) => {
    const outside: string[] = [];
    page.on('request', (r) => {
      if (!r.url().startsWith(baseURL!) && !r.url().startsWith('data:')) outside.push(r.url());
    });
    await openApp(page);
    await page.getByRole('button', { name: 'Ask' }).click();
    await page.getByRole('button', { name: 'Explain it simply' }).click();
    await expect(page.getByText(/Want me to make practice problems or flashcards\?/)).toBeVisible();
    expect(outside).toEqual([]);
  });
});
