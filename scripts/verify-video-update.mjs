import { chromium, expect } from "@playwright/test";
import { mkdir, writeFile, readdir, readFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";

const url = process.argv[2] || "http://127.0.0.1:4173/globaltiers-website/";
const directory = process.argv[3] || "verification/video-update";
await mkdir(directory, { recursive: true });
const browser = await chromium.launch({
  executablePath:
    process.env.PLAYWRIGHT_CHROME_PATH ||
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
const page = await browser.newPage({
  viewport: { width: 1440, height: 1000 },
  deviceScaleFactor: 1,
});
const errors = [],
  failedRequests = [];
page.on("pageerror", (error) => errors.push(error.message));
page.on("requestfailed", (request) => {
  if (request.failure()?.errorText !== "net::ERR_ABORTED")
    failedRequests.push({
      url: request.url(),
      error: request.failure()?.errorText,
    });
});
const geometry = () =>
  page.evaluate(() => ({
    nodes: document.querySelectorAll("*").length,
    canvases: document.querySelectorAll("canvas").length,
    dialogs: document.querySelectorAll("dialog[open]").length,
    overflow: document.documentElement.scrollWidth > innerWidth,
  }));
const settle = () => page.waitForTimeout(250);
async function sampleFrames() {
  return page.evaluate(async () => {
    const deltas = [],
      longTasks = [];
    let last = 0;
    const observer = new PerformanceObserver((list) =>
      longTasks.push(...list.getEntries().map((e) => e.duration)),
    );
    observer.observe({ type: "longtask" });
    const started = performance.now();
    await new Promise((resolve) => {
      const frame = (now) => {
        if (last) deltas.push(now - last);
        last = now;
        if (now - started < 4000) requestAnimationFrame(frame);
        else resolve();
      };
      requestAnimationFrame(frame);
    });
    observer.disconnect();
    const ordered = [...deltas].sort((a, b) => a - b),
      duration = performance.now() - started;
    return {
      durationMs: duration,
      frameCallbacks: deltas.length,
      callbacksPerSecond: deltas.length / (duration / 1000),
      medianFrameMs: ordered[Math.floor(ordered.length * 0.5)],
      p95FrameMs: ordered[Math.floor(ordered.length * 0.95)],
      framesOver34ms: deltas.filter((n) => n > 34).length,
      longTasksMs: longTasks,
    };
  });
}
try {
  const feedResponse = page.waitForResponse(
    (r) => r.url().endsWith("/public/rankings") && r.status() === 200,
  );
  await page.goto(url);
  const feed = await (await feedResponse).json();
  await expect(
    page.locator(".sync-status:not(.connecting):not(.offline)"),
  ).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await settle();
  await page.screenshot({ path: directory + "/desktop-live.png" });
  await page
    .locator(".player-row .mode-placement:not(.untested)")
    .first()
    .hover();
  await expect(page.getByRole("tooltip")).toBeVisible();
  await expect
    .poll(() =>
      page.getByRole("tooltip").evaluate((el) => getComputedStyle(el).opacity),
    )
    .toBe("1");
  await settle();
  await page.screenshot({ path: directory + "/tier-details-live.png" });
  await page.keyboard.press("Escape");
  await page.mouse.move(10, 100);
  const desktop = await sampleFrames();
  const initial = await geometry();
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  for (let i = 0; i < 10; i++) {
    await nav.getByRole("button", { name: "Testers", exact: true }).click();
    await page
      .getByRole("dialog", { name: "GlobalTiers community" })
      .getByRole("button", { name: "Close dialog", exact: true })
      .click();
  }
  const afterCycles = await geometry();
  await nav.getByRole("button", { name: "Community", exact: true }).click();
  await settle();
  await page.screenshot({ path: directory + "/community-live.png" });
  await page.keyboard.press("Escape");
  const widths = [];
  for (const width of [320, 390, 768, 1024, 1440, 2560]) {
    await page.setViewportSize({ width, height: width < 500 ? 844 : 1000 });
    await page.evaluate(() => scrollTo(0, 0));
    await settle();
    const layout = await geometry();
    widths.push({ width, ...layout });
    if (layout.overflow) throw Error("Overflow at " + width);
    if (width === 390)
      await page.screenshot({ path: directory + "/mobile-live.png" });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  const phone = await sampleFrames();
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await settle();
  const offscreenLiveRings = await page.evaluate(
    () =>
      document
        .getAnimations()
        .filter(
          (a) => a.animationName === "live-beacon" && a.playState === "running",
        ).length,
  );
  await page.evaluate(() => scrollTo(0, 0));
  await page.getByRole("button", { name: "Performance", exact: true }).click();
  await settle();
  const performanceRunning = await page.evaluate(
    () =>
      document
        .getAnimations()
        .filter(
          (a) =>
            ["live-beacon", "sky-trail", "gold-travel"].includes(
              a.animationName,
            ) && a.playState === "running",
        ).length,
  );
  await page.getByRole("button", { name: "Performance", exact: true }).click();
  const assets = [];
  for (const name of await readdir("dist/assets"))
    if (/\.(js|css)$/.test(name)) {
      const bytes = await readFile("dist/assets/" + name);
      assets.push({
        name,
        bytes: bytes.length,
        gzipBytes: gzipSync(bytes).length,
      });
    }
  const report = {
    url,
    checkedAt: new Date().toISOString(),
    liveData: {
      players: feed.players.length,
      events: feed.events.length,
      testers: feed.testers?.length ?? null,
      queues: feed.queues.length,
      recordedTests: feed.players.reduce(
        (n, p) => n + Object.values(p.tiers).filter((t) => t.lastTest).length,
        0,
      ),
    },
    desktop,
    phone,
    initial,
    afterCycles,
    cycles: 10,
    widths,
    offscreenLiveRings,
    performanceRunning,
    assets,
    errors,
    failedRequests,
    measurementScope:
      "Headless Chrome on Windows, DPR 1. Browser animation-frame callbacks are not GPU timing or physical-phone frame rates.",
  };
  await writeFile(
    directory + "/verification.json",
    JSON.stringify(report, null, 2) + "\n",
  );
  console.log(JSON.stringify(report));
} finally {
  await browser.close();
}
