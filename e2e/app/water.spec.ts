import { expect, test } from '@playwright/test';
import { openTab } from '../support/app';

test.describe('Water', () => {
  test.beforeEach(async ({ page }) => {
    await openTab(page, 'Water');
    await expect(page.getByRole('heading', { name: 'Water' })).toBeVisible();
  });

  test('logs 250 ml per tap and counts down to the goal', async ({ page }) => {
    await expect(page.getByLabel('0 millilitres today')).toBeVisible();
    await expect(page.getByText('2,000 ml to go of 2,000')).toBeVisible();

    const log = page.getByRole('button', { name: 'Log 250 millilitres' });
    await log.click();
    await log.click();

    await expect(page.getByLabel('500 millilitres today')).toBeVisible();
    await expect(page.getByText('1,500 ml to go of 2,000')).toBeVisible();
  });

  test('keeps today’s intake across a reload', async ({ page }) => {
    await page.getByRole('button', { name: 'Log 250 millilitres' }).click();
    await expect(page.getByLabel('250 millilitres today')).toBeVisible();

    // The export only serves `/`, so "reload" means opening the app again.
    await openTab(page, 'Water');
    await expect(page.getByLabel('250 millilitres today')).toBeVisible();
  });

  test('reset asks first, and Cancel keeps the intake', async ({ page }) => {
    await page.getByRole('button', { name: 'Log 250 millilitres' }).click();
    await expect(page.getByLabel('250 millilitres today')).toBeVisible();

    await page.getByRole('button', { name: 'Reset water intake' }).click();
    await expect(page.getByText('Reset water intake?')).toBeVisible();
    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.getByLabel('250 millilitres today')).toBeVisible();

    await page.getByRole('button', { name: 'Reset water intake' }).click();
    await page.getByRole('button', { name: 'Reset', exact: true }).click();
    await expect(page.getByLabel('0 millilitres today')).toBeVisible();
  });
});
