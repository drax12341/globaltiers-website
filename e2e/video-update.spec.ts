import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const tester = { uuid: "b".repeat(32), name: "VerifiedTester" };
const player = {
  uuid: "a".repeat(32),
  name: "VideoChampion",
  region: "AS",
  tiers: {
    sword: {
      tier: "HT3",
      peak: "HT2",
      updatedAt: Date.UTC(2026, 11, 20),
      lastTest: { at: Date.UTC(2026, 11, 19), tier: "HT3", tester },
    },
  },
};
const feed = {
  players: [player],
  events: [
    {
      id: "one",
      uuid: player.uuid,
      name: player.name,
      region: "AS",
      mode: "sword",
      tier: "HT3",
      at: Date.now(),
    },
  ],
  queues: [{ mode: "sword", region: "AS", testers: 2, waiting: 3 }],
  testers: [
    {
      ...tester,
      region: "AS",
      modes: ["sword", "mace"],
      status: "available",
      completedTests: 7,
    },
    {
      uuid: "c".repeat(32),
      name: "BusyTester",
      region: "EU",
      modes: ["axe"],
      status: "occupied",
      completedTests: 12,
    },
  ],
  updatedAt: Date.now(),
  sync: {
    status: "ready",
    checkedAt: Date.now(),
    intervalSeconds: 3,
    roleCheckSeconds: 5,
  },
};
async function setup(page: Page) {
  await page.route("**/public/rankings", (route) =>
    route.fulfill({ json: feed }),
  );
  await page.goto("./");
  await expect(page.locator(".player-row")).toHaveCount(1);
}

