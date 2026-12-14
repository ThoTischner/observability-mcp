import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: ".",
  testMatch: /.*\.spec\.mjs$/,
  // These specs were never copied into the runner image, so they never ran
  // in CI and drifted from the UI/API (removed Products leitfaden + wizard
  // changes, Policies write endpoints now answer 403 in the demo stack,
  // virtual-server seeding). Excluded explicitly until they are rewritten,
  // so every other new spec runs automatically.
  testIgnore: ["products.spec.mjs", "rbac.spec.mjs", "virtual-server.spec.mjs"],
  timeout: 30_000,
  expect: { timeout: 5_000 },
  fullyParallel: false,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: {
    baseURL: process.env.OMCP_UI_BASE || "http://localhost:3000",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
