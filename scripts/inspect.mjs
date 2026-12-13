import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
await mkdir("artifacts", { recursive: true });
const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
const page = await browser.newPage({
  viewport: { width: 1440, height: 1100 },
  deviceScaleFactor: 1,
});
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.route("**/public/rankings", (route) =>
  route.fulfill({
    json: {
      players: [],
      events: [],
      updatedAt: Date.now(),
      sync: {
        intervalSeconds: 3,
        roleCheckSeconds: 5,
        status: "ready",
        checkedAt: Date.now(),
      },
      queues: [],
    },
  }),
);
await page.goto("http://127.0.0.1:5173/globaltiers-website/");
await page.getByText("The first rank is still up for grabs.").waitFor();
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: "artifacts/desktop.png", fullPage: true });
console.log(
  JSON.stringify({
    errors,
    overflow: await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth,
    ),
    title: await page.title(),
  }),
);
await page.setViewportSize({ width: 390, height: 844 });
await page.screenshot({ path: "artifacts/mobile.png", fullPage: true });
console.log(
  "Mobile overflow:",
  await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
);
await browser.close();
