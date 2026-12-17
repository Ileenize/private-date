import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:5173',
    trace: 'retain-on-failure',
    launchOptions: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE }
      : {},
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 1000 } },
    },
    {
      name: 'mobile-320',
      use: {
        ...devices['iPhone SE'],
        browserName: 'chromium',
        viewport: { width: 320, height: 700 },
      },
    },
  ],
  webServer: [
    {
      command: 'node server/index.js',
      url: 'http://127.0.0.1:3001/api/health',
      env: { DATABASE_PATH: ':memory:', HOST: '127.0.0.1', PORT: '3001' },
      reuseExistingServer: false,
    },
    {
      command: 'npm run dev:client',
      url: 'http://127.0.0.1:5173',
      env: { VITE_STORAGE_MODE: 'server' },
      reuseExistingServer: false,
    },
    {
      command: 'npm run dev:client -- --port 5174',
      url: 'http://127.0.0.1:5174',
      env: { VITE_STORAGE_MODE: 'url' },
      reuseExistingServer: false,
    },
  ],
});
