import { openAdvancedTools } from "./actions";
import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const uuidA = "a".repeat(32),
  uuidB = "b".repeat(32);
const players = [
  {
    uuid: uuidA,
    name: "AstraTest",
    region: "EU",
    tiers: {
      sword: { tier: "HT2", peak: "HT2", updatedAt: Date.now() },
      mace: { tier: "LT2", peak: "LT2", updatedAt: Date.now() },
    },
  },
  {
    uuid: uuidB,
    name: "CobaltTest",
    region: "NA",
    tiers: { sword: { tier: "HT3", peak: "HT3", updatedAt: Date.now() } },
  },
];
const empty = {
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
};
async function feed(page: Page, populated = false) {
  await page.route("**/public/rankings", (route) =>
    route.fulfill({ json: { ...empty, players: populated ? players : [] } }),
  );
  await page.route("**/mc-heads.net/**", (route) =>
    route.fulfill({
      contentType: "image/svg+xml",
      headers: { "Access-Control-Allow-Origin": "*" },
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><path fill="#9c7bd0" d="M0 0h64v64H0z"/><path fill="#eedbcc" d="M8 8h8v8H8z"/><path fill="#292e4a" d="M9 10h2v2H9zm4 0h2v2h-2z"/></svg>',
    }),
  );
}

test("healthy startup does not flash a reconnect error during effect cleanup", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const observed = window as typeof window & { startupStatuses: string[] };
    observed.startupStatuses = [];
    new MutationObserver(() => {
      const text = document.querySelector(".sync-status")?.textContent;
      if (text) observed.startupStatuses.push(text);
    }).observe(document, {
      childList: true,
      subtree: true,
      characterData: true,
    });
  });
  await page.route("**/public/rankings", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 400));
    await route.fulfill({ json: empty });
  });
  await page.goto("./");
  await expect(page.locator(".sync-status")).toHaveText("Discord synced");
  expect(
    await page.evaluate(
      () =>
        (window as typeof window & { startupStatuses: string[] })
          .startupStatuses,
    ),
  ).not.toContain("Connection interrupted");
});

test("mode navigation switches real rankings and reduced motion keeps rows still", async ({
  page,
}) => {
  await feed(page, true);
  await page.goto("./");
  await page.getByRole("tab", { name: "Sword", exact: true }).click();
  await expect(page).toHaveURL(/mode=sword/);
  await expect(page.locator(".player-row")).toHaveCount(2);
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(
    await page.evaluate(
      () => matchMedia("(prefers-reduced-motion: reduce)").matches,
    ),
  ).toBe(true);
  await expect(page.locator(".arena-canvas, .earth-canvas")).toHaveCount(0);
  await expect(page.locator(".player-row").first()).toHaveCSS(
    "animation-name",
    "none",
  );
});

