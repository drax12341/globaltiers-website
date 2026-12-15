import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir } from "node:fs/promises";
import { openAdvancedTools } from "./actions";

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
const players = Array.from({ length: 42 }, (_, index) => ({
  uuid: (index + 200).toString(16).padStart(32, "0"),
  name:
    index === 0
      ? "GoldenChampion"
      : index === 1
        ? "GoldenRival"
        : index === 2
          ? "GoldenThird"
          : index === 3
            ? "SparsePlayer"
            : `GoldenPlayer${String(index).padStart(2, "0")}`,
  region: index % 2 ? "NA" : "EU",
  tiers:
    index === 3
      ? {
          sword: { tier: "HT3", peak: "HT1", updatedAt: 100 },
          mace: { tier: "HT4", peak: "HT2", updatedAt: 100 },
        }
      : Object.fromEntries(
          modes.map((mode) => [
            mode,
            {
              tier:
                index === 0
                  ? "HT1"
                  : index === 1
                    ? "LT1"
                    : index === 2
                      ? "HT2"
                      : "LT5",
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
    checkedAt: 100,
    intervalSeconds: 3,
    roleCheckSeconds: 5,
    status: "ready",
  },
};

async function setup(page: Page) {
  await page.route("**/public/rankings", (route) =>
    route.fulfill({ json: feed }),
  );
  // Deliberately synthetic images test loading and proportions; live captures verify real skins.
  await page.route("**/mc-heads.net/**", (route) =>
    route.fulfill({
      contentType: "image/svg+xml",
      headers: { "Access-Control-Allow-Origin": "*" },
      body: route.request().url().includes("/player/")
        ? '<svg xmlns="http://www.w3.org/2000/svg" width="70" height="124"><path fill="#d5b68f" d="M22 0h26v26H22zM7 30h12v40H7zm44 0h12v40H51z"/><path fill="#497673" d="M20 28h30v45H20z"/><path fill="#40506d" d="M20 73h13v51H20zm17 0h13v51H37z"/></svg>'
        : '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><path fill="#d5b68f" d="M0 0h64v64H0z"/></svg>',
    }),
  );
}

test("golden: ranking rows stay aligned, visible and operable across viewport sizes", async ({
  page,
}, info) => {
  await setup(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const viewport of [
    { width: 320, height: 780 },
    { width: 390, height: 844 },
    { width: 768, height: 1000 },
    { width: 1440, height: 900 },
    { width: 2560, height: 1000 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto("./");
    await expect(page.locator(".player-row")).toHaveCount(20);
    await page.evaluate(() => document.fonts.ready);
    const first = page.locator(".player-row").first();
    const bounds = await first.boundingBox();
    expect(
      bounds!.y + bounds!.height,
      `first row at ${viewport.width}px`,
    ).toBeLessThan(viewport.height);
    expect(await page.evaluate(() => scrollY)).toBe(0);
    const geometry = await page.locator(".player-row").evaluateAll((rows) => {
      const rect = (el: Element) => {
        const r = el.getBoundingClientRect();
        return {
          left: r.left,
          right: r.right,
          top: r.top,
          bottom: r.bottom,
          width: r.width,
        };
      };
      const first = rows[0],
        row = rect(first);
      const header = document.querySelector(
        ".table-header > span:nth-child(2)",
      )!;
      const headerText = document.createRange();
      headerText.selectNodeContents(header);
      const text = headerText.getBoundingClientRect();
      const portrait = first
        .querySelector(".ranking-portrait > img")!
        .getBoundingClientRect();
      return {
        overflow: document.documentElement.scrollWidth > innerWidth,
        headerClear:
          text.right <= portrait.left ||
          text.left >= portrait.right ||
          text.bottom <= portrait.top ||
          text.top >= portrait.bottom,
        controls: [
          ...first.querySelectorAll(
            ".row-tiers > button,.row-actions > button",
          ),
        ].map((button) => {
          const r = button.getBoundingClientRect();
          return {
            inside: r.left >= row.left && r.right <= row.right,
            clickable: button.contains(
              document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2),
            ),
          };
        }),
        slots: [rows[0], rows[3]].map((r) =>
          [...r.querySelectorAll(".row-tiers > button")].map(rect),
        ),
      };
    });
    expect(geometry.overflow).toBe(false);
    expect(
      geometry.headerClear,
      `Player header clear of body image at ${viewport.width}px`,
    ).toBe(true);
    expect(geometry.controls).toHaveLength(10);
    expect(
      geometry.controls.every((control) => control.inside && control.clickable),
    ).toBe(true);
    expect(geometry.slots[0]).toHaveLength(8);
    expect(geometry.slots[1]).toHaveLength(8);
    for (let i = 0; i < 8; i++)
      expect(
        Math.abs(geometry.slots[0][i].left - geometry.slots[1][i].left),
      ).toBeLessThan(1.5);
    if (viewport.width === 1440) {
      const third = await page.locator(".player-row").nth(2).boundingBox();
      expect(third!.y + third!.height).toBeLessThan(viewport.height);
    }
    await mkdir("verification/refined/qa", { recursive: true });
    await page.screenshot({
      path: `verification/refined/qa/${info.project.name || "chrome"}-${viewport.width}-fixture.png`,
    });
  }
});

test("golden: body images use player UUIDs and empty slots never fabricate placements", async ({
  page,
}) => {
  await setup(page);
  await page.goto("./");
  const first = page.locator(".player-row").first();
  const portrait = first.locator(".ranking-portrait > img");
  await expect(portrait).toHaveAttribute(
    "src",
    `https://mc-heads.net/player/${players[0].uuid}/120`,
  );
  await expect
    .poll(() =>
      portrait.evaluate(
        (image: HTMLImageElement) =>
          image.complete &&
          image.naturalWidth > 0 &&
          image.naturalHeight > image.naturalWidth,
      ),
    )
    .toBe(true);
  const sparse = page.locator(`[data-uuid="${players[3].uuid}"]`);
  await expect(sparse.locator(".row-points")).toContainText("14");
  await expect(sparse.locator(".row-tiers > button")).toHaveCount(8);
  await expect(sparse.locator(".row-tiers .tier")).toHaveText(["HT3", "HT4"]);
  await expect(
    sparse.getByRole("button", {
      name: "Crystal: Not tested. View rankings",
      exact: true,
    }),
  ).toContainText("—");
  await expect(sparse.locator(".untested")).toHaveCount(6);
  await sparse
    .getByRole("button", {
      name: "Crystal: Not tested. View rankings",
      exact: true,
    })
    .click();
  await expect(page).toHaveURL(/mode=crystal/);
  await expect(page.locator(`[data-uuid="${players[3].uuid}"]`)).toHaveCount(0);
  await page.getByRole("tab", { name: "Overall", exact: true }).click();
  await page.getByRole("button", { name: "NA", exact: true }).click();
  await page
    .getByRole("searchbox", { name: "Search Minecraft players" })
    .fill("SparsePlayer");
  await expect(page.locator(".rank-number")).toHaveText("4");
  await expect(page.locator(".row-points")).toContainText("14");
});

test("golden: keyboard mode selection stays in view and reduced motion avoids decorative renderers", async ({
  page,
}) => {
  await setup(page);
  await page.setViewportSize({ width: 320, height: 780 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const requests: string[] = [];
  page.on("request", (request) => {
    if (
      /ArenaCanvas|EarthGlobe|studio\.pmrem|scene\/.*poster|skinview3d/.test(
        request.url(),
      )
    )
      requests.push(request.url());
  });
  await page.goto("./");
  await page.getByRole("tab", { name: "Overall", exact: true }).focus();
  await page.keyboard.press("End");
  const smp = page.getByRole("tab", { name: "SMP", exact: true });
  await expect(smp).toBeFocused();
  await expect(smp).toHaveAttribute("aria-selected", "true");
  await expect(page).toHaveURL(/mode=smp/);
  await expect
    .poll(() =>
      smp.evaluate((el) => {
        const r = el.getBoundingClientRect(),
          parent = el.closest(".mode-nav")!.getBoundingClientRect();
        return r.left >= parent.left && r.right <= parent.right;
      }),
    )
    .toBe(true);
  await page.keyboard.press("ArrowLeft");
  await expect(
    page.getByRole("tab", { name: "UHC", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Home");
  await expect(
    page.getByRole("tab", { name: "Overall", exact: true }),
  ).toBeFocused();
  await expect(page.locator(".player-row").first()).toHaveCSS(
    "animation-name",
    "none",
  );
  await expect(page.locator("canvas")).toHaveCount(0);
  expect(requests).toEqual([]);
});

test("golden: rankings and profiles meet WCAG AA while empty data remains honest", async ({
  page,
}, info) => {
  await setup(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() =>
    localStorage.setItem("gt.effects", JSON.stringify("off")),
  );
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("./");
    await expect(page.locator(".player-row")).toHaveCount(20);
    for (const profile of [false, true]) {
      if (profile) await page.locator(".player-identity").first().click();
      const result = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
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
      if (profile) await page.keyboard.press("Escape");
    }
  }
  await page.route("**/public/rankings", (route) =>
    route.fulfill({ json: { ...feed, players: [] } }),
  );
  await page.reload();
  await expect(page.locator(".player-row")).toHaveCount(0);
  await expect(
    page.getByText("The first rank is still up for grabs."),
  ).toBeVisible();
  await mkdir("verification/refined/qa", { recursive: true });
  await page.screenshot({
    path: `verification/refined/qa/${info.project.name || "chrome"}-empty-fixture.png`,
  });
});

test("golden: advanced tools collapse without losing filters, density or published ranks", async ({
  page,
}) => {
  await setup(page);
  await page.goto("./");
  const toggle = page.getByRole("button", {
    name: "Filters & tools",
    exact: true,
  });
  const tier = page.getByRole("combobox", { name: "Filter by tier" });
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(tier).not.toBeVisible();
  await expect(
    page.getByRole("searchbox", { name: "Search Minecraft players" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "NA", exact: true }),
  ).toBeVisible();
  await openAdvancedTools(page);
  await tier.selectOption("HT3");
  await page.getByRole("button", { name: "Compact", exact: true }).click();
  await expect(page.locator(".player-row")).toHaveCount(1);
  await expect(page.locator(".rank-number")).toHaveText("4");
  await expect(page.locator(".row-points")).toContainText("14");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(tier).not.toBeVisible();
  await expect(page).toHaveURL(/tier=HT3/);
  await expect(page.locator(".rank-number")).toHaveText("4");
  await openAdvancedTools(page);
  await expect(tier).toHaveValue("HT3");
  await expect(page.locator("html")).toHaveAttribute("data-density", "compact");
  await page.reload();
  await openAdvancedTools(page);
  await expect(tier).toHaveValue("HT3");
  await expect(page.locator("html")).toHaveAttribute("data-density", "compact");
  await expect(page.locator(".rank-number")).toHaveText("4");
});

test("golden: compact profiles use a cached image and request 3D only after explicit activation", async ({
  page,
}, info) => {
  await setup(page);
  const requests: string[] = [];
  page.on("request", (request) => {
    if (/skinview3d|\/skin\//.test(request.url())) requests.push(request.url());
  });
  await page.route("**/*skinview3d*", (route) => route.abort());
  const dialog = page.getByRole("dialog", {
    name: "GoldenChampion player profile",
  });
  for (const viewport of [
    { width: 320, height: 780 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto(`./?player=${players[0].uuid}`);
    await expect(dialog).toBeVisible();
    await expect(dialog.locator(".profile-still img")).toHaveAttribute(
      "src",
      `https://mc-heads.net/player/${players[0].uuid}/180`,
    );
    await expect(dialog.locator(".skin-stage,canvas")).toHaveCount(0);
    await expect(dialog.locator(".profile-tier-cell")).toHaveCount(8);
    const tiersFit = await dialog.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return [...el.querySelectorAll(".profile-tier-cell")].every((cell) => {
        const c = cell.getBoundingClientRect();
        return (
          c.left >= r.left &&
          c.right <= r.right &&
          c.top >= r.top &&
          c.bottom <= r.bottom
        );
      });
    });
    expect(tiersFit, `all profile tiers fit at ${viewport.width}px`).toBe(true);
    await mkdir("verification/refined/qa", { recursive: true });
    await page.screenshot({
      path: `verification/refined/qa/${info.project.name || "chrome"}-profile-${viewport.width}-fixture.png`,
    });
  }
  expect(requests).toEqual([]);
  const show = dialog.getByRole("button", {
    name: "Show interactive skin",
    exact: true,
  });
  await expect(show).toHaveAttribute("aria-expanded", "false");
  await show.click();
  await expect(dialog.locator(".skin-stage")).toBeVisible();
  await expect(
    dialog.getByText("Skin preview unavailable", { exact: true }),
  ).toBeVisible();
  expect(requests.length).toBeGreaterThan(0);
  await dialog
    .getByRole("button", { name: "Hide interactive skin", exact: true })
    .click();
  await expect(dialog.locator(".skin-stage,canvas")).toHaveCount(0);
  await expect(dialog.locator(".profile-still img")).toBeVisible();
  await expect(dialog.locator(".profile-stats")).toContainText("480");
});

test("golden: unavailable cached profile images preserve genuine tiers and optional controls", async ({
  page,
}) => {
  await setup(page);
  await page.route("**/mc-heads.net/**", (route) => route.abort());
  await page.goto(`./?player=${players[3].uuid}`);
  const dialog = page.getByRole("dialog", {
    name: "SparsePlayer player profile",
  });
  await expect(
    dialog.getByText("Skin image unavailable", { exact: true }),
  ).toBeVisible();
  await expect(
    dialog.getByRole("heading", { name: "SparsePlayer", exact: true }),
  ).toBeVisible();
  await expect(dialog.locator(".profile-stats")).toContainText("14");
  await expect(dialog.locator(".profile-tier-cell .tier")).toHaveText([
    "HT3",
    "HT4",
  ]);
  await expect(dialog.locator(".profile-tier-cell .unranked")).toHaveCount(6);
  await expect(
    dialog.getByRole("button", {
      name: "Download player profile card",
      exact: true,
    }),
  ).toBeEnabled();
  await expect(
    dialog.getByRole("button", {
      name: "Copy player profile link",
      exact: true,
    }),
  ).toBeEnabled();
  await expect(dialog.locator("canvas")).toHaveCount(0);
});

test("golden: desktop utility shortcuts operate the real rankings, watchlist, activity and guide", async ({
  page,
}) => {
  await setup(page);
  await page.goto("./");
  const rail = page.getByRole("navigation", {
    name: "Ranking shortcuts",
    exact: true,
  });
  await expect(rail).toBeVisible();
  await page
    .getByRole("button", { name: "Watch GoldenChampion", exact: true })
    .click();
  await rail.getByRole("button", { name: "Watchlist", exact: true }).click();
  await expect(page.locator(".player-row")).toHaveCount(1);
  await expect(page.locator(".player-identity")).toContainText(
    "GoldenChampion",
  );
  await rail
    .getByRole("button", { name: "Jump to rankings", exact: true })
    .click();
  await expect(page.locator(".player-row")).toHaveCount(20);
  const guideTrigger = rail.getByRole("button", {
    name: "Testing guide",
    exact: true,
  });
  await guideTrigger.hover();
  await expect(page.getByRole("tooltip")).toContainText(
    "Testing guide and ranking rules",
  );
  await guideTrigger.click();
  await expect(
    page.getByRole("dialog", { name: "How GlobalTiers works", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("tooltip")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("dialog", { name: "How GlobalTiers works", exact: true }),
  ).not.toBeVisible();
  await rail
    .getByRole("link", { name: "Recent activity", exact: true })
    .click();
  await expect(page).toHaveURL(/#activity$/);
  await expect(page.locator("#activity")).toBeInViewport();
});
