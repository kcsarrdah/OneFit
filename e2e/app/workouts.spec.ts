import { expect, test } from '@playwright/test';
import { openSidebar, openTab, swipeUp } from '../support/app';

test.describe('Workouts: swipe to log', () => {
  test.beforeEach(async ({ page }) => {
    await openTab(page, 'Workouts');
    await expect(page.getByRole('heading', { name: "What's next?" })).toBeVisible();
    await page.getByRole('button', { name: 'Bench Press', exact: true }).click();
    await expect(page.getByText('Set 1', { exact: true })).toBeVisible();
  });

  test('a short drag springs back without logging', async ({ page }) => {
    await swipeUp(page, 'Swipe up to log', 120);
    await expect(page.getByRole('button', { name: 'Swipe up to log' })).toBeVisible();
    await expect(page.getByRole('heading', { name: /logged/ })).toBeHidden();
    await expect(page.getByText('Set 1', { exact: true })).toBeVisible();
  });

  test('logs sets with the swipe, then the workout lands in History', async ({ page }) => {
    // Nudge the numbers so the logged set is not just the defaults.
    await page.getByRole('button', { name: 'More reps' }).click();
    await expect(page.getByRole('button', { name: 'Reps 9 reps' })).toBeVisible();

    await swipeUp(page, 'Swipe up to log', 600);
    await expect(page.getByRole('heading', { name: 'Set 1 logged' })).toBeVisible();
    await expect(page.getByRole('timer')).toBeVisible();

    // Set 2 lowers the sheet back into the bar and keeps the numbers.
    await page.getByRole('button', { name: 'Set 2' }).click();
    await expect(page.getByText('Set 2', { exact: true })).toBeVisible();
    await swipeUp(page, 'Swipe up to log', 600);
    await expect(page.getByRole('heading', { name: 'Set 2 logged' })).toBeVisible();

    await page.getByRole('button', { name: 'Next exercise' }).click();
    await expect(page.getByText('2 sets this workout')).toBeVisible();
    await page.getByRole('button', { name: 'Finish' }).click();
    await expect(page.getByText('2 sets this workout')).toBeHidden();

    await openSidebar(page, 'History');
    await expect(page.getByRole('heading', { name: 'History' })).toBeVisible();
    await expect(page.getByRole('button', { name: /^Delete / })).toHaveCount(1);
    await expect(page.getByText('No workouts yet')).toBeHidden();
  });

  test('undo removes the set just logged', async ({ page }) => {
    await swipeUp(page, 'Swipe up to log', 600);
    await expect(page.getByRole('heading', { name: 'Set 1 logged' })).toBeVisible();
    await page.getByRole('button', { name: 'Undo this set' }).click();
    await expect(page.getByText('Set 1', { exact: true })).toBeVisible();
  });
});
