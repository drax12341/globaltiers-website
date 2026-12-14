import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir } from "node:fs/promises";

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
const players = Array.from({ length: 42 }, (_, i) => ({
  uuid: (i + 1).toString(16).padStart(32, "0"),
  name:
    i === 0
      ? "BrowserChallengr"
      : i === 1
        ? "BrowserOpponent"
        : `BrowserPvP${String(i).padStart(2, "0")}`,
  region: i % 2 ? "NA" : "EU",
  tiers: Object.fromEntries(
    modes.map((mode) => [
      mode,
      {
        tier: i === 0 ? "HT1" : i === 1 ? "LT1" : "LT3",
        peak: "HT1",
        updatedAt: 100,
      },
    ]),
  ),
}));
const feed = {
  players,
  events: [],
  queues: [],
  updatedAt: 100,
  sync: {
    intervalSeconds: 3,
    roleCheckSeconds: 5,
    checkedAt: 100,
    status: "ready",
  },
};

async function setup(page: Page) {
  await page.route("**/public/rankings", (route) =>
    route.fulfill({ json: feed }),
  );
  await page.route("**/mc-heads.net/**", (route) =>
    route.fulfill({
      contentType: "image/svg+xml",
      headers: { "Access-Control-Allow-Origin": "*" },
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><path fill="#d4b895" d="M0 0h64v64H0z"/></svg>',
    }),
  );
}

