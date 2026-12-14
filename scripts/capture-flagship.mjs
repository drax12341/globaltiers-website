import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
await mkdir("artifacts/flagship", { recursive: true });
await mkdir("public/scene", { recursive: true });
const page = await browser.newPage({
  viewport: { width: 1440, height: 1000 },
  deviceScaleFactor: 1,
});
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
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
// Review-only fixtures intercepted in Chrome. Never imported into application source or build.
const names = [
  "AstraTest",
  "CobaltTest",
  "EmberTest",
  "QuartzTest",
  "ObsidianTest",
  "FlintTest",
  "CopperTest",
  "JadeTest",
];
const players = names.map((name, i) => ({
  uuid: (i + 1).toString(16).padStart(32, "0"),
  name,
  region: i % 3 === 0 ? "NA" : "EU",
  tiers: Object.fromEntries(
    modes.slice(0, 8 - (i % 4)).map((m, j) => [
      m,
      {
        tier: [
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
        ][(i + j) % 10],
        peak: "HT1",
        updatedAt: Date.now() - i * 60000,
      },
    ]),
  ),
}));
const feed = {
  players,
  events: players.slice(0, 4).map((p, i) => ({
    id: "review-" + i,
    uuid: p.uuid,
    name: p.name,
    region: p.region,
    mode: "sword",
    tier: p.tiers.sword.tier,
    at: Date.now() - i * 60000,
  })),
  updatedAt: Date.now(),
  sync: {
    intervalSeconds: 3,
    roleCheckSeconds: 5,
    status: "ready",
    checkedAt: Date.now(),
  },
  queues: [{ mode: "sword", region: "EU", testers: 2, waiting: 3 }],
};
await page.route("**/public/rankings", (r) => r.fulfill({ json: feed }));
await page.route("**/mc-heads.net/**", (r) =>
  r.fulfill({
    contentType: "image/svg+xml",
    headers: { "Access-Control-Allow-Origin": "*" },
    body: '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><path fill="#3b514c" d="M0 0h64v64H0z"/><path fill="#d5b68f" d="M8 16h48v40H8z"/><path fill="#202522" d="M12 24h12v8H12zm28 0h12v8H40zM24 44h16v6H24z"/></svg>',
  }),
);
await page.goto("http://127.0.0.1:5173/globaltiers-website/");
await page.locator(".arena-viewport").scrollIntoViewIfNeeded();
await page.locator(".arena-canvas[data-state=ready]").waitFor();
await page.evaluate(() => document.fonts.ready);
await page
  .getByRole("button", { name: "Pause arena animation", exact: true })
  .click();
await page.waitForTimeout(1000);
await page.locator(".arena-canvas").screenshot({
  path: "public/scene/overall-poster.png",
  omitBackground: true,
  style:
    ".arena-object-label,.arena-controls,.arena-footnote{visibility:hidden!important}",
});
for (const [mode, label] of Object.entries({
  crystal: "Crystal",
  sword: "Sword",
  axe: "Axe",
  mace: "Mace",
  netpot: "NethPot",
  diapot: "DiaPot",
  uhc: "UHC",
  smp: "SMP",
})) {
  await page.getByRole("tab", { name: label, exact: true }).click();
  await page.locator(".arena-viewport").scrollIntoViewIfNeeded();
  await page.waitForTimeout(150);
  await page.locator(".arena-canvas").screenshot({
    path: `public/scene/${mode}-poster.png`,
    omitBackground: true,
    style:
      ".arena-object-label,.arena-controls,.arena-footnote{visibility:hidden!important}",
  });
}
await page.getByRole("tab", { name: "Overall", exact: true }).click();
await page.locator(".arena-viewport").scrollIntoViewIfNeeded();
await page.screenshot({ path: "artifacts/flagship/armory.png" });
await page.evaluate(() => scrollTo(0, 0));
await page.waitForTimeout(600);
await page.screenshot({ path: "artifacts/flagship/desktop.png" });
await page.screenshot({
  path: "artifacts/flagship/desktop-full.png",
  fullPage: true,
});
await page
  .getByRole("button", { name: /AstraTest Grandmaster|AstraTest Combat/ })
  .first()
  .click();
await page.locator(".skin-stage canvas[data-ready=true]").waitFor();
await page.screenshot({ path: "artifacts/flagship/profile.png" });
await page.getByRole("button", { name: "Close dialog", exact: true }).click();
await page.getByRole("tab", { name: "Mace", exact: true }).click();
await page.locator(".arena-viewport").scrollIntoViewIfNeeded();
await page.waitForTimeout(500);
await page.screenshot({ path: "artifacts/flagship/mace.png" });
await page.getByRole("tab", { name: "Overall", exact: true }).click();
const viewports = [];
for (const width of [320, 390, 768, 1024, 1920, 2560]) {
  await page.setViewportSize({ width, height: width < 600 ? 844 : 1000 });
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(400);
  viewports.push(
    await page.evaluate(() => ({
      width: innerWidth,
      overflow: document.documentElement.scrollWidth > innerWidth,
      canvas: document
        .querySelector(".arena-canvas")
        ?.getAttribute("data-state"),
    })),
  );
  await page.screenshot({ path: `artifacts/flagship/width-${width}.png` });
}
await writeFile(
  "artifacts/flagship/capture-results.json",
  JSON.stringify({ errors, viewports }, null, 2),
);
console.log(JSON.stringify({ errors, viewports }));
await browser.close();
