import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
const page = await browser.newPage({
  viewport: { width: 1440, height: 1000 },
  deviceScaleFactor: 1,
});
const errors = [];
const failures = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("requestfailed", (r) =>
  failures.push({ url: r.url(), error: r.failure()?.errorText }),
);
await mkdir("verification/screenshots", { recursive: true });
await page.goto("http://127.0.0.1:4173/globaltiers-website/");
await page
  .locator(".sync-status:not(.connecting):not(.offline)")
  .waitFor({ timeout: 20000 });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(1000);
await page.screenshot({ path: "verification/screenshots/desktop-live.png" });
await page.locator(".arena-viewport").scrollIntoViewIfNeeded();
await page.locator(".arena-canvas[data-state=ready]").waitFor();
await page.waitForTimeout(600);
await page.screenshot({ path: "verification/screenshots/armory-live.png" });
await page.locator(".player-identity").first().click();
await page
  .locator(".skin-stage canvas[data-ready=true],.skin-fallback")
  .waitFor({ timeout: 20000 });
await page.screenshot({ path: "verification/screenshots/profile-live.png" });
await page.keyboard.press("Escape");
await page.evaluate(() => {
  if (document.activeElement instanceof HTMLElement)
    document.activeElement.blur();
});
await page.setViewportSize({ width: 390, height: 844 });
await page.evaluate(() => scrollTo(0, 0));
await page.waitForTimeout(500);
await page.screenshot({ path: "verification/screenshots/mobile-live.png" });
await page.setViewportSize({ width: 1440, height: 1000 });
await page.setContent(
  '<body style="background:#0c0e0e;margin:0;color:#ddd;font:14px Arial;display:grid;grid-template-columns:repeat(3,1fr)">' +
    [
      "overall",
      "crystal",
      "sword",
      "axe",
      "mace",
      "netpot",
      "diapot",
      "uhc",
      "smp",
    ]
      .map(
        (m) =>
          '<div style="position:relative"><p style="position:absolute;left:15px">' +
          m +
          '</p><img width="480" height="245" src="http://127.0.0.1:4173/globaltiers-website/scene/' +
          m +
          '-poster.png"></div>',
      )
      .join(""),
);
await page.waitForTimeout(500);
await page.screenshot({ path: "verification/screenshots/armory-models.png" });
console.log(JSON.stringify({ errors, failures }));
await writeFile(
  "artifacts/flagship/live-results.json",
  JSON.stringify({ errors, failures }, null, 2),
);
await browser.close();
