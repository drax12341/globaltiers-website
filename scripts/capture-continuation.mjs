import { chromium, expect } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";

const directory = "verification/continuation";
const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
try {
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
  await mkdir(directory, { recursive: true });
  const response = page.waitForResponse(
    (r) => r.url().endsWith("/public/rankings") && r.ok(),
  );
  await page.goto("http://127.0.0.1:4173/globaltiers-website/");
  const feed = await (await response).json();
  await expect(page.locator(".player-row").first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${directory}/desktop-live.png` });
  await page.locator(".player-identity").first().click();
  await page
    .locator(".skin-stage canvas[data-ready=true],.skin-fallback")
    .waitFor({ timeout: 20000 });
  const download = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Download player profile card", exact: true })
    .click();
  await (await download).saveAs(`${directory}/profile-card-live.png`);
  await page.getByRole("button", { name: "Close dialog", exact: true }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${directory}/mobile-live.png` });
  await page.locator(".player-identity").first().click();
  const tier = page.locator(".profile-tier-cell .tier").first();
  await tier.focus();
  await expect(page.getByRole("tooltip")).toBeVisible();
  await expect(tier).toHaveAttribute("aria-describedby", /\S+/);
  await page.screenshot({ path: `${directory}/profile-tooltip-live.png` });
  await writeFile(
    `${directory}/live-check.json`,
    JSON.stringify(
      {
        capturedAt: new Date().toISOString(),
        browser: browser.version(),
        method:
          "Unintercepted public feed and MC-Heads; local production preview. Captures contain genuine public data, not fixtures.",
        players: feed.players.length,
        events: feed.events.length,
        queues: feed.queues.length,
        errors,
        failures,
      },
      null,
      2,
    ),
  );
  console.log(
    JSON.stringify({ players: feed.players.length, errors, failures }),
  );
} finally {
  await browser.close();
}
