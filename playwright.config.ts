import { defineConfig, devices } from '@playwright/test';

const PORT = 4174;
/** A second build with the study helper in demo mode (VITE_STUDY_HELPER=mock). */
export const HELPER_PORT = 4176;

/** End-to-end tests run against the built site (with its security policy), not the dev server. */
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: `http://localhost:${PORT}` },
  webServer: [
    {
      command: `npm run build && npx vite preview --port ${PORT} --strictPort`,
      url: `http://localhost:${PORT}`,
      reuseExistingServer: !process.env.CI,
    },
    {
      command: `npx vite build --outDir dist-mock && npx vite preview --outDir dist-mock --port ${HELPER_PORT} --strictPort --bypass-lock`,
      url: `http://localhost:${HELPER_PORT}`,
      env: { VITE_STUDY_HELPER: 'mock' },
      reuseExistingServer: !process.env.CI,
    },
  ],
  projects: [
    { name: 'chromebook', use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 768 } } },
    { name: 'phone-safari', use: { ...devices['iPhone 13'] } },
  ],
});
