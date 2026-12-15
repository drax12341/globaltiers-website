import { chromium, expect } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";

const directory = process.env.GT_CAPTURE_DIR || "artifacts/golden";
const url =
  process.env.GT_CAPTURE_URL || "http://127.0.0.1:5173/globaltiers-website/";
const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
try {
  await mkdir(directory, { recursive: true });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  const errors = [],
    failures = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("requestfailed", (r) =>
    failures.push({ url: r.url(), error: r.failure()?.errorText }),
  );
  const liveResponse = page.waitForResponse(
    (response) => response.url().endsWith("/public/rankings") && response.ok(),
  );
  await page.goto(url);
  const liveFeed = await (await liveResponse).json();
  await expect(page.locator(".player-row").first()).toBeVisible({
    timeout: 20000,
  });
  await page.evaluate(() => document.fonts.ready);
  await page
    .locator(".ranking-portrait img")
    .first()
    .evaluate((el) => el.decode());
  await page.screenshot({ path: `${directory}/live-desktop.png` });
  await page.screenshot({
    path: `${directory}/live-full-page.png`,
    fullPage: true,
  });
  await page.locator(".player-identity").first().click();
  await page
    .locator(".skin-stage canvas[data-ready=true],.skin-fallback")
    .waitFor({ timeout: 20000 });
  await page.screenshot({ path: `${directory}/live-profile-desktop.png` });
  const download = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Download player profile card", exact: true })
    .click();
  await (await download).saveAs(`${directory}/live-profile-card.png`);
  await page.getByRole("button", { name: "Close dialog", exact: true }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: `${directory}/live-mobile.png` });
  await page.locator(".player-identity").first().click();
  await page
    .locator(".skin-stage canvas[data-ready=true],.skin-fallback")
    .waitFor({ timeout: 20000 });
  await page.screenshot({ path: `${directory}/live-profile.png` });
  await page.getByRole("button", { name: "Close dialog", exact: true }).click();

  // REVIEW FIXTURES ONLY: demonstrate ranking density and all tier colors without
  // changing the real feed or importing invented results into the application.
  const modes = [
    "crystal",
    "sword",
    "axe",
    "mace",
    "netpot",
    "diapot",
    "uhc",
    "smp",
  ];
  const tiers = [
    "HT1",
    "LT1",
    "HT2",
    "LT2",
    "HT3",
    "LT3",
    "HT4",
    "LT4",
    "HT5",
    "LT5",
  ];
  const players = [
    "AstraTest",
    "CobaltTest",
    "EmberTest",
    "QuartzTest",
    "ObsidianTest",
    "FlintTest",
    "CopperTest",
    "JadeTest",
  ].map((name, i) => ({
    uuid: (i + 1).toString(16).padStart(32, "0"),
    name,
    region: i % 2 ? "NA" : "EU",
    tiers: Object.fromEntries(
      modes.slice(0, 8 - Math.floor(i / 2)).map((mode, j) => [
        mode,
        {
          tier: tiers[Math.min(9, i + Math.floor(j / 2))],
          peak: "HT1",
          updatedAt: 100,
        },
      ]),
    ),
  }));
  const feed = {
    players,
    events: [],
    queues: [],
    updatedAt: 100,
    sync: {
      checkedAt: 100,
      intervalSeconds: 3,
      roleCheckSeconds: 5,
      status: "ready",
    },
  };
  await page.route("**/public/rankings", (r) => r.fulfill({ json: feed }));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(url);
  await expect(page.locator(".player-row")).toHaveCount(8);
  await page.evaluate(() => document.fonts.ready);
  // Load the review-only portraits before a full rows capture, including lazy ones.
  await page.locator(".ranking-portrait img").evaluateAll(async (images) => {
    for (const image of images) image.loading = "eager";
    await Promise.all(images.map((image) => image.decode()));
  });
  await page.screenshot({ path: `${directory}/fixture-desktop.png` });
  await page
    .locator(".ranking-rows")
    .screenshot({ path: `${directory}/fixture-rows.png` });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: `${directory}/fixture-mobile.png` });
  await writeFile(
    `${directory}/capture-check.json`,
    JSON.stringify(
      {
        capturedAt: new Date().toISOString(),
        url,
        browser: browser.version(),
        liveData: {
          players: liveFeed.players.length,
          events: liveFeed.events.length,
          queues: liveFeed.queues.length,
        },
        errors,
        failures,
        labels: {
          "live-*": "Genuine unintercepted public rankings",
          "fixture-*":
            "Intercepted eight-player review fixtures; never shipped",
        },
      },
      null,
      2,
    ),
  );
  console.log(JSON.stringify({ errors, failures }));
} finally {
  await browser.close();
}
