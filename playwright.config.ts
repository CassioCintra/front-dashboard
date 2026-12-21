import { defineConfig, devices } from '@playwright/test';
import { DASHBOARD_URL, FAKE_BFF_URL } from './e2e/support/ports';

export default defineConfig({
  testDir: 'e2e',
  globalSetup: './e2e/support/global-setup.ts',
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI
    ? [['list'], ['junit', { outputFile: 'reports/e2e-junit.xml' }]]
    : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: DASHBOARD_URL,
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `vite --port ${new URL(DASHBOARD_URL).port} --strictPort`,
    url: DASHBOARD_URL,
    reuseExistingServer: false,
    env: { BFF_URL: FAKE_BFF_URL, PUBLIC_URL: DASHBOARD_URL },
  },
});
