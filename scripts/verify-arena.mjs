import { chromium, expect } from "@playwright/test";
import { mkdir, writeFile, readdir, readFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";
const url = process.argv[2] || "http://127.0.0.1:4173/globaltiers-website/",
  out = process.argv[3] || "verification/arena";
await mkdir(out, { recursive: true });
const browser = await chromium.launch({
  executablePath:
    process.env.PLAYWRIGHT_CHROME_PATH ||
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
    deviceScaleFactor: 1,
  }),
  errors = [],
  failed = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
page.on("requestfailed", (r) => {
  if (r.failure()?.errorText !== "net::ERR_ABORTED")
    failed.push({ url: r.url(), error: r.failure()?.errorText });
});
const inventory = () =>
  page.locator("canvas").evaluateAll((cs) =>
    cs.map((c) => ({
      class: c.className,
      running: c.dataset.running,
      views: Number(c.dataset.views || 0),
      frames: Number(c.dataset.frames || 0),
      calls: Number(c.dataset.drawCalls || 0),
      textures: Number(c.dataset.textures || 0),
      width: c.width,
      height: c.height,
    })),
  );
async function sample() {
  return page.evaluate(async () => {
    const intervals = [],
      longTasks = [];
    let previous = performance.now(),
      start = previous;
    const canvases = [...document.querySelectorAll("canvas")],
      before = canvases.map((c) => Number(c.dataset.frames || 0));
    const observer = new PerformanceObserver((list) =>
      longTasks.push(...list.getEntries().map((e) => e.duration)),
    );
    try {
      observer.observe({ type: "longtask", buffered: false });
    } catch {}
    await new Promise((resolve) => {
      function tick(now) {
        intervals.push(now - previous);
        previous = now;
        if (now - start < 3000) requestAnimationFrame(tick);
        else resolve();
      }
      requestAnimationFrame(tick);
    });
    observer.disconnect();
    intervals.sort((a, b) => a - b);
    return {
      windowMs: performance.now() - start,
      callbackMedianMs: intervals[Math.floor(intervals.length * 0.5)],
      callbackP95Ms: intervals[Math.floor(intervals.length * 0.95)],
      longTasks,
      renderedFrames: canvases.map(
        (c, i) => Number(c.dataset.frames || 0) - before[i],
      ),
    };
  });
}
try {
  const response = page.waitForResponse(
    (r) => r.url().endsWith("/public/rankings") && r.ok(),
  );
  await page.goto(url);
  const feed = await (await response).json();
  await expect(page.locator(".player-row").first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator(".arena-podium>canvas")).toHaveAttribute(
    "data-views",
    String(Math.min(3, feed.players.length)),
  );
  await page.waitForTimeout(500);
  await page.screenshot({ path: out + "/desktop-live.png" });
  const top = { inventory: await inventory(), sample: await sample() };
  await page.locator(".contender-1 .podium-character").click();
  await page.waitForTimeout(70);
  await page
    .locator(".arena-podium")
    .screenshot({ path: out + "/impact-live.png" });
  await page.getByRole("link", { name: "Explore rankings" }).click();
  await page.locator(".player-row").first().hover();
  await expect(page.locator(".ranking-rows>canvas")).toHaveAttribute(
    "data-views",
    "1",
  );
  await page.screenshot({ path: out + "/rankings-live.png" });
  const ranking = { inventory: await inventory(), sample: await sample() };
  await page.locator(".player-identity").first().click();
  await expect(page.locator(".profile-appearance>canvas")).toHaveAttribute(
    "data-views",
    "1",
  );
  await page.mouse.move(1, 1);
  await page.screenshot({ path: out + "/profile-live.png" });
  await page.getByRole("button", { name: "Close dialog", exact: true }).click();
  await page.getByRole("button", { name: "Testers", exact: true }).click();
  if (feed.testers?.length)
    await expect(page.locator(".tester-gallery>canvas")).toHaveAttribute(
      "data-views",
      String(Math.min(12, feed.testers.length)),
    );
  await page.screenshot({ path: out + "/testers-live.png" });
  const testers = {
    count: feed.testers?.length || 0,
    states: feed.testers?.map((t) => t.status) || [],
    inventory: await inventory(),
    sample: await sample(),
  };
  await page.getByRole("button", { name: "Close dialog", exact: true }).click();
  const cycles = [];
  for (let i = 0; i < 6; i++) {
    await page.locator(".player-identity").first().click();
    await page
      .getByRole("button", { name: "Change emote", exact: true })
      .click();
    await page
      .getByRole("button", { name: "Close dialog", exact: true })
      .click();
    await page.getByRole("button", { name: "Testers", exact: true }).click();
    await page
      .getByRole("button", { name: "Close dialog", exact: true })
      .click();
    cycles.push(
      await page.evaluate(() => ({
        nodes: document.querySelectorAll("*").length,
        canvases: document.querySelectorAll("canvas").length,
        dialogs: document.querySelectorAll("dialog[open]").length,
      })),
    );
  }
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(500);
  const offscreen = await inventory();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(url);
  await page.locator(".player-row").first().waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(700);
  await page.screenshot({ path: out + "/mobile-live.png" });
  const mobile = { inventory: await inventory(), sample: await sample() };
  const geometry = [];
  for (const width of [320, 390, 768, 1440, 2560]) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(() => document.fonts.ready);
    geometry.push({
      width,
      overflow: await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
    });
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("canvas")).toHaveCount(0);
  const reduced = {
    canvases: await page.locator("canvas").count(),
    rankings: await page.locator(".player-row").count(),
  };
  const assets = [];
  for (const name of await readdir("dist/assets")) {
    const bytes = await readFile("dist/assets/" + name);
    assets.push({ name, bytes: bytes.length, gzip: gzipSync(bytes).length });
  }
  const report = {
    url,
    headless: true,
    capturedAt: new Date().toISOString(),
    data: {
      players: feed.players.length,
      testers: feed.testers?.length || 0,
      events: feed.events.length,
      directory: feed.testerDirectory,
    },
    top,
    ranking,
    testers,
    mobile,
    cycles,
    offscreen,
    reduced,
    geometry,
    errors,
    failed,
    assets,
    limits:
      "Browser callback timing and rendered frame counters are finite headless observations, not GPU timing, physical-phone FPS, thermal or long-session certification. Audio was functionally tested but not audibly reviewed by the model.",
  };
  await writeFile(
    out + "/verification.json",
    JSON.stringify(report, null, 2) + "\n",
  );
  console.log(
    JSON.stringify({
      top: top.sample,
      mobile: mobile.sample,
      cycles,
      offscreen,
      geometry,
      errors,
      failed,
      output: out,
    }),
  );
} finally {
  await browser.close();
}
