import path from 'node:path';
import dotenv from 'dotenv';
import { defineConfig, devices } from '@playwright/test';

dotenv.config({ path: path.join(__dirname, '.env') });

export default defineConfig({
  globalSetup: './global-setup.ts',

  use: {
    baseURL:      process.env.WP_URL,
    storageState: 'auth/admin.json',
    trace:        'on',
    screenshot:   'only-on-failure',
    video:        'retain-on-failure',
    viewport:     { width: 1280, height: 720 },
  },

  retries: 0,

  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
  ],

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  testDir:          './testFiles',
  timeout:          5 * 60_000,   // 5 minutes — WooCommerce local dev is slow
  expect:           { timeout: 30_000 },
  fullyParallel:    true,
  forbidOnly:       !!process.env.CI,
  workers:          1,
});
