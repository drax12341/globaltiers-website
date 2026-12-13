import { chromium, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir, writeFile } from "node:fs/promises";
const target = "https://drax12341.github.io/globaltiers-website/";
await mkdir("artifacts", { recursive: true });
const browser = await chromium.launch({
  executablePath:
    process.env.PLAYWRIGHT_CHROME_PATH ||
    (process.platform === "win32"
      ? "C:/Program Files/Google/Chrome/Application/chrome.exe"
      : undefined),
  headless: true,
});
const context = await browser.newContext({
  viewport: { width: 1440, height: 1100 },
  deviceScaleFactor: 1,
});
const page = await context.newPage();
const errors = [],
  warnings = [],
  failedRequests = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => {
  if (["warning", "error"].includes(m.type())) warnings.push(m.text());
});
page.on("requestfailed", (r) =>
  failedRequests.push({ url: r.url(), error: r.failure()?.errorText }),
);
await page.addInitScript(() => {
  window.__gtMetrics = { lcp: 0, cls: 0 };
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries())
      window.__gtMetrics.lcp = entry.startTime;
  }).observe({ type: "largest-contentful-paint", buffered: true });
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries())
      if (!entry.hadRecentInput) window.__gtMetrics.cls += entry.value;
  }).observe({ type: "layout-shift", buffered: true });
});
try {
  const response = await page.goto(target, { waitUntil: "domcontentloaded" });
  expect(response.status()).toBe(200);
  await expect(page.locator(".sync-status")).toHaveText("Discord synced", {
    timeout: 20000,
  });
  await expect(
    page.getByRole("heading", { name: "Global leaderboard", exact: true }),
  ).toBeVisible();
  expect(
    await page
      .locator("#rankings")
      .evaluate((el) => el.getBoundingClientRect().top),
  ).toBeLessThan(150);
  await expect(page.locator(".earth-canvas")).toHaveAttribute(
    "data-ready",
    "true",
  );
  await expect(page.locator(".earth-canvas")).toHaveAttribute(
    "data-running",
    "true",
  );
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator(".site-nav .brand-art")).toHaveAttribute(
    "src",
    "/globaltiers-website/brand/globaltiers.webp",
  );
  expect(
    await page
      .locator(".site-nav .brand-art")
      .evaluate((el) => el.complete && el.naturalWidth === 1024),
  ).toBe(true);
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute(
    "href",
    "/globaltiers-website/brand/globaltiers.webp",
  );
  await page.screenshot({ path: "artifacts/live-desktop.png", fullPage: true });
  const initialMetrics = await page.evaluate(() => ({
    vitals: window.__gtMetrics,
    animations: document
      .getAnimations()
      .filter((a) => a.playState === "running").length,
    assets: performance
      .getEntriesByType("resource")
      .map((e) => ({ name: e.name, bytes: e.transferSize })),
    overflow: document.documentElement.scrollWidth > innerWidth,
  }));
  expect(initialMetrics.overflow).toBe(false);
  const desktopA11y = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(desktopA11y.violations).toEqual([]);
  await page.keyboard.press("Control+k");
  await expect(
    page.getByRole("dialog", { name: "Search and commands" }),
  ).toBeVisible();
  await page
    .getByRole("textbox", { name: "Search players and commands" })
    .fill("Mace");
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("tab", { name: "Mace", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
  await page.getByRole("button", { name: "Tier board view" }).click();
  await expect(
    page.getByRole("heading", { name: "Tier 1", exact: false }),
  ).toBeVisible();
  await page.goto(target);
  await page.getByRole("button", { name: "How it works", exact: true }).click();
  await expect(
    page.getByRole("dialog", { name: "How GlobalTiers works" }),
  ).toBeVisible();
  await page.screenshot({ path: "artifacts/live-guide.png" });
  await page.keyboard.press("Escape");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(target);
  await expect(page.locator(".sync-status")).toHaveText("Discord synced");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({ path: "artifacts/live-mobile.png", fullPage: true });
  const mobileA11y = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(mobileA11y.violations).toEqual([]);
  const api = await page.request.get(
    "https://globaltiers-discord-bot.draxion0.chatgpt.site/public/rankings",
  );
  expect(api.status()).toBe(200);
  const feed = await api.json();
  expect(Array.isArray(feed.players)).toBe(true);
  expect(Array.isArray(feed.events)).toBe(true);
  expect(errors).toEqual([]);
  expect(warnings).toEqual([]);
  expect(failedRequests).toEqual([]);
  const result = {
    url: target,
    verifiedAt: new Date().toISOString(),
    http: 200,
    realPlayers: feed.players.length,
    desktopAndMobile: true,
    axeViolations: 0,
    consoleErrors: errors,
    consoleWarnings: warnings,
    failedRequests,
    initialMetrics,
  };
  await writeFile(
    "artifacts/live-verification.json",
    JSON.stringify(result, null, 2) + "\n",
  );
  console.log(
    JSON.stringify({
      published: true,
      url: target,
      desktopAndMobile: true,
      axeViolations: 0,
      consoleErrors: 0,
      consoleWarnings: 0,
      failedRequests: 0,
      metrics: initialMetrics.vitals,
      ambientAnimations: initialMetrics.animations,
    }),
  );
} finally {
  await browser.close();
}
