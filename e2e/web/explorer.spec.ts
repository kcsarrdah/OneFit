import { expect, test } from '@playwright/test';

test.describe('Muscle Explorer', () => {
  test('loads the muscles from the API and opens Chest', async ({ page }) => {
    const list = page.waitForResponse((r) => r.url().endsWith('/api/anatomy/muscles') && r.ok());
    await page.goto('/');
    await list;

    await expect(page.getByRole('heading', { name: 'Muscle Explorer', level: 1 })).toBeVisible();
    const roster = page.getByRole('navigation', { name: 'Muscles' });
    await expect(roster.getByRole('button')).toHaveCount(18);
    await expect(page.getByRole('heading', { name: 'Chest', level: 2 })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'What it does' })).toBeVisible();
  });

  test('search narrows the roster and picking a muscle shows its detail', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('searchbox', { name: 'Search muscles' }).fill('ham');

    const roster = page.getByRole('navigation', { name: 'Muscles' });
    await expect(roster.getByRole('button')).toHaveCount(1);

    const detail = page.waitForResponse((r) => r.url().endsWith('/api/anatomy/muscles/hamstrings') && r.ok());
    await roster.getByRole('button', { name: /^Hamstrings/ }).click();
    await detail;
    await expect(page.getByRole('heading', { name: 'Hamstrings', level: 2 })).toBeVisible();
  });

  test('strength and flexibility sections list moves with tutorial links', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Chest', level: 2 })).toBeVisible();

    await page.getByRole('radio', { name: 'Strength' }).click();
    await expect(page.getByRole('group', { name: 'Filter by equipment' })).toBeVisible();
    await expect(page.getByRole('link', { name: /^Watch tutorial for / }).first()).toBeVisible();

    await page.getByRole('radio', { name: 'Flexibility' }).click();
    await expect(page.getByRole('link', { name: /^Watch tutorial for / }).first()).toBeVisible();
  });

  test('units switch to imperial and are remembered', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('171 cm')).toBeVisible();

    await page.getByRole('radio', { name: 'ft·lb' }).click();
    await expect(page.getByRole('radio', { name: 'ft·lb' })).toBeChecked();
    await expect(page.getByText('171 cm')).toBeHidden();

    await page.reload();
    await expect(page.getByRole('radio', { name: 'ft·lb' })).toBeChecked();
  });

  test('the 3D viewer loads without page errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/');

    await expect(page.getByText('Loading 3D viewer…')).toBeHidden({ timeout: 20_000 });
    await expect(page.locator('canvas').first()).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('without WebGL2 the 2D body map is used and is clickable', async ({ page }) => {
    await page.addInitScript(() => {
      const getContext = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, id: string, ...rest: unknown[]) {
        if (id === 'webgl2') return null;
        return (getContext as (...a: unknown[]) => unknown).call(this, id, ...rest);
      } as typeof getContext;
    });
    await page.goto('/');

    const map = page.getByRole('group', { name: 'Body diagram, front view' });
    await expect(map).toBeVisible();
    await map.getByRole('button', { name: 'Abs' }).click();
    await expect(page.getByRole('heading', { name: 'Abs', level: 2 })).toBeVisible();
    await expect(map.getByRole('button', { name: 'Abs' })).toHaveAttribute('aria-pressed', 'true');
  });
});
