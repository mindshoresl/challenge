import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  outputDir: '../test-results',
  // All the tests share one database.
  workers: 1,
  reporter: 'list',
  globalSetup: './global-setup',
  globalTeardown: './global-teardown',
  use: {
    ...devices['Desktop Chrome'],
    baseURL: 'http://localhost:8081',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
});
