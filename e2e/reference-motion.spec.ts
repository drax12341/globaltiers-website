import { test, expect, type Page } from "@playwright/test";

const players = [
  {
    uuid: "a".repeat(32),
    name: "MotionAlpha",
    region: "EU",
    tiers: {
      sword: { tier: "HT1", peak: "HT1", updatedAt: 100 },
      crystal: { tier: "HT2", peak: "HT1", updatedAt: 100 },
    },
  },
  {
    uuid: "b".repeat(32),
    name: "MotionBeta",
    region: "NA",
    tiers: { mace: { tier: "LT2", peak: "HT2", updatedAt: 100 } },
  },
  {
    uuid: "c".repeat(32),
    name: "MotionGamma",
    region: "EU",
    tiers: { smp: { tier: "LT3", peak: "HT3", updatedAt: 100 } },
  },
];
const feed = (value = players) => ({
  players: value,
  events: [],
  queues: [],
  updatedAt: 100,
  sync: {
    checkedAt: 100,
    intervalSeconds: 3,
    roleCheckSeconds: 5,
    status: "ready",
  },
});
async function setup(page: Page) {
  await page.route("**/public/rankings", (r) => r.fulfill({ json: feed() }));
  await page.route("**/mc-heads.net/**", (r) =>
    r.fulfill({
      contentType: "image/svg+xml",
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="128"><path fill="#d5b68f" d="M16 0h32v32H16z"/><path fill="#497673" d="M8 32h48v48H8z"/><path fill="#40506d" d="M16 80h32v48H16z"/></svg>',
    }),
  );
}
const trails = (page: Page) =>
  page.evaluate(
    () =>
      document
        .getAnimations()
        .filter(
          (a) =>
            (a as CSSAnimation).animationName === "sky-trail" &&
            a.playState === "running",
        ).length,
  );

test("reference: gamemode artwork slides visibly without selecting a mode; rows and top controls remain operable", async ({
  page,
}) => {
  await setup(page);
  await page.goto("./");
  const sword = page.getByRole("tab", { name: "Sword", exact: true });
  const content = sword.locator(".mode-tab-content"),
    art = sword.locator(".mode-tab-art");
  const before = await content.boundingBox();
  const artBefore = await art.evaluate((el) => getComputedStyle(el).transform);
  await sword.hover();
  await expect
    .poll(async () => (await content.boundingBox())!.x)
    .toBeLessThan(before!.x - 3);
  expect(await art.evaluate((el) => getComputedStyle(el).transform)).not.toBe(
    artBefore,
  );
  await expect(sword).toHaveAttribute("aria-selected", "false");
  const first = page.locator(".player-row").first();
  const border = await first.evaluate(
    (el) => getComputedStyle(el).borderTopColor,
  );
  await first.locator(".player-identity").hover();
  await expect
    .poll(() => first.evaluate((el) => getComputedStyle(el).borderTopColor))
    .not.toBe(border);
  await expect
    .poll(() =>
      first.evaluate((el) => Number(getComputedStyle(el, "::before").opacity)),
    )
    .toBeGreaterThan(0.5);
  expect(await first.evaluate((el) => getComputedStyle(el).transform)).toBe(
    "none",
  );
  await first
    .getByRole("button", { name: "Watch MotionAlpha", exact: true })
    .click();
  await expect(
    first.getByRole("button", { name: "Unwatch MotionAlpha", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  const guide = page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("button", { name: "How it works", exact: true });
  await guide.hover();
  await expect
    .poll(() =>
      guide.evaluate(
        (el) => new DOMMatrix(getComputedStyle(el, "::after").transform).a,
      ),
    )
    .toBe(1);
  await guide.click();
  await expect(
    page.getByRole("dialog", { name: "How GlobalTiers works", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".sky-trails")).toHaveAttribute(
    "data-running",
    "false",
  );
  await page.keyboard.press("Escape");
  await sword.click();
  await expect(sword).toHaveAttribute("aria-selected", "true");
  await expect(page.locator(".player-row")).toHaveCount(1);
});

test("reference: header count stays authoritative through filters and actual feed changes", async ({
  page,
}) => {
  await setup(page);
  await page.goto("./");
  await expect(
    page.getByRole("status", { name: "3 ranked players", exact: true }),
  ).toBeVisible();
  await page.getByRole("tab", { name: "Sword", exact: true }).click();
  await expect(page.locator(".player-row")).toHaveCount(1);
  await expect(
    page.getByRole("status", { name: "3 ranked players", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("searchbox", { name: "Search Minecraft players" })
    .fill("nobody");
  await expect(page.locator(".player-row")).toHaveCount(0);
  await expect(
    page.getByRole("status", { name: "3 ranked players", exact: true }),
  ).toBeVisible();
  await page.route("**/public/rankings", (r) =>
    r.fulfill({
      json: feed([
        ...players,
        { ...players[0], uuid: "d".repeat(32), name: "MotionDelta" },
      ]),
    }),
  );
  await page
    .getByRole("button", { name: "Refresh rankings", exact: true })
    .click();
  await expect(
    page.getByRole("status", { name: "4 ranked players", exact: true }),
  ).toBeVisible();
  for (const width of [320, 390, 768, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await expect(
      page.getByRole("status", { name: "4 ranked players", exact: true }),
    ).toBeVisible();
  }
});

test("reference: shooting stars move behind controls and pause offscreen, in dialogs and for motion preferences", async ({
  page,
}) => {
  await setup(page);
  await page.goto("./");
  const sky = page.locator(".sky-trails");
  await expect(sky).toHaveAttribute("data-running", "true");
  expect(await trails(page)).toBeLessThanOrEqual(3);
  const star = sky.locator("i").first();
  const sample = (progress: number) =>
    star.evaluate((el, p) => {
      const a = el
        .getAnimations()
        .find((a) => (a as CSSAnimation).animationName === "sky-trail")!;
      const timing = a.effect!.getTiming();
      a.currentTime = Number(timing.duration) * (1 + p) + Number(timing.delay);
      const style = getComputedStyle(el);
      const result = {
        opacity: Number(style.opacity),
        transform: style.transform,
      };
      return result;
    }, progress);
  const a = await sample(0.7),
    b = await sample(0.8);
  expect(a.opacity).toBeGreaterThan(0);
  expect(b.opacity).toBeGreaterThan(0);
  expect(a.transform).not.toBe(b.transform);
  expect((await sample(0.999)).opacity).toBe(0);
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await expect(sky).toHaveAttribute("data-running", "false");
  await expect.poll(() => trails(page)).toBe(0);
  await page.evaluate(() => scrollTo(0, 0));
  await expect(sky).toHaveAttribute("data-running", "true");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(sky).toHaveAttribute("data-running", "false");
  expect(await trails(page)).toBe(0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page
    .getByRole("banner")
    .getByRole("button", { name: "Visual settings", exact: true })
    .click();
  await page.getByRole("button", { name: /Balanced \/ Keep it calm/ }).click();
  await page.getByRole("button", { name: "Close dialog", exact: true }).click();
  await expect(sky).toHaveAttribute("data-quality", "calm");
  await expect.poll(() => trails(page)).toBe(1);
  await page
    .getByRole("banner")
    .getByRole("button", { name: "Visual settings", exact: true })
    .click();
  await page
    .getByRole("button", { name: /Performance \/ Effects off/ })
    .click();
  await page.getByRole("button", { name: "Close dialog", exact: true }).click();
  await expect(sky).toHaveAttribute("data-quality", "off");
  expect(await trails(page)).toBe(0);
});
