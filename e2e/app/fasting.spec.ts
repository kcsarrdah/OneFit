import { expect, test } from '@playwright/test';
import { openTab } from '../support/app';

test.describe('Fasting', () => {
  test('start, end early after confirming, and save the fast', async ({ page }) => {
    // Saving posts to the API; stub it and keep what the app sent.
    const saved: unknown[] = [];
    const origins: string[] = [];
    await page.route('**/api/fasts', async (route) => {
      saved.push(route.request().postDataJSON());
      origins.push(new URL(route.request().url()).origin);
      await route.fulfill({ status: 201, json: { id: 1 } });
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
    expect(saved).toHaveLength(1);
    // A build with no API configured must not send the fast to another server.
    expect(origins).toEqual([new URL(page.url()).origin]);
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
