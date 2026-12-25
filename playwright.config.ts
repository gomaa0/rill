import { defineConfig, devices } from '@playwright/test';

// Needs `npm run db:start` and `npm run build` first. Set PW_CHROMIUM to use a browser that's already installed.
export default defineConfig({
  testDir: 'tests/e2e',
  workers: 1,
  timeout: 30_000,
  expect: { timeout: 7_000 },
  use: { ...devices['Pixel 7'], baseURL: 'http://localhost:3000', launchOptions: { executablePath: process.env.PW_CHROMIUM } },
  webServer: { command: 'npm start', url: 'http://localhost:3000/login', reuseExistingServer: true },
});
