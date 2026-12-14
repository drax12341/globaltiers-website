import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./e2e",
  testIgnore: "**/cross-browser.spec.ts",
  timeout: 30000,
  expect: { timeout: 8000 },
  workers: 2,
  fullyParallel: false,
  use: {
    baseURL: "http://127.0.0.1:5173/globaltiers-website/",
    viewport: { width: 1440, height: 1000 },
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
    launchOptions: {
      executablePath:
        process.env.PLAYWRIGHT_CHROME_PATH ||
        (process.platform === "win32"
          ? "C:/Program Files/Google/Chrome/Application/chrome.exe"
          : undefined),
    },
  },
  webServer: {
    command:
      '"' +
      process.execPath +
      '" node_modules/vite/bin/vite.js --host 127.0.0.1',
    url: "http://127.0.0.1:5173/globaltiers-website/",
    reuseExistingServer: !process.env.CI,
    timeout: 30000,
  },
});
