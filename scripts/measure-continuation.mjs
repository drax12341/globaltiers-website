import { chromium, expect } from "@playwright/test";
import { mkdir, writeFile, readdir, readFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";

// Review-only laboratory feed; never imported by the application.
const modes = [
  "Overall",
  "Crystal",
  "Sword",
  "Axe",
  "Mace",
  "NethPot",
  "DiaPot",
  "UHC",
  "SMP",
];
const player = {
  uuid: "a".repeat(32),
  name: "LifecycleFixture",
  region: "EU",
  tiers: { sword: { tier: "LT3", peak: "HT1", updatedAt: 100 } },
};
const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
    deviceScaleFactor: 1,
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const texture = await page.evaluate(() => {
    const surface = document.createElement("canvas");
    surface.width = surface.height = 64;
    const context = surface.getContext("2d");
    context.fillStyle = "#67827b";
    context.fillRect(0, 0, 64, 64);
    context.fillStyle = "#d8c29a";
    context.fillRect(8, 8, 8, 8);
    return surface.toDataURL("image/png").split(",")[1];
  });
  await page.route("**/public/rankings", (r) =>
    r.fulfill({
      json: {
        players: [player],
        events: [],
        queues: [],
        updatedAt: 100,
        sync: {
          checkedAt: 100,
          intervalSeconds: 3,
          roleCheckSeconds: 5,
          status: "ready",
        },
      },
    }),
  );
  await page.route("**/mc-heads.net/**", (r) =>
    r.fulfill({
      contentType: "image/png",
      body: Buffer.from(texture, "base64"),
      headers: { "Access-Control-Allow-Origin": "*" },
    }),
  );
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Performance.enable");
  await page.goto("http://127.0.0.1:4173/globaltiers-website/");
  await expect(page.locator(".player-row")).toHaveCount(1);
  await page.locator(".arena-viewport").scrollIntoViewIfNeeded();
  const canvas = page.locator(".arena-canvas");
  await expect(canvas).toHaveAttribute("data-state", "ready");
  const resources = () =>
    canvas.evaluate((el) => ({
      ...el.dataset,
      width: el.width,
      height: el.height,
    }));
  const cadence = async () => {
    // Observe actual renderer counts, published at most once per second.
    return canvas.evaluate(
      (el) =>
        new Promise((resolve, reject) => {
          const samples = [];
          const timeout = setTimeout(() => {
            observer.disconnect();
            reject(Error("Render telemetry timeout"));
          }, 12000);
          const observer = new MutationObserver(() => {
            samples.push({
              time: performance.now(),
              frames: Number(el.dataset.frames),
            });
            if (samples.length < 6) return;
            observer.disconnect();
            clearTimeout(timeout);
            const first = samples[0],
              last = samples.at(-1);
            resolve({
              frames: last.frames - first.frames,
              elapsedMs: last.time - first.time,
              rendersPerSecond:
                ((last.frames - first.frames) * 1000) /
                (last.time - first.time),
              samples,
            });
          });
          observer.observe(el, {
            attributes: true,
            attributeFilter: ["data-frames"],
          });
        }),
    );
  };
  const desktop = await cadence();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator(".arena-viewport").scrollIntoViewIfNeeded();
  const narrow = await cadence();
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.locator(".arena-viewport").scrollIntoViewIfNeeded();
  const snapshot = async (label) => {
    await cdp.send("HeapProfiler.collectGarbage");
    const metrics = (await cdp.send("Performance.getMetrics")).metrics;
    return {
      label,
      renderer: await resources(),
      dom: await page.evaluate(() => ({
        canvases: document.querySelectorAll("canvas").length,
        dialogs: document.querySelectorAll("dialog[open]").length,
      })),
      metrics: Object.fromEntries(
        metrics
          .filter((m) =>
            [
              "JSHeapUsedSize",
              "Nodes",
              "Documents",
              "JSEventListeners",
            ].includes(m.name),
          )
          .map((m) => [m.name, m.value]),
      ),
    };
  };
  const lifecycle = [];
  // Warm all model and profile paths before comparing like-for-like snapshots.
  for (let round = 0; round < 10; round++) {
    for (const mode of modes.slice(1).concat("Overall")) {
      await page.getByRole("tab", { name: mode, exact: true }).click();
      await page.locator(".arena-viewport").scrollIntoViewIfNeeded();
      await page.waitForTimeout(100);
    }
    for (let i = 0; i < 3; i++) {
      await page.locator(".player-identity").first().click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await expect(page.locator(".skin-stage canvas")).toHaveAttribute(
        "data-ready",
        "true",
      );
      await page
        .getByRole("button", { name: "Close dialog", exact: true })
        .click();
      await expect(page.getByRole("dialog")).toHaveCount(0);
    }
    await page.locator(".arena-viewport").scrollIntoViewIfNeeded();
    await page.waitForTimeout(1200);
    lifecycle.push(
      await snapshot(round === 0 ? "warmed baseline" : `cycle ${round}`),
    );
  }
  await page.waitForTimeout(10000);
  lifecycle.push(await snapshot("ten seconds idle after cycle 9"));
  await page
    .getByRole("button", { name: "Pause arena animation", exact: true })
    .click();
  const pausedBefore = await resources();
  await page.waitForTimeout(2200);
  const pausedAfter = await resources();
  await page
    .getByRole("button", { name: "Resume arena animation", exact: true })
    .click();
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(1200);
  const offscreenBefore = await resources();
  await page.waitForTimeout(2200);
  const offscreenAfter = await resources();
  const bundles = [];
  for (const name of await readdir("dist/assets")) {
    const bytes = await readFile("dist/assets/" + name);
    bundles.push({ name, bytes: bytes.length, gzip: gzipSync(bytes).length });
  }
  const report = {
    method:
      "Isolated headless Chrome, local production preview, 1440x1000 and 390x844 DPR1, intercepted one-player feed and valid generated 64x64 skin PNG fixture. Actual renderer count over five-second windows; not GPU timer queries, physical-device FPS or field vitals. Ten cycles of nine model switches and three profile opens, each awaited until the actual 3D skin canvas is ready; first cycle warms paths. Forced GC before each bounded resource sample is diagnostic, not proof of no long-session leaks.",
    browser: browser.version(),
    desktop,
    narrow,
    lifecycle,
    paused: { before: pausedBefore, after: pausedAfter },
    offscreen: { before: offscreenBefore, after: offscreenAfter },
    bundles,
    errors,
  };
  await mkdir("verification/continuation", { recursive: true });
  await writeFile(
    "verification/continuation/performance.json",
    JSON.stringify(report, null, 2),
  );
  console.log(JSON.stringify({ desktop, narrow, lifecycle, errors }));
} finally {
  await browser.close();
}
