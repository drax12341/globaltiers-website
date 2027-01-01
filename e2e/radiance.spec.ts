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

test("radiance: shine travels and loops invisibly without restarting on identical polls", async ({
  page,
}) => {
  await setup(page);
  await page.goto("./");
  const first = page.locator(".player-row").first();
  await expect(first).toBeVisible();
  await first.scrollIntoViewIfNeeded();
  await expect(first.locator(".tier")).toHaveText(tiers);
  await expect.poll(() => runningShine(page)).toBeGreaterThan(0);
  expect(await page.locator("[data-gleam]").count()).toBeLessThanOrEqual(16);
  const icon = first.locator(".placement-icon").first();
  await expect(icon).toHaveAttribute("data-gleam", "");
  const sample = (progress: number) =>
    icon.evaluate((element, progress) => {
      const animation = element
        .getAnimations({ subtree: true })
        .find((a) => (a as CSSAnimation).animationName === "golden-sheen")!;
      const duration = Number(animation.effect!.getTiming().duration);
      animation.pause();
      animation.currentTime =
        duration * (1 + progress) + Number(animation.effect!.getTiming().delay);
      const style = getComputedStyle(element, "::after");
      const result = {
        opacity: Number(style.opacity),
        transform: style.transform,
      };
      animation.play();
      return result;
    }, progress);
  const start = await sample(0);
  const middleA = await sample(0.12);
  const middleB = await sample(0.24);
  const end = await sample(0.999);
  expect(start.opacity).toBe(0);
  expect(end.opacity).toBe(0);
  expect(middleA.opacity).toBeGreaterThan(0);
  expect(middleB.opacity).toBeGreaterThan(0);
  expect(middleA.transform).not.toBe(middleB.transform);
  const animation = await icon.evaluateHandle((element) =>
    element
      .getAnimations({ subtree: true })
      .find((a) => (a as CSSAnimation).animationName === "golden-sheen")!,
  );
  const before = await animation.evaluate((a) => Number(a.currentTime));
  await page.waitForResponse(
    (response) => response.url().endsWith("/public/rankings") && response.ok(),
  );
  expect(
    await icon.evaluate(
      (element, a) => element.getAnimations({ subtree: true }).includes(a),
      animation,
    ),
  ).toBe(true);
  expect(
    await animation.evaluate((a) => Number(a.currentTime)),
  ).toBeGreaterThan(before);
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await expect(icon).not.toHaveAttribute("data-gleam");
  await expect
    .poll(() =>
      page.locator("[data-gleam]").evaluateAll(
        (elements) =>
          elements.filter((element) => {
            const r = element.getBoundingClientRect();
            return r.bottom <= 0 || r.top >= innerHeight;
          }).length,
      ),
    )
    .toBe(0);
  await page.mouse.move(0, 0);
  await page.evaluate(() => scrollTo(0, 0));
  await first.scrollIntoViewIfNeeded();
  await expect(icon).toHaveAttribute("data-gleam", "");
  await expect(first.locator(".tier")).toHaveText(tiers);
  expect(await page.locator("canvas").count()).toBeLessThanOrEqual(2);
});

test("radiance: live reduced motion and Performance mode cancel shine while tiers and profiles remain usable", async ({
  page,
}) => {
  await setup(page);
  await page.goto("./");
  const first = page.locator(".player-row").first();
  await expect(first).toBeVisible();
  await expect.poll(() => runningShine(page)).toBeGreaterThan(0);
  await first.locator(".mode-placement").first().hover();
  await expect.poll(() => runningShine(page)).toBeGreaterThan(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(() => runningShine(page)).toBe(0);
  await expect(page.locator("[data-gleam]")).toHaveCount(0);
  await first.locator(".player-identity").click();
  expect(
    (await page.locator(".profile-tier-cell .tier").allTextContents()).sort(),
  ).toEqual([...tiers].sort());
  await page.getByRole("button", { name: "Close dialog", exact: true }).click();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page
    .getByRole("banner")
    .getByRole("button", { name: "Visual settings", exact: true })
    .click();
  await page.getByRole("button", { name: /Balanced \/ Keep it calm/ }).click();
  await page.getByRole("button", { name: "Close dialog", exact: true }).click();
  await expect
    .poll(() => page.locator("[data-gleam]").count())
    .toBeGreaterThan(0);
  expect(await page.locator("[data-gleam]").count()).toBeLessThanOrEqual(4);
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

test("radiance: dialog isolation and mobile budgets keep repeating light on usable surfaces", async ({
  page,
}) => {
  await setup(page);
  await page.goto("./");
  await page.locator(".player-identity").first().click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect
    .poll(() => dialog.locator("[data-gleam]").count())
    .toBeGreaterThan(0);
  expect(
    await page
      .locator("[data-gleam]")
      .evaluateAll((elements) =>
        elements.every((element) => !!element.closest("dialog:modal")),
      ),
  ).toBe(true);
  await page.getByRole("button", { name: "Close dialog", exact: true }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(() => runningShine(page)).toBeGreaterThan(0);
  await expect
    .poll(() => page.locator("[data-gleam]").count())
    .toBeLessThanOrEqual(10);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
