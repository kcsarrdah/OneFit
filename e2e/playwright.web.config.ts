import { defineConfig } from '@playwright/test';

/**
 * E2E for the web app (web/, the Muscle Explorer) against the real Go API.
 * The API is built into .tmp/ and run from there, so its SQLite file
 * (onefit.db) is a throwaway one and never backend/onefit.db. No Firebase
 * key is needed: the anatomy routes are public.
 */
const API_PORT = Number(process.env.E2E_API_PORT ?? 3099);
const WEB_PORT = Number(process.env.E2E_WEB_PORT ?? 4199);
// Reuse an existing web/dist with E2E_SKIP_BUILD=1.
const build = process.env.E2E_SKIP_BUILD ? '' : 'npm run build && ';

export default defineConfig({
  testDir: './web',
  // The 3D viewer renders in software (SwiftShader) on CI runners: slow, not broken.
  timeout: 90_000,
  expect: { timeout: 15_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never', outputFolder: 'playwright-report/web' }]] : 'list',
  outputDir: 'test-results/web',
  use: {
    baseURL: `http://localhost:${WEB_PORT}`,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'web-desktop', use: { browserName: 'chromium', viewport: { width: 1440, height: 900 } } },
    { name: 'web-phone', use: { browserName: 'chromium', viewport: { width: 375, height: 812 } } },
  ],
  webServer: [
    {
      command: `mkdir -p .tmp/api && cd ../backend && go build -o ../e2e/.tmp/api/onefit-api . && cd ../e2e/.tmp/api && PORT=${API_PORT} GIN_MODE=release ./onefit-api`,
      url: `http://localhost:${API_PORT}/health`,
      reuseExistingServer: !process.env.CI,
      timeout: 240_000,
    },
    {
      // `vite preview` proxies /api like the dev server (preview.proxy defaults to server.proxy).
      command: `${build}npx vite preview --port ${WEB_PORT} --strictPort`,
      cwd: '../web',
      env: { VITE_API_TARGET: `http://localhost:${API_PORT}` },
      url: `http://localhost:${WEB_PORT}`,
      reuseExistingServer: !process.env.CI,
      timeout: 240_000,
    },
  ],
});