test("video: tier hover exposes real test provenance, dates, peak and points without filtering", async ({
  page,
}) => {
  await setup(page);
  const tier = page
    .locator(".player-row")
    .getByRole("button", { name: "Sword: HT3. View rankings", exact: true });
  await tier.hover();
  const popup = page.getByRole("tooltip");
  await expect
    .poll(() => popup.evaluate((el) => getComputedStyle(el).opacity))
    .toBe("1");
  await expect(popup).toContainText("VerifiedTester");
  await expect(popup).toContainText("19 Dec 2026");
  await expect(popup).toContainText("20 Dec 2026");
  await expect(popup).toContainText("HT2");
  await expect(popup).toContainText("+10 points");
  await expect(
    page.getByRole("tab", { name: "Overall", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
  await popup.hover();
  await expect(popup).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(popup).toHaveCount(0);
  await tier.click();
  await expect(
    page.getByRole("tab", { name: "Sword", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
});

test("video: profile tooltip uses the top layer and Escape dismisses it before the profile", async ({
  page,
}) => {
  await setup(page);
  await page.locator(".player-identity").click();
  const tier = page.locator(".profile-tier-trigger").first();
  await tier.focus();
  const popup = page.getByRole("tooltip");
  await expect(popup).toContainText(tester.name);
  await expect(tier).toHaveAttribute(
    "aria-describedby",
    (await popup.getAttribute("id")) as string,
  );
  const bounds = await popup.boundingBox();
  expect(bounds!.x).toBeGreaterThanOrEqual(0);
  expect(bounds!.y).toBeGreaterThanOrEqual(0);
  await page.keyboard.press("Escape");
  await expect(popup).toHaveCount(0);
  await expect(
    page.getByRole("dialog", { name: "VideoChampion player profile" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("video: live tester directory filters actual open queues by mode, region and name", async ({
  page,
}) => {
  await setup(page);
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("button", { name: "Testers", exact: true })
    .click();
  const dialog = page.getByRole("dialog", { name: "GlobalTiers community" });
  await expect(dialog.locator(".tester-dossier")).toHaveCount(2);
  await expect(
    dialog.getByText("VerifiedTester", { exact: true }),
  ).toBeVisible();
  await expect(dialog.getByText("7", { exact: true })).toBeVisible();
  await dialog
    .getByRole("group", { name: "Tester gamemode" })
    .getByRole("button", { name: "Sword 1", exact: true })
    .click();
  await expect(dialog.locator(".tester-dossier")).toHaveCount(1);
  await dialog
    .getByRole("combobox", { name: "Tester region" })
    .selectOption("EU");
  await expect(dialog.locator(".tester-dossier")).toHaveCount(0);
  await expect(dialog.getByText("No testers in this view")).toBeVisible();
  await dialog
    .getByRole("combobox", { name: "Tester region" })
    .selectOption("AS");
  await dialog
    .getByRole("searchbox", { name: "Search testers" })
    .fill("missing");
  await expect(dialog.getByText("No matching testers")).toBeVisible();
  await dialog.getByRole("searchbox", { name: "Search testers" }).clear();
  await expect(dialog.locator(".tester-dossier")).toHaveCount(1);
  const live = dialog.locator(".tester-available .live-signal");
  await expect(live).toHaveAttribute("data-live", "true");
  await expect
    .poll(() => live.evaluate((el) => el.hasAttribute("data-gleam")))
    .toBe(true);
});

test("video: community sections stay honest, operable and accessible", async ({
  page,
}) => {
  await setup(page);
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("button", { name: "Community", exact: true })
    .click();
  const dialog = page.getByRole("dialog", { name: "GlobalTiers community" });
  await expect(
    dialog.getByRole("link", { name: "Join GlobalTiers" }),
  ).toHaveAttribute("href", "https://discord.gg/e56tCJDME2");
  for (const name of ["Activity", "Highlights", "Events", "Resources"]) {
    await dialog.getByRole("tab", { name, exact: true }).click();
    await expect(dialog.getByRole("tabpanel")).toBeVisible();
  }
  await expect(dialog.getByText("Coming soon", { exact: true })).toBeVisible();
  await dialog.getByRole("tab", { name: "Testers", exact: true }).click();
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze()
    ).violations,
  ).toEqual([]);
  await dialog.getByRole("tab", { name: "Highlights", exact: true }).click();
  await dialog.locator(".hub-leader").click();
  await expect(
    page.getByRole("dialog", { name: "VideoChampion player profile" }),
  ).toBeVisible();
});

test("video: performance mode stops live rings and artwork movement but retains usable tier cards", async ({
  page,
}) => {
  await setup(page);
  const tab = page.getByRole("tab", { name: "Sword", exact: true }),
    art = tab.locator(".mode-tab-art");
  const rest = await art.evaluate(
    (el) => new DOMMatrix(getComputedStyle(el).transform).e,
  );
  await tab.hover();
  await expect
    .poll(() =>
      art.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).e),
    )
    .toBeLessThan(rest - 25);
  await page.getByRole("button", { name: "Performance", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-effects", "off");
  expect(
    await page.evaluate(
      () =>
        document
          .getAnimations()
          .filter(
            (a) =>
              (a as CSSAnimation).animationName === "live-beacon" &&
              a.playState === "running",
          ).length,
    ),
  ).toBe(0);
  await page.locator(".player-row .mode-placement:not(.untested)").hover();
  await expect(page.getByRole("tooltip")).toContainText(tester.name);
  await page.keyboard.press("Escape");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByRole("button", { name: "Performance", exact: true }).click();
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          document
            .getAnimations()
            .filter(
              (a) =>
                (a as CSSAnimation).animationName === "live-beacon" &&
                a.playState === "running",
            ).length,
      ),
    )
    .toBe(0);
});

test("video: touch details and all new panels fit narrow phones", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 320, height: 780 },
    hasTouch: true,
  });
  const page = await context.newPage();
  await setup(page);
  await expect(
    page.getByRole("button", { name: "AS", exact: true }),
  ).toBeVisible();
  const tier = page.locator(".player-row .mode-placement:not(.untested)");
  await tier.tap();
  await expect(page.getByRole("tooltip")).toContainText(tester.name);
  await expect(
    page.getByRole("tab", { name: "Overall", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
  const bounds = await page.getByRole("tooltip").boundingBox();
  expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(320);
  await page.keyboard.press("Escape");
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  await nav.getByRole("button", { name: "Testers", exact: true }).tap();
  const dialog = page.getByRole("dialog", { name: "GlobalTiers community" });
  await expect(dialog.locator(".tester-dossier")).toHaveCount(2);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await context.close();
});
