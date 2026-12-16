import { defineConfig } from '@playwright/test';

const PORT = 4322;
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  reporter: [['list']],
  use: { baseURL: `http://127.0.0.1:${PORT}`, trace: 'off' },
  projects: [
    { name: 'desktop-1440', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'phone-390', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
  webServer: {
    command: `npm run build && HOST=127.0.0.1 PORT=${PORT} node ./dist/server/entry.mjs`,
    url: `http://127.0.0.1:${PORT}`,
    // In-memory forum store with a fixed dev admin password; refused on Railway.
    env: { FORUM_MEMORY: '1', ADMIN_PASSWORD: 'e2e-admin-password-123' },
    reuseExistingServer: false,
    timeout: 180_000,
  },
});
