import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  webServer: {
    // The production build, because the service worker is off under `next dev`.
    command: "pnpm build && pnpm start -p 3100",
    url: "http://localhost:3100",
    reuseExistingServer: false,
    timeout: 300_000
  },
  use: {
    baseURL: "http://localhost:3100",
    // Only the offline tests need the service worker.
    serviceWorkers: "block",
    trace: "on-first-retry"
  },
  projects: [
    { name: "mobile", use: { ...devices["Pixel 7"], viewport: { width: 393, height: 852 } } },
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 1000 } } }
  ]
});
