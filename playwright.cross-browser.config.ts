import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  testMatch: [
    "arena.spec.ts",
    "cross-browser.spec.ts",
    "continuation.spec.ts",
    "golden-tierlist.spec.ts",
    "radiance.spec.ts",
    "reference-motion.spec.ts",
    "video-update.spec.ts",
  ],
  outputDir: "artifacts/cross-browser-results",
  timeout: 45000,
  expect: { timeout: 10000 },
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:5173/globaltiers-website/",
    viewport: { width: 1440, height: 1000 },
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "firefox", use: { browserName: "firefox" } },
    { name: "webkit", use: { browserName: "webkit" } },
  ],
  webServer: {
    command: `"${process.execPath}" node_modules/vite/bin/vite.js --host 127.0.0.1`,
    url: "http://127.0.0.1:5173/globaltiers-website/",
    reuseExistingServer: !process.env.CI,
    timeout: 30000,
  },
});
