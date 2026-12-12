import { defineConfig } from '@playwright/test';

/**
 * Browser verification against the static Expo web export.
 * The app is offline-first, so the webServer is a local static file server and
 * the browser has no access to a remote origin during the tests.
 */
export default defineConfig({
  testDir: './apps/mobile/e2e',
  timeout: 45_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  preserveOutput: 'always',
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:8084',
    browserName: 'chromium',
    launchOptions: {
      executablePath: '/usr/bin/chromium',
      args: ['--no-sandbox'],
    },
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'python3 -m http.server 8084 --bind 127.0.0.1 --directory apps/mobile/dist',
    url: 'http://127.0.0.1:8084',
    reuseExistingServer: !process.env.CI,
    timeout: 15_000,
  },
});
