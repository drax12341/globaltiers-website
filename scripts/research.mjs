import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
const root = new URL("../artifacts/research/", import.meta.url);
await mkdir(root, { recursive: true });
const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
const sites = [
  "www.igloo.inc",
  "lusion.co",
  "zentry.com",
  "kprverse.com",
  "activetheory.net",
  "bruno-simon.com",
  "labs.noomoagency.com",
  "linear.app",
  "raycast.com",
  "stripe.com",
  "vercel.com",
  "www.apple.com",
  "landonorris.com",
];
const all = [];
for (const host of sites) {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
    deviceScaleFactor: 1,
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const item = { host, errors };
  try {
    const response = await page.goto("https://" + host + "/", {
      waitUntil: "domcontentloaded",
      timeout: 45000,
    });
    item.status = response?.status();
    await page.waitForTimeout(5000);
    item.url = page.url();
    item.title = await page.title();
    item.rendering = await page.evaluate(() => ({
      body: getComputedStyle(document.body).backgroundColor,
      canvases: document.querySelectorAll("canvas").length,
      headings: [...document.querySelectorAll("h1,h2")]
        .slice(0, 8)
        .map((el) => {
          const s = getComputedStyle(el);
          return {
            text: el.textContent?.trim().slice(0, 150),
            font: s.fontFamily,
            size: s.fontSize,
            weight: s.fontWeight,
            spacing: s.letterSpacing,
            color: s.color,
          };
        }),
      animations: document
        .getAnimations()
        .slice(0, 15)
        .map((a) => ({
          type: a.constructor.name,
          timing: a.effect?.getTiming(),
        })),
      text: document.body.innerText.slice(0, 1800),
      height: document.documentElement.scrollHeight,
      resources: performance
        .getEntriesByType("resource")
        .map((e) => e.name)
        .filter((n) => /\.(woff2|glb|gltf|hdr|ktx2|mp4)(\?|$)/.test(n))
        .slice(0, 12),
    }));
    await page.screenshot({
      path: new URL(host + "-top.jpg", root).pathname.replace(/^\/(\w:)/, "$1"),
      type: "jpeg",
      quality: 80,
    });
    // Warm lazy sections, then capture settled viewport evidence, rather than a blank tall canvas.
    const height = Math.min(item.rendering.height, 7000);
    for (let y = 800; y < height; y += 900) {
      await page.evaluate((y) => scrollTo(0, y), y);
      await page.waitForTimeout(350);
    }
    await page.evaluate(() => scrollTo(0, 900));
    await page.waitForTimeout(2000);
    await page.screenshot({
      path: new URL(host + "-scroll.jpg", root).pathname.replace(
        /^\/(\w:)/,
        "$1",
      ),
      type: "jpeg",
      quality: 80,
    });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(1500);
    await page.screenshot({
      path: new URL(host + "-mobile.jpg", root).pathname.replace(
        /^\/(\w:)/,
        "$1",
      ),
      type: "jpeg",
      quality: 75,
    });
  } catch (e) {
    item.failure = e.message;
  }
  all.push(item);
  await writeFile(
    new URL("observations.json", root),
    JSON.stringify(all, null, 2),
  );
  console.log(host, item.status || item.failure, item.title || "");
  await page.close();
}
await browser.close();
