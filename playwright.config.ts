import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:3099",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command:
      "npm run build && rm -rf .next/standalone/.next/static .next/standalone/public && cp -r .next/static .next/standalone/.next/static && cp -r public .next/standalone/public && PORT=3099 HOSTNAME=127.0.0.1 MONGODB_URI=mongodb://127.0.0.1:27017/tailcheck_e2e TAILCHECK_E2E_FIXTURES=true node .next/standalone/server.js",
    url: "http://127.0.0.1:3099",
    reuseExistingServer: false,
    timeout: 120 * 1000,
  },
});
