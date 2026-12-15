import { test, expect, type Page } from "@playwright/test";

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
const tiers = ["HT1", "LT2", "HT3", "LT4", "HT5", "LT1", "HT2", "LT3"];
const players = Array.from({ length: 12 }, (_, i) => ({
  uuid: (i + 400).toString(16).padStart(32, "0"),
  name: `RadianceTest${i}`,
  region: i % 2 ? "NA" : "EU",
  tiers: Object.fromEntries(
    modes.map((mode, j) => [
      mode,
      { tier: i ? "LT5" : tiers[j], peak: "HT1", updatedAt: 100 },
    ]),
  ),
}));
async function setup(page: Page) {
  await page.route("**/public/rankings", (route) =>
    route.fulfill({
      json: {
        players,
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
  await page.route("**/mc-heads.net/**", (route) =>
    route.fulfill({
      contentType: "image/svg+xml",
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="128"><path fill="#d5b68f" d="M16 0h32v32H16z"/><path fill="#497673" d="M8 32h48v48H8z"/><path fill="#40506d" d="M16 80h32v48H16z"/></svg>',
    }),
  );
}
const runningShine = (page: Page) =>
  page.evaluate(
    () =>
      document
        .getAnimations()
        .filter(
          (animation) =>
            (animation as CSSAnimation).animationName === "golden-sheen" &&
            animation.playState === "running",
        ).length,
  );

test("radiance: visible tier sheen is finite, cancels offscreen and does not replay on unchanged polls", async ({
  page,
}) => {
  await setup(page);
  await page.goto("./");
  const first = page.locator(".player-row").first();
  await expect(first).toBeVisible();
  await expect(first.locator(".tier")).toHaveText(tiers);
  await expect.poll(() => page.locator("[data-gleam]").count()).toBe(0);
  const placement = first.locator(".mode-placement").first();
  await placement.hover();
  await expect.poll(() => runningShine(page)).toBeGreaterThan(0);
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await expect.poll(() => first.locator("[data-gleam]").count()).toBe(0);
  await expect.poll(() => runningShine(page)).toBe(0);
  await page.mouse.move(0, 0);
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(1700);
  await expect.poll(() => runningShine(page)).toBe(0);
  await page.waitForResponse(
    (response) => response.url().endsWith("/public/rankings") && response.ok(),
  );
  expect(await runningShine(page)).toBe(0);
  await expect(first.locator(".tier")).toHaveText(tiers);
  await expect(page.locator("canvas")).toHaveCount(0);
});

test("radiance: live reduced motion and Performance mode cancel shine while tiers and profiles remain usable", async ({
  page,
}) => {
  await setup(page);
  await page.goto("./");
  const first = page.locator(".player-row").first();
  await expect(first).toBeVisible();
  await expect.poll(() => page.locator("[data-gleam]").count()).toBe(0);
  await first.locator(".mode-placement").first().hover();
  await expect.poll(() => runningShine(page)).toBeGreaterThan(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(() => runningShine(page)).toBe(0);
  await expect(page.locator("[data-gleam]")).toHaveCount(0);
  await first.locator(".player-identity").click();
  await expect(page.locator(".profile-tier-cell .tier")).toHaveText(tiers);
  await page.getByRole("button", { name: "Close dialog", exact: true }).click();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page
    .getByRole("banner")
    .getByRole("button", { name: "Visual settings", exact: true })
    .click();
  await page
    .getByRole("button", { name: /Performance \/ Effects off/ })
    .click();
  await page.getByRole("button", { name: "Close dialog", exact: true }).click();
  await first.locator(".mode-placement").first().hover();
  await expect(page.locator("html")).toHaveAttribute("data-effects", "off");
  expect(await runningShine(page)).toBe(0);
  await expect(page.locator("[data-gleam]")).toHaveCount(0);
  await expect(first.locator(".tier")).toHaveText(tiers);
});
