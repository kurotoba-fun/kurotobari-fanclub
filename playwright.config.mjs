import { defineConfig } from '@playwright/test';
import { captureEnabled } from './tests/e2e/capture.mjs';

const baseURL = 'http://127.0.0.1:4010/mainworld/';

export default defineConfig({
  testDir: './tests/e2e',
  outputDir: 'test-results',
  timeout: 90_000,
  expect: { timeout: 5_000 },
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: [['list'], ['html', { outputFolder: 'playwright-report', open: 'never' }]],
  use: {
    baseURL,
    browserName: 'chromium',
    trace: captureEnabled ? 'retain-on-failure' : 'off',
    screenshot: captureEnabled ? 'only-on-failure' : 'off',
    video: captureEnabled ? 'retain-on-failure' : 'off'
  },
  projects: [
    {
      name: 'desktop-1440',
      use: { viewport: { width: 1440, height: 900 } }
    },
    {
      name: 'laptop-1280',
      use: { viewport: { width: 1280, height: 720 } }
    },
    {
      name: 'iphone-se',
      use: {
        viewport: { width: 375, height: 667 },
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true
      }
    },
    {
      name: 'iphone-14',
      use: {
        viewport: { width: 390, height: 844 },
        deviceScaleFactor: 3,
        isMobile: true,
        hasTouch: true
      }
    },
    {
      name: 'android-412',
      use: {
        viewport: { width: 412, height: 915 },
        deviceScaleFactor: 2.625,
        isMobile: true,
        hasTouch: true
      }
    }
  ],
  webServer: {
    command: 'bundle exec jekyll serve --host 127.0.0.1 --port 4010 --no-watch --destination node_modules/.cache/jekyll-e2e',
    url: new URL('gallery/', baseURL).href,
    reuseExistingServer: false,
    timeout: 120_000
  }
});
