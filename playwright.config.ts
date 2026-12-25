import { execFileSync } from 'node:child_process';
import { defineConfig, devices } from '@playwright/test';

// Needs `npm run db:start` and `npm run build` first. Set PW_CHROMIUM to use a browser that's already installed.
// YouTube is replaced by tests/fake-youtube, so these tests never use real quota.
const secret = () => execFileSync('npx', ['supabase', 'status', '-o', 'env'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).match(/^SECRET_KEY="?([^"\n]+)/m)?.[1] ?? '';

export default defineConfig({
  testDir: 'tests/e2e',
  workers: 1,
  timeout: 30_000,
  expect: { timeout: 7_000 },
  use: { ...devices['Pixel 7'], baseURL: 'http://localhost:3000', launchOptions: { executablePath: process.env.PW_CHROMIUM } },
  webServer: [
    { command: 'node tests/fake-youtube/server.mjs', url: 'http://127.0.0.1:4010/control' },
    {
      command: 'npm start', url: 'http://localhost:3000/login', stdout: 'ignore', stderr: 'pipe',
      env: { SUPABASE_SECRET_KEY: secret(), YOUTUBE_API_URL: 'http://127.0.0.1:4010', YOUTUBE_API_KEY: 'test-key', CRON_SECRET: 'test-cron-secret' },
    },
  ],
});
