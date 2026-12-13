import { expect, test } from '@playwright/test';
import { openTab } from '../support/app';

test.describe('Fasting', () => {
  test('start, end early after confirming, and save the fast', async ({ page }) => {
    // The fast is saved on the device; nothing is sent to an API.
    const apiCalls: string[] = [];
    page.on('request', (request) => {
      if (request.url().includes('/api/')) apiCalls.push(request.url());
    });

    await openTab(page, 'Fasting');
    await expect(page.getByText('16:8 · 16 hours fasting')).toBeVisible();

    await page.getByRole('button', { name: 'Start fast' }).click();
    await expect(page.getByRole('button', { name: 'End fast' })).toBeVisible();
    await expect(page.getByText('Started', { exact: true })).toBeVisible();

    // Ending early asks first; Cancel keeps the fast going.
    await page.getByRole('button', { name: 'End fast' }).click();
    await expect(page.getByText('End your fast?')).toBeVisible();
    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.getByText('End your fast?')).toBeHidden();
    await expect(page.getByRole('button', { name: 'End fast' })).toBeVisible();

    await page.getByRole('button', { name: 'End fast' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'End fast' }).click();

    // The finished fast takes over the screen.
    await expect(page.getByRole('heading', { name: 'Fast done' })).toBeVisible();
    await expect(page.getByText(/^Ended .* early$/)).toBeVisible();
    await page.getByLabel('Note').fill('e2e fast');
    await page.getByRole('button', { name: 'Save fast' }).click();

    await expect(page.getByRole('heading', { name: 'Fast done' })).toBeHidden();
    await expect(page.getByRole('button', { name: 'Start fast' })).toBeVisible();
    expect(apiCalls).toEqual([]);

    // It is still there after the app is opened again.
    await page.reload();
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('fasting_history') ?? '[]'));
    expect(saved).toHaveLength(1);
    expect(saved[0]).toMatchObject({ goalDurationSeconds: 16 * 3600, notes: 'e2e fast' });
  });

  test('a fast past its goal ends without asking and counts as a hit', async ({ page }) => {
    await page.clock.install();
    await openTab(page, 'Fasting');
    await page.getByRole('button', { name: 'Start fast' }).click();
    await expect(page.getByRole('button', { name: 'End fast' })).toBeVisible();

    // A running fast keeps counting past its goal until it is ended.
    await page.clock.fastForward('16:00:05');
    await expect(page.getByRole('progressbar', { name: '0:00 left · 100%' })).toBeVisible();

    await page.getByRole('button', { name: 'End fast' }).click();
    await expect(page.getByText('End your fast?')).toBeHidden();
    await expect(page.getByRole('heading', { name: 'Fast done' })).toBeVisible();
    await expect(page.getByText('Goal hit · 16h')).toBeVisible();
    await page.getByRole('button', { name: 'Discard' }).click();
    await expect(page.getByRole('button', { name: 'Start fast' })).toBeVisible();
  });
});