test("small-phone rows keep watch and compare actions inside their panel", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await feed(page, true);
  await page.goto("./");
  await expect(page.locator(".player-row")).toHaveCount(2);
  const contained = await page.locator(".ranking-panel").evaluate((panel) => {
    const bounds = panel.getBoundingClientRect();
    return [...panel.querySelectorAll(".row-actions button")].every(
      (button) => {
        const rect = button.getBoundingClientRect();
        return rect.left >= bounds.left && rect.right <= bounds.right;
      },
    );
  });
  expect(contained).toBe(true);
  await page
    .getByRole("button", { name: "Compare AstraTest", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Compare (1/2)", exact: true }),
  ).toBeVisible();
});
test("supplied gamemode icons load with a code-only background", async ({
  page,
}) => {
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));
  await feed(page);
  await page.goto("./");
  const icons = page.locator(".mode-nav .mode-tab-content img.mode-icon");
  await expect(
    page.locator('.mode-tab-art[aria-hidden="true"] img.mode-icon'),
  ).toHaveCount(9);
  await expect(icons).toHaveCount(9);
  await expect
    .poll(() =>
      icons.evaluateAll((images) =>
        images.every(
          (image) =>
            image instanceof HTMLImageElement &&
            image.complete &&
            image.naturalWidth > 0,
        ),
      ),
    )
    .toBe(true);
  expect(
    await icons.evaluateAll((images) =>
      images.map((image) => image.getAttribute("src")),
    ),
  ).toEqual(
    [
      "overall",
      "crystal",
      "sword",
      "axe",
      "mace",
      "netpot",
      "diapot",
      "uhc",
      "smp",
    ].map((mode) => `/globaltiers-website/icons/${mode}.svg`),
  );
  await expect(page.locator(".arena-stage, .earth-canvas")).toHaveCount(0);
  await expect(
    page.locator(
      ".arena-image, .aurora, .mist, .floating-crystal, .hero-orbit",
    ),
  ).toHaveCount(0);
  expect(requests.some((url) => url.includes("arena.webp"))).toBe(false);
});
test("real-data empty state and gamemode navigation work", async ({ page }) => {
  await feed(page);
  await page.goto("./");
  await expect(
    page.getByText("The first rank is still up for grabs."),
  ).toBeVisible();
  await expect(page.getByText("0 of 0 players")).toBeVisible();
  await page.getByRole("tab", { name: "Mace", exact: true }).click();
  await expect(page).toHaveURL(/mode=mace/);
  await page.getByRole("button", { name: "Tier board view" }).click();
  await expect(
    page.getByRole("heading", { name: "Tier 1", exact: false }),
  ).toBeVisible();
  await page.getByRole("button", { name: "EU", exact: true }).click();
  await expect(page).toHaveURL(/region=EU/);
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(
    page.getByRole("tab", { name: "Overall", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
});
test("rankings combine search and region without inventing positions", async ({
  page,
}) => {
  await feed(page, true);
  await page.goto("./");
  await expect(page.locator(".player-row")).toHaveCount(2);
  await page.getByRole("button", { name: "NA", exact: true }).click();
  await expect(page.locator(".player-row")).toHaveCount(1);
  await expect(page.locator(".rank-number")).toHaveText("2");
  await page.getByRole("searchbox").fill("astr");
  await expect(page.getByText("No challenger by that name.")).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.locator(".player-row")).toHaveCount(2);
});
test("keyboard search and command palette navigate modes", async ({ page }) => {
  await feed(page);
  await page.goto("./");
  await page.keyboard.press("/");
  await expect(page.getByRole("searchbox")).toBeFocused();
  await page.keyboard.press("Control+k");
  const dialog = page.getByRole("dialog", { name: "Search and commands" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("textbox").fill("Mace");
  await page.keyboard.press("Enter");
  await expect(dialog).not.toBeVisible();
  await expect(
    page.getByRole("tab", { name: "Mace", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
});
test("player profiles deep link and watchlist survives reload", async ({
  page,
}) => {
  await feed(page, true);
  await page.goto("./");
  await page
    .locator(".player-identity")
    .filter({ hasText: "AstraTest" })
    .click();
  const dialog = page.getByRole("dialog", { name: "AstraTest player profile" });
  await expect(dialog).toBeVisible();
  await expect(page).toHaveURL(new RegExp("player=" + uuidA));
  await expect(dialog.getByText("44", { exact: true })).toBeVisible();
  await dialog
    .getByRole("button", { name: "Watch player", exact: true })
    .click();
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("button", { name: /^Watchlist/ })
    .click();
  await expect(page.locator(".player-row")).toHaveCount(1);
  await page.reload();
  await expect(page.locator(".player-row")).toHaveCount(1);
  await expect(page.locator(".player-identity")).toContainText("AstraTest");
});
test("comparison uses actual players and their mode placements", async ({
  page,
}) => {
  await feed(page, true);
  await page.goto("./");
  await page
    .getByRole("button", { name: "Compare AstraTest", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Compare CobaltTest", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Compare (2/2)", exact: true })
    .click();
  const dialog = page.getByRole("dialog", { name: "Compare players" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("AstraTest", { exact: true })).toBeVisible();
  await expect(dialog.locator(".compare-matrix")).toContainText("HT2");
  await expect(dialog.locator(".compare-matrix")).toContainText("HT3");
  await dialog
    .getByRole("button", { name: "Remove CobaltTest from comparison" })
    .click();
  await expect(
    dialog.getByRole("button", { name: /Choose a player/ }),
  ).toBeVisible();
});
test("reduced motion and visual preferences persist", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await feed(page);
  await page.goto("./");
  await expect(page.locator("html")).toHaveAttribute("data-effects", "full");
  await expect(page.locator(".arena-podium>canvas")).toHaveAttribute(
    "data-fps",
    "30",
  );
  await page
    .getByRole("button", { name: "Visual settings", exact: true })
    .first()
    .click();
  const dialog = page.getByRole("dialog", { name: "Visual settings" });
  await dialog.getByRole("button", { name: /Effects off/ }).click();
  await dialog.getByRole("button", { name: "Warm gold", exact: true }).click();
  await page.keyboard.press("Escape");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-effects", "off");
  await expect(page.locator("html")).toHaveAttribute("data-scene", "ember");
});
test("new live tiers appear without a page reload", async ({ page }) => {
  let populated = false;
  await page.route("**/public/rankings", (r) =>
    r.fulfill({ json: { ...empty, players: populated ? players : [] } }),
  );
  await page.goto("./");
  await expect(
    page.getByText("The first rank is still up for grabs."),
  ).toBeVisible();
  populated = true;
  await expect(page.locator(".player-row")).toHaveCount(2, { timeout: 7500 });
});
test("failed feeds have an honest reconnect state and recover", async ({
  page,
}) => {
  let available = false;
  await page.route("**/public/rankings", (r) =>
    r.fulfill(
      available
        ? { json: empty }
        : { status: 503, json: { error: "Unavailable" } },
    ),
  );
  await page.goto("./");
  await expect(page.getByText("The connection needs a rematch.")).toBeVisible();
  available = true;
  await page.getByRole("button", { name: "Reconnect", exact: true }).click();
  await expect(
    page.getByText("The first rank is still up for grabs."),
  ).toBeVisible();
});
test("mobile layout has no horizontal page overflow and controls remain usable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await feed(page, true);
  await page.goto("./");
  await expect(page.locator(".player-row")).toHaveCount(2);
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    )
    .toBe(true);
  await page.getByRole("tab", { name: "SMP", exact: true }).click();
  await expect(page).toHaveURL(/mode=smp/);
  await page.getByRole("button", { name: "Tier board view" }).click();
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    )
    .toBe(true);
  await page
    .getByRole("button", { name: "Visual settings", exact: true })
    .first()
    .click();
  await expect(
    page.getByRole("dialog", { name: "Visual settings" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
});
test("visible desktop interface meets automated WCAG AA checks", async ({
  page,
}) => {
  await feed(page);
  await page.goto("./");
  await expect(
    page.getByText("The first rank is still up for grabs."),
  ).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(
    result.violations.map((v) => ({
      id: v.id,
      nodes: v.nodes.map((n) => ({
        target: n.target,
        summary: n.failureSummary,
      })),
    })),
  ).toEqual([]);
});

test("mobile rankings meet automated WCAG AA checks", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await feed(page, true);
  await page.goto("./");
  await expect(page.locator(".player-row")).toHaveCount(2);
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(
    result.violations.map((v) => ({
      id: v.id,
      nodes: v.nodes.map((n) => ({
        target: n.target,
        summary: n.failureSummary,
      })),
    })),
  ).toEqual([]);
});

test("3D skin controls and profile accessibility work with a valid skin texture", async ({
  page,
}) => {
  const rendererWarnings: string[] = [];
  page.on("console", (message) => {
    if (
      ["warning", "error"].includes(message.type()) &&
      /THREE|WebGLProgram/.test(message.text())
    )
      rendererWarnings.push(message.text());
  });
  await feed(page, true);
  await page.goto("./");
  await page
    .locator(".player-identity")
    .filter({ hasText: "AstraTest" })
    .click();
  const dialog = page.getByRole("dialog", { name: "AstraTest player profile" });
  await dialog
    .getByRole("button", { name: "Show interactive skin", exact: true })
    .click();
  await expect(dialog.locator("canvas")).toBeVisible();
  await dialog.getByRole("button", { name: "Walk", exact: true }).click();
  await expect(
    dialog.getByRole("button", { name: "Walk", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(dialog.getByText("Skin preview unavailable")).not.toBeVisible();
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(
    result.violations.map((v) => ({
      id: v.id,
      nodes: v.nodes.map((n) => ({
        target: n.target,
        summary: n.failureSummary,
      })),
    })),
  ).toEqual([]);
  expect(rendererWarnings).toEqual([]);
});

test("advanced ranking tools filter, share URL state and export real rows", async ({
  page,
}) => {
  await feed(page, true);
  await page.goto("./");
  await openAdvancedTools(page);
  await page
    .getByRole("combobox", { name: "Sort rankings" })
    .selectOption("name");
  await expect(page).toHaveURL(/sort=name/);
  await page
    .getByRole("combobox", { name: "Filter by tier" })
    .selectOption("HT3");
  await expect(page.locator(".player-row")).toHaveCount(1);
  await expect(page.locator(".player-identity")).toContainText("CobaltTest");
  await expect(page.locator(".rank-number")).toHaveText("2");
  await page.reload();
  await openAdvancedTools(page);
  await expect(
    page.getByRole("combobox", { name: "Filter by tier" }),
  ).toHaveValue("HT3");
  const download = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Export — download rankings CSV" })
    .click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("globaltiers-overall.csv");
  const { readFile } = await import("node:fs/promises");
  const csv = await readFile((await file.path())!, "utf8");
  expect(csv).toContain("CobaltTest");
  expect(csv).not.toContain("AstraTest");
  await page.getByRole("button", { name: "Compact", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-density", "compact");
  await page
    .getByRole("button", { name: "Clear filters", exact: true })
    .click();
  await expect(page.locator(".player-row")).toHaveCount(2);
});
test("live insights navigate modes and points planner never changes published data", async ({
  page,
}) => {
  await feed(page, true);
  await page.goto("./");
  await expect(page.locator(".insight-totals")).toContainText(
    "2 ranked players",
  );
  await expect(page.locator(".insight-totals")).toContainText("3 placements");
  await page
    .getByRole("button", { name: "Points planner", exact: true })
    .click();
  const dialog = page.getByRole("dialog", { name: "Points planner" });
  await expect(dialog).toBeVisible();
  await dialog
    .getByRole("combobox", { name: "Sword planned tier" })
    .selectOption("HT1");
  await dialog
    .getByRole("combobox", { name: "Mace planned tier" })
    .selectOption("HT3");
  await expect(dialog.locator(".planner-score strong")).toHaveText("70");
  await expect(dialog.locator("progress")).toHaveAttribute("value", "70");
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(
    result.violations.map((v) => ({
      id: v.id,
      nodes: v.nodes.map((n) => n.failureSummary),
    })),
  ).toEqual([]);
  await dialog.getByRole("button", { name: "Reset plan" }).click();
  await expect(dialog.locator(".planner-score strong")).toHaveText("0");
  await page.keyboard.press("Escape");
  await expect(page.locator(".player-row")).toHaveCount(2);
  await page
    .getByRole("button", { name: "Sword 2 players — Explore Sword rankings" })
    .click();
  await expect(
    page.getByRole("tab", { name: "Sword", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
});
test("new surfaces remain accessible at mobile size and motion can be disabled", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await feed(page);
  await page.goto("./");
  await page
    .getByRole("button", { name: "Points planner", exact: true })
    .click();
  await expect(
    page.getByRole("dialog", { name: "Points planner" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.keyboard.press("Escape");
  await page
    .getByRole("banner")
    .getByRole("button", { name: "Visual settings", exact: true })
    .click();
  await page.getByRole("button", { name: /Effects off/ }).click();
  await page.keyboard.press("Escape");
  expect(
    await page
      .locator(".mode-nav button")
      .first()
      .evaluate((el) => getComputedStyle(el).animationName),
  ).toBe("none");
});

test("testing desk filters live queue counts by region", async ({ page }) => {
  await feed(page);
  await page.route("**/public/rankings", (route) =>
    route.fulfill({
      json: {
        ...empty,
        queues: [
          { mode: "sword", region: "EU", testers: 2, waiting: 3 },
          { mode: "mace", region: "NA", testers: 1, waiting: 5 },
        ],
      },
    }),
  );
  await page.goto("./");
  await expect(page.locator(".queue-numbers b")).toHaveText(["3", "8"]);
  await page.getByRole("combobox", { name: "Queue region" }).selectOption("EU");
  await expect(page.locator(".queue-numbers b")).toHaveText(["2", "3"]);
  await page.getByRole("combobox", { name: "Queue region" }).selectOption("NA");
  await expect(page.locator(".queue-numbers b")).toHaveText(["1", "5"]);
});

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
  { width: 320, height: 780 },
]) {
  test(
    "arena links directly to usable rankings at " + viewport.width + "px",
    async ({ page }) => {
      await page.setViewportSize(viewport);
      await feed(page, true);
      await page.goto("./");
      const first = page.locator(".player-row").first();
      await expect(first).toBeVisible();
      await page.getByRole("link", { name: "Explore rankings" }).click();
      const box = await first.boundingBox();
      expect(box!.y).toBeGreaterThan(0);
      expect(box!.y + box!.height).toBeLessThan(viewport.height);
      expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0);
      await expect(page.locator("#rankings")).toBeAttached();
    },
  );
}
test("saved leaderboard views persist, restore filters and can be removed", async ({
  page,
}) => {
  await feed(page, true);
  await page.goto("./");
  await openAdvancedTools(page);
  await page.getByRole("tab", { name: "Sword", exact: true }).click();
  await page.getByRole("button", { name: "EU", exact: true }).click();
  await page
    .getByRole("button", { name: "Save this view", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Sword / EU", exact: true }),
  ).toBeVisible();
  await page.reload();
  await openAdvancedTools(page);
  await page.getByRole("tab", { name: "Overall", exact: true }).click();
  await page.getByRole("button", { name: "Sword / EU", exact: true }).click();
  await expect(page).toHaveURL(/mode=sword/);
  await expect(page).toHaveURL(/region=EU/);
  await expect(page.locator(".player-row")).toHaveCount(1);
  await page
    .getByRole("button", { name: "Delete saved view Sword / EU", exact: true })
    .click();
  await page.reload();
  await openAdvancedTools(page);
  await expect(
    page.getByRole("button", { name: "Sword / EU", exact: true }),
  ).toHaveCount(0);
});

test("regional summaries filter published rankings without a decorative globe", async ({
  page,
}) => {
  await feed(page, true);
  await page.goto("./");
  await expect(page.locator(".earth-canvas")).toHaveCount(0);
  await page.getByRole("button", { name: "Europe", exact: true }).click();
  await expect(page).toHaveURL(/region=EU/);
  await expect(page.locator(".player-row")).toHaveCount(1);
  await expect(page.locator(".player-identity")).toContainText("AstraTest");
  await page
    .getByRole("button", { name: "North America", exact: true })
    .click();
  await expect(page).toHaveURL(/region=NA/);
  await expect(page.locator(".rank-number")).toHaveText("2");
});

test("rank lookup opens a profile with Enter and recent profiles survive reload", async ({
  page,
}) => {
  await feed(page, true);
  await page.goto("./");
  const search = page.getByRole("searchbox", {
    name: "Search Minecraft players",
  });
  await search.fill("#2");
  await expect(page.locator(".player-row")).toHaveCount(1);
  await expect(page.locator(".player-identity")).toContainText("CobaltTest");
  await search.press("Enter");
  await expect(
    page.getByRole("dialog", { name: "CobaltTest player profile" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await page.reload();
  await page
    .getByRole("button", { name: /^Reopen CobaltTest .* profile$/ })
    .click();
  await expect(
    page.getByRole("dialog", { name: "CobaltTest player profile" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await page
    .getByRole("button", { name: "Clear recent profiles", exact: true })
    .click();
  await page.reload();
  await expect(
    page.getByRole("button", {
      name: /^Reopen CobaltTest .* profile$/,
    }),
  ).toHaveCount(0);
});
test("focus mode and compact density persist without changing the ranking data", async ({
  page,
}) => {
  await feed(page, true);
  await page.goto("./");
  await page
    .getByRole("button", { name: "Focus rankings", exact: true })
    .click();
  await expect(page.locator(".activity-rail")).not.toBeVisible();
  await openAdvancedTools(page);
  await page.getByRole("button", { name: "Compact", exact: true }).click();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Exit focus rankings", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("html")).toHaveAttribute("data-density", "compact");
  await expect(page.locator(".player-row")).toHaveCount(2);
  await page
    .getByRole("button", { name: "Exit focus rankings", exact: true })
    .click();
  await expect(page.locator(".activity-rail")).toBeVisible();
});
test("gamemode tabs support arrow keys and their highlight follows the selected tab", async ({
  page,
}) => {
  await feed(page, true);
  await page.goto("./");
  await page.getByRole("tab", { name: "Sword", exact: true }).click();
  const before = await page
    .locator(".mode-indicator")
    .evaluate((el) => getComputedStyle(el).transform);
  await page.keyboard.press("ArrowRight");
  await expect(
    page.getByRole("tab", { name: "Axe", exact: true }),
  ).toBeFocused();
  await expect(page).toHaveURL(/mode=axe/);
  await expect
    .poll(() =>
      page
        .locator(".mode-indicator")
        .evaluate((el) => getComputedStyle(el).transform),
    )
    .not.toBe(before);
  await page.keyboard.press("Home");
  await expect(
    page.getByRole("tab", { name: "Overall", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
});

test("supplied GlobalTiers branding loads unchanged in navigation and community", async ({
  page,
}) => {
  await feed(page);
  await page.goto("./");
  const logo = page.locator(".site-nav .brand-art");
  await expect(logo).toBeVisible();
  await expect(logo).toHaveAttribute(
    "src",
    "/globaltiers-website/brand/globaltiers.webp",
  );
  await expect
    .poll(() =>
      logo.evaluate(
        (el: HTMLImageElement) => el.complete && el.naturalWidth === 1024,
      ),
    )
    .toBe(true);
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute(
    "href",
    "/globaltiers-website/brand/globaltiers.webp",
  );
  const art = page.locator(".community-symbol .brand-art");
  await art.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      art.evaluate(
        (el: HTMLImageElement) => el.complete && el.naturalWidth === 1024,
      ),
    )
    .toBe(true);
  await expect(art).toHaveCSS("object-fit", "contain");
});
