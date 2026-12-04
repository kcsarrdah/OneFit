import { expect, type Page } from '@playwright/test';

/**
 * Helpers for the Expo app specs. The export serves only `/` as a page, so
 * specs open the app at the root and move around with the tab bar, like a
 * person would.
 */

/** Opens the app and goes to a tab ("Water", "Fasting", "Workouts", ...). */
export async function openTab(page: Page, tab: string) {
  await page.goto('/');
  await page.getByRole('button', { name: tab, exact: true }).click();
}

/** Picks a screen in the glass sidebar ("Workout", "History", ...). */
export async function openSidebar(page: Page, option: string) {
  await page.getByRole('button', { name: option, exact: true }).click();
}

/** Height of the resting swipe bar (SwipeToConfirm's BAR, no safe area on web). */
const SWIPE_BAR = 104;

/**
 * Drags the swipe-to-confirm bar up by `distance` px with the mouse, in small
 * steps so the pan gesture sees a real drag, then lets go. Waits first for
 * the sheet to settle into its bar (after "Set N" it lowers from full screen).
 */
export async function swipeUp(page: Page, label: string, distance: number) {
  const bar = page.getByRole('button', { name: label });
  await expect(bar).toBeVisible();
  const viewport = page.viewportSize()!;
  await expect
    .poll(async () => Math.round((await bar.boundingBox())?.y ?? 0))
    .toBe(viewport.height - SWIPE_BAR);
  const x = viewport.width / 2;
  const y = viewport.height - 50;
  const steps = 20;
  await page.mouse.move(x, y);
  await page.mouse.down();
  for (let i = 1; i <= steps; i++) {
    await page.mouse.move(x, y - (distance * i) / steps);
  }
  await page.mouse.up();
}
