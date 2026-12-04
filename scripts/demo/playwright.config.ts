// Playwright config for the overview video capture (npm run demo:capture). Same throwaway app and mock mail as e2e.
import { defineConfig } from '@playwright/test';

const E2E_PORT = 18086;
const MOCK_PORT = 18788;

export default defineConfig({
  testDir: '.',
  testMatch: 'capture.spec.ts',
  workers: 1,
  timeout: 300_000,
  retries: 0,
  reporter: 'list',
  outputDir: '../../test-results/demo-pw',
  use: {
    baseURL: `http://localhost:${E2E_PORT}`,
    trace: 'off',
    colorScheme: 'light',
    locale: 'en-CA',
    launchOptions: { args: ['--no-sandbox'], executablePath: process.env.PW_CHROMIUM_PATH || undefined },
  },
  webServer: [
    { command: 'npx tsx e2e/mock-services.ts', cwd: '../..', port: MOCK_PORT, reuseExistingServer: false, env: { MOCK_PORT: String(MOCK_PORT) } },
    { command: 'npx tsx e2e/start-app.ts', cwd: '../..', url: `http://localhost:${E2E_PORT}/api/health`, reuseExistingServer: false, env: { E2E_PORT: String(E2E_PORT), MOCK_PORT: String(MOCK_PORT) } },
  ],
});
