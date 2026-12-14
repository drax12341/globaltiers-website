import { chromium } from "@playwright/test";
import { mkdir, writeFile, readdir, readFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";
const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
const page = await browser.newPage({
  viewport: { width: 1440, height: 1000 },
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
await page.addInitScript(() => {
  window.__vitals = { longTasks: [], lcp: 0, cls: 0 };
  new PerformanceObserver((list) => {
    for (const e of list.getEntries())
      window.__vitals.longTasks.push(e.duration);
  }).observe({ type: "longtask", buffered: true });
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) window.__vitals.lcp = e.startTime;
  }).observe({ type: "largest-contentful-paint", buffered: true });
  new PerformanceObserver((list) => {
    for (const e of list.getEntries())
      if (!e.hadRecentInput) window.__vitals.cls += e.value;
  }).observe({ type: "layout-shift", buffered: true });
});
const cdp = await page.context().newCDPSession(page);
await cdp.send("Performance.enable");
await page.goto("http://127.0.0.1:4173/globaltiers-website/", {
  waitUntil: "networkidle",
});
await page.evaluate(() => document.fonts.ready);
const initial = await page.evaluate(() => ({
  vitals: window.__vitals,
  navigation: performance.getEntriesByType("navigation")[0].toJSON(),
  resources: performance
    .getEntriesByType("resource")
    .filter((e) => e.name.includes("/assets/"))
    .map((e) => ({ url: e.name.split("/").pop(), transfer: e.transferSize })),
}));
await page.locator(".arena-viewport").scrollIntoViewIfNeeded();
await page.locator(".arena-canvas[data-state=ready]").waitFor();
await page.waitForTimeout(600);
const sample = () =>
  page.evaluate(
    () =>
      new Promise((resolve) => {
        const deltas = [];
        let last = 0;
        function frame(t) {
          if (last) deltas.push(t - last);
          last = t;
          if (deltas.length < 90) requestAnimationFrame(frame);
          else {
            deltas.sort((a, b) => a - b);
            resolve({
              samples: deltas.length,
              medianMs: deltas[45],
              p95Ms: deltas[85],
              maxMs: deltas[89],
            });
          }
        }
        requestAnimationFrame(frame);
      }),
  );
const full = await sample();
const graphics = await page.locator(".arena-canvas").evaluate((el) => {
  const gl = el.getContext("webgl2") || el.getContext("webgl");
  const ext = gl.getExtension("WEBGL_debug_renderer_info");
  return {
    backend: el.dataset.backend,
    environment: el.dataset.environment,
    state: el.dataset.state,
    drawCalls: Number(el.dataset.drawCalls),
    triangles: Number(el.dataset.triangles),
    drawingBuffer: [el.width, el.height],
    gpu: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "unavailable",
  };
});
await page
  .getByRole("button", { name: "Pause arena animation", exact: true })
  .click();
const paused = await sample();
await page.evaluate(() => scrollTo(0, 0));
await page.waitForTimeout(500);
const offscreen = await page
  .locator(".arena-canvas")
  .getAttribute("data-running");
const memory = await cdp.send("Performance.getMetrics");
const bundles = [];
for (const name of await readdir("dist/assets")) {
  const b = await readFile("dist/assets/" + name);
  bundles.push({ name, bytes: b.length, gzip: gzipSync(b).length });
}
const report = {
  method:
    "Isolated headless Google Chrome; local production preview; empty intercepted API; 1440x1000 DPR1; 90 warmed rAF intervals. Browser frame intervals are not GPU frame timings or real-device field vitals.",
  browser: browser.version(),
  initial,
  full,
  paused,
  graphics,
  offscreen,
  memory: memory.metrics.filter((m) =>
    [
      "JSHeapUsedSize",
      "JSHeapTotalSize",
      "Nodes",
      "LayoutCount",
      "RecalcStyleCount",
    ].includes(m.name),
  ),
  bundles,
  errors,
};
await mkdir("artifacts/flagship", { recursive: true });
await writeFile(
  "artifacts/flagship/performance.json",
  JSON.stringify(report, null, 2),
);
console.log(
  JSON.stringify({
    full,
    paused,
    graphics,
    offscreen,
    errors,
    vitals: initial.vitals,
    bundles,
  }),
);
await browser.close();
