import { existsSync } from 'node:fs';
import { defineConfig, devices } from '@playwright/test';

if (existsSync('.env.prod')) process.loadEnvFile('.env.prod');

export default defineConfig({
  testDir: 'e2e-prod',
  workers: 1,
  retries: 0,
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report-prod' }],
  ],
  use: {
    baseURL: process.env.PROD_URL ?? 'http://app.switchboard.io',
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
