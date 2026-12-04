import { defineConfig } from '@playwright/test';

/**
 * E2E for the Expo app (frontend/), run against its static web export.
 * The app keeps its data on the device (AsyncStorage, which is localStorage
 * on web), so no backend is needed; the one network call (saving a fast) is
 * stubbed in the spec.
 */
const PORT = Number(process.env.E2E_APP_PORT ?? 8099);
// Reuse an existing export with E2E_SKIP_BUILD=1 (CI builds it in its own step).
const build = process.env.E2E_SKIP_BUILD ? '' : 'npx expo export -p web && ';

export default defineConfig({
  testDir: './app',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never', outputFolder: 'playwright-report/app' }]] : 'list',
  outputDir: 'test-results/app',
  use: {
    baseURL: `http://localhost:${PORT}`,
    // A phone, as CLAUDE.md asks UI to be checked at.
    viewport: { width: 375, height: 812 },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'app-chromium', use: { browserName: 'chromium' } }],
  webServer: {
    command: `${build}npx expo serve --port ${PORT}`,
    cwd: '../frontend',
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
  },
});