test("cross-browser: search, region and mode changes preserve published ranks", async ({
  page,
}) => {
  await setup(page);
  await page.goto("./");
  await expect(page.locator(".player-row")).toHaveCount(20);
  await page.getByRole("tab", { name: "Sword", exact: true }).click();
  await page.getByRole("button", { name: "NA", exact: true }).click();
  await page
    .getByRole("searchbox", { name: "Search Minecraft players" })
    .fill("BrowserOpponent");
  await expect(page.locator(".player-row")).toHaveCount(1);
  await expect(page.locator(".rank-number")).toHaveText("2");
  await expect(page.locator(".row-points")).toContainText("40");
  await expect(page).toHaveURL(/mode=sword/);
  await expect(page).toHaveURL(/region=NA/);
  await page.getByRole("tab", { name: "Sword", exact: true }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(
    page.getByRole("tab", { name: "Axe", exact: true }),
  ).toBeFocused();
});

test("cross-browser: comparison, deep-linked profiles and keyboard tabs remain usable", async ({
  page,
}) => {
  await setup(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  await page
    .getByRole("button", { name: "Compare BrowserChallengr", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Compare BrowserOpponent", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Compare (2/2)", exact: true })
    .click();
  const compare = page.getByRole("dialog", {
    name: "Compare players",
    exact: true,
  });
  await expect(compare).toContainText("BrowserChallengr");
  await expect(compare).toContainText("BrowserOpponent");
  await page.keyboard.press("Escape");
  await page.goto(`./?player=${players[0].uuid}`);
  const profile = page.getByRole("dialog", {
    name: "BrowserChallengr player profile",
  });
  await expect(profile).toBeVisible();
  await profile
    .getByRole("tab", { name: "Current tiers", exact: true })
    .focus();
  await page.keyboard.press("ArrowRight");
  await expect(
    profile.getByRole("tab", { name: "Tier history", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Home");
  await expect(
    profile.getByRole("tab", { name: "Current tiers", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Escape");
  await expect(profile).not.toBeVisible();
});

test("cross-browser: narrow eight-mode rows have no overflow or occluded tier buttons", async ({
  page,
}, testInfo) => {
  await setup(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("./");
    await expect(page.locator(".player-row")).toHaveCount(20);
    await page.evaluate(() => document.fonts.ready);
    const row = page.locator(".player-row").first();
    await row.scrollIntoViewIfNeeded();
    const geometry = await row.evaluate((el) => {
      const bounds = el.getBoundingClientRect();
      return {
        overflow: document.documentElement.scrollWidth > innerWidth,
        tiers: [...el.querySelectorAll(".row-tiers>button")].map((button) => {
          const r = button.getBoundingClientRect(),
            hit = document.elementFromPoint(
              r.x + r.width / 2,
              r.y + r.height / 2,
            );
          return {
            inside: r.left >= bounds.left && r.right <= bounds.right,
            clickable: button.contains(hit),
          };
        }),
      };
    });
    expect(geometry.overflow).toBe(false);
    expect(geometry.tiers).toHaveLength(8);
    expect(geometry.tiers.every((tier) => tier.inside && tier.clickable)).toBe(
      true,
    );
    await mkdir("artifacts/cross-browser-captures", { recursive: true });
    await page.screenshot({
      path: `artifacts/cross-browser-captures/${testInfo.project.name}-${width}.png`,
    });
  }
});

test("cross-browser: Performance mode keeps posters and avoids optional WebGL modules", async ({
  page,
}) => {
  await setup(page);
  await page.addInitScript(() =>
    localStorage.setItem("gt.effects", JSON.stringify("off")),
  );
  const requests: string[] = [];
  page.on("request", (r) => {
    if (/ArenaCanvas|skinview3d/.test(r.url())) requests.push(r.url());
  });
  await page.goto("./");
  await page.locator(".arena-stage").scrollIntoViewIfNeeded();
  await expect(page.locator(".arena-canvas")).toHaveCount(0);
  await expect(page.locator(".arena-controls")).toHaveCount(0);
  await expect
    .poll(() =>
      page
        .locator(".arena-poster img")
        .evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0),
    )
    .toBe(true);
  await page.getByRole("tab", { name: "Mace", exact: true }).click();
  await expect(page.locator(".arena-poster img")).toHaveAttribute(
    "src",
    "/globaltiers-website/scene/mace-poster.png",
  );
  await page.locator(".player-identity").first().click();
  await expect(
    page.getByText("3D preview disabled in Performance mode"),
  ).toBeVisible();
  expect(requests).toEqual([]);
});

test("cross-browser: failed optional graphics do not blank rankings", async ({
  page,
}) => {
  await setup(page);
  await page.route("**/*ArenaCanvas*", (route) => route.abort());
  await page.goto("./");
  await page.locator(".arena-stage").scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  await expect(page.locator(".player-row")).toHaveCount(20);
  await expect(page.locator(".arena-poster img")).toBeVisible();
  await page.getByRole("tab", { name: "Mace", exact: true }).click();
  await expect(page).toHaveURL(/mode=mace/);
});

test("cross-browser: default arena renders or supplies its designed fallback", async ({
  page,
}, testInfo) => {
  await setup(page);
  await page.goto("./");
  await page.locator(".arena-stage").scrollIntoViewIfNeeded();
  const canvas = page.locator(".arena-canvas");
  await expect
    .poll(() => canvas.getAttribute("data-state"), { timeout: 20000 })
    .toMatch(/^(ready|fallback)$/);
  const state = await canvas.getAttribute("data-state");
  console.log(
    "CROSS_BROWSER_GRAPHICS",
    JSON.stringify({
      engine: testInfo.project.name,
      state,
      environment: await canvas.getAttribute("data-environment"),
    }),
  );
  if (state === "ready") {
    await page
      .getByRole("button", { name: "Pause arena animation", exact: true })
      .click();
    await expect(canvas).toHaveAttribute("data-running", "false");
    await page
      .getByRole("button", { name: "Resume arena animation", exact: true })
      .click();
    await expect(canvas).toHaveAttribute("data-running", "true");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(canvas).toHaveAttribute("data-running", "false");
  } else {
    await expect(page.locator(".arena-poster img")).toBeVisible();
    await expect(page.locator(".arena-controls")).not.toBeVisible();
  }
  await expect(page.locator(".player-row")).toHaveCount(20);
});

test("cross-browser: desktop and phone interface passes automated WCAG AA checks", async ({
  page,
}) => {
  await setup(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() =>
    localStorage.setItem("gt.effects", JSON.stringify("off")),
  );
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("./");
    await expect(page.locator(".player-row")).toHaveCount(20);
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(result.violations).toEqual([]);
  }
});
