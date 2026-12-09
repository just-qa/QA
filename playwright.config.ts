import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;
const BASE_URL = process.env.BASE_URL ?? `http://localhost:${PORT}`;

export default defineConfig({
  testDir: './qa/tests',
  outputDir: './qa/reports/artifacts',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  timeout: 30_000,
  expect: { timeout: 5_000 },
  reporter: [
    ['list'],
    ['html', { outputFolder: 'qa/reports/html', open: 'never' }],
    ['junit', { outputFile: 'qa/reports/junit.xml' }],
    ['./qa/reporters/summary-reporter.ts'],
  ],
  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium-desktop', use: { ...devices['Desktop Chrome'] } },
    ...(process.platform === 'win32' || process.platform === 'darwin' || process.env.INCLUDE_EDGE === 'true'
      ? [{ name: 'msedge-desktop', use: { ...devices['Desktop Edge'], channel: 'msedge' as const } }]
      : []),
    { name: 'firefox-desktop', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit-desktop', use: { ...devices['Desktop Safari'] } },
    { name: 'mobile-chrome', use: { ...devices['Pixel 7'] } },
    { name: 'mobile-safari', use: { ...devices['iPhone 14'] } },
  ],
  // Starts the static site automatically unless testing a deployed BASE_URL.
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: 'npm run serve',
        url: BASE_URL,
        reuseExistingServer: !process.env.CI,
        timeout: 30_000,
      },
});
