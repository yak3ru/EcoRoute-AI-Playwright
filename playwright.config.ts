import { defineConfig, devices } from '@playwright/test';
import { config } from 'dotenv';
config({ path: ['.env.test', '.env'], quiet: true });
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  workers: 2,
  forbidOnly: true,
  timeout: 120000,
  expect: { timeout: 20000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.BASE_URL || 'https://ecorouteai.com/',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    video: process.env.RECORD_VIDEO === 'true' ? 'on' : 'retain-on-failure',
    timezoneId: 'Asia/Manila',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
