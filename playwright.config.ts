import { defineConfig } from "@playwright/test";
const origin = "http://127.0.0.1:3197";
// Exercise one isolated production build, never a running development or hosted server.
export default defineConfig({
  testDir: "tests/browser",
  workers: 1,
  forbidOnly: true,
  timeout: 45000,
  reporter: "dot",
  updateSnapshots: "none",
  use: {
    baseURL: origin,
    reducedMotion: "reduce",
    viewport: { width: 1440, height: 900 },
    // Collect large traces only when diagnosing a focused failure.
    trace: process.env.PW_TRACE ? "retain-on-failure" : "off",
    screenshot: "only-on-failure",
  },
  webServer: {
    command: "node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3197",
    url: origin,
    reuseExistingServer: false,
    env: { DATABASE_URL: "postgresql://test:test@127.0.0.1:1/isolated_test" },
  },
});
