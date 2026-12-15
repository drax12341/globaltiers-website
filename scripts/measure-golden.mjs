import { chromium, expect } from "@playwright/test";
import { mkdir, writeFile, readdir, readFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";

const directory = process.env.GT_MEASURE_DIR || "verification/golden";
const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    window.__goldenVitals = { lcpMs: 0, cls: 0, longTasksMs: [] };
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries())
        window.__goldenVitals.lcpMs = entry.startTime;
    }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries())
        if (!entry.hadRecentInput) window.__goldenVitals.cls += entry.value;
    }).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries())
        window.__goldenVitals.longTasksMs.push(entry.duration);
    }).observe({ type: "longtask", buffered: true });
  });
  await page.goto(
    process.env.GT_MEASURE_URL || "http://127.0.0.1:4173/globaltiers-website/",
  );
  await expect(page.locator(".player-row").first()).toBeVisible({
    timeout: 20000,
  });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1000);
  const initial = await page.evaluate(() => ({
    ...window.__goldenVitals,
    canvases: document.querySelectorAll("canvas").length,
    infiniteAnimations: document
      .getAnimations()
      .filter(
        (animation) =>
          animation.playState === "running" &&
          animation.effect?.getComputedTiming().iterations === Infinity,
      ).length,
    modules: performance
      .getEntriesByType("resource")
      .filter(
        (entry) =>
          entry.name.includes("/assets/") && entry.name.endsWith(".js"),
      )
      .map((entry) => entry.name.split("/").pop()),
  }));
  const resources = () =>
    page.evaluate(() => ({
      canvases: document.querySelectorAll("canvas").length,
      openDialogs: document.querySelectorAll("dialog[open]").length,
      nodes: document.getElementsByTagName("*").length,
    }));
  const lightInventory = () =>
    page.evaluate(() => {
      const active = [...document.querySelectorAll("[data-gleam]")];
      return {
        active: active.length,
        offscreen: active.filter((element) => {
          const bounds = element.getBoundingClientRect();
          return bounds.bottom <= 0 || bounds.top >= innerHeight;
        }).length,
        running: document
          .getAnimations()
          .filter(
            (animation) =>
              animation.animationName === "golden-sheen" &&
              animation.playState === "running",
          ).length,
        runningStars: document
          .getAnimations()
          .filter(
            (animation) =>
              animation.animationName === "sky-trail" &&
              animation.playState === "running",
          ).length,
      };
    });
  const lightSamples = [{ location: "top", ...(await lightInventory()) }];
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(200);
  lightSamples.push({ location: "footer", ...(await lightInventory()) });
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(200);
  lightSamples.push({ location: "returned-top", ...(await lightInventory()) });
  for (const sample of lightSamples) {
    expect(sample.offscreen).toBe(0);
    expect(sample.active).toBeLessThanOrEqual(16);
    expect(sample.runningStars).toBeLessThanOrEqual(3);
  }
  const profileCycles = [];
  await page.locator(".player-identity").first().click();
  await expect(page.locator(".profile-still img")).toBeVisible();
  await page.locator(".profile-still img").evaluate((image) => image.decode());
  const defaultProfile = await page.evaluate(() => ({
    canvases: document.querySelectorAll("canvas").length,
    skinModuleRequested: performance
      .getEntriesByType("resource")
      .some((entry) => entry.name.includes("/assets/skinview3d-")),
  }));
  expect(defaultProfile.canvases).toBe(0);
  expect(defaultProfile.skinModuleRequested).toBe(false);
  await page.getByRole("button", { name: "Close dialog", exact: true }).click();
  for (let i = 0; i < 4; i++) {
    await page.locator(".player-identity").first().click();
    await page
      .getByRole("button", { name: "Show interactive skin", exact: true })
      .click();
    await expect(page.locator(".skin-stage canvas")).toHaveAttribute(
      "data-ready",
      "true",
      { timeout: 20000 },
    );
    await expect(page.locator(".skin-stage canvas")).toHaveAttribute(
      "data-running",
      "false",
    );
    await page
      .getByRole("button", { name: "Close dialog", exact: true })
      .click();
    await page.waitForTimeout(250);
    profileCycles.push({ cycle: i === 0 ? "warm" : i, ...(await resources()) });
  }
  const bundles = [];
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator(".player-identity").first().click();
  await page
    .getByRole("button", { name: "Show interactive skin", exact: true })
    .click();
  const mobileCanvas = page.locator(".skin-stage canvas");
  await expect(mobileCanvas).toHaveAttribute("data-ready", "true", {
    timeout: 20000,
  });
  const mobileSkinBounds = await mobileCanvas.boundingBox();
  const mobileControlsBounds = await page
    .getByRole("group", { name: "Skin animation", exact: true })
    .boundingBox();
  expect(mobileSkinBounds.y + mobileSkinBounds.height).toBeLessThanOrEqual(
    mobileControlsBounds.y,
  );
  await page.getByRole("button", { name: "Close dialog", exact: true }).click();
  for (const name of await readdir("dist/assets")) {
    const bytes = await readFile("dist/assets/" + name);
    bundles.push({ name, bytes: bytes.length, gzip: gzipSync(bytes).length });
  }
  const report = {
    capturedAt: new Date().toISOString(),
    browser: browser.version(),
    method:
      "Isolated headless Chrome; local production preview; genuine public feed and skin requests; 1440x900 DPR1. One laboratory paint sample; default cached profile checks before explicit 3D activation; four loaded idle-skin open/close cycles, first cycle warms paths. Not physical-device, GPU timestamp or long-session heap measurements.",
    initial,
    lightSamples,
    defaultProfile,
    profileCycles,
    mobileSkinControls: {
      canvas: mobileSkinBounds,
      controls: mobileControlsBounds,
      overlap: false,
    },
    bundles,
    errors,
  };
  await mkdir(directory, { recursive: true });
  await writeFile(
    `${directory}/performance.json`,
    JSON.stringify(report, null, 2),
  );
  console.log(JSON.stringify(report));
} finally {
  await browser.close();
}
