import { test, expect, type Page } from "@playwright/test";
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
const players = Array.from({ length: 60 }, (_, i) => ({
  uuid: (i + 1).toString(16).padStart(32, "0"),
  name:
    i === 0 ? "LongestName12345" : "ReviewPlayer" + String(i).padStart(2, "0"),
  region: i % 2 ? "NA" : "EU",
  tiers: Object.fromEntries(
    modes.map((mode) => [
      mode,
      { tier: i === 0 ? "HT1" : "LT3", peak: "HT1", updatedAt: 100 },
    ]),
  ),
}));
function feed(visible = players) {
  return {
    players: visible,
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
}
async function setup(page: Page) {
  await page.route("**/public/rankings", (route) =>
    route.fulfill({ json: feed() }),
  );
  await page.route("**/mc-heads.net/**", (route) =>
    route.fulfill({
      contentType: "image/svg+xml",
      headers: { "Access-Control-Allow-Origin": "*" },
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><path fill="#d4b895" d="M0 0h64v64H0z"/></svg>',
    }),
  );
}

test("review: eight-mode rows remain usable at 320px", async ({ page }) => {
  await setup(page);
  await page.setViewportSize({ width: 320, height: 780 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  await expect(page.locator(".player-row")).toHaveCount(20);
  await page.evaluate(() => document.fonts.ready);
  await page.locator(".ranking-panel").scrollIntoViewIfNeeded();
  await mkdir("artifacts/review", { recursive: true });
  await page.screenshot({ path: "artifacts/review/mobile-eight-modes.png" });
  const geometry = await page
    .locator(".player-row")
    .first()
    .evaluate((row) => {
      const rowBox = row.getBoundingClientRect();
      const tiers = [...row.querySelectorAll(".row-tiers > button")].map(
        (button) => {
          const box = button.getBoundingClientRect();
          const center = document.elementFromPoint(
            box.x + box.width / 2,
            box.y + box.height / 2,
          );
          return {
            label: button.getAttribute("aria-label"),
            width: box.width,
            height: box.height,
            left: box.left,
            right: box.right,
            insideRow: box.left >= rowBox.left && box.right <= rowBox.right,
            clickable: button.contains(center),
          };
        },
      );
      const name = row.querySelector(".player-identity b")!;
      return {
        row: { width: rowBox.width, height: rowBox.height },
        tiers,
        name: { width: name.clientWidth, scroll: name.scrollWidth },
        pageOverflow: document.documentElement.scrollWidth > innerWidth,
      };
    });
  console.log("MOBILE_GEOMETRY", JSON.stringify(geometry));
  expect(geometry.pageOverflow).toBe(false);
  expect(geometry.tiers).toHaveLength(8);
  expect(geometry.tiers.every((tier) => tier.insideRow && tier.clickable)).toBe(
    true,
  );
  await page
    .getByRole("button", { name: "Watch LongestName12345", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Unwatch LongestName12345", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
});

test("review: profile and guide tabs work with arrow keys", async ({
  page,
}) => {
  await setup(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./?player=" + players[0].uuid);
  const dialog = page.getByRole("dialog", {
    name: "LongestName12345 player profile",
  });
  await expect(dialog).toBeVisible();
  const tiers = dialog.getByRole("tab", { name: "Current tiers", exact: true });
  await tiers.focus();
  await page.keyboard.press("ArrowRight");
  await expect(
    dialog.getByRole("tab", { name: "Tier history", exact: true }),
  ).toBeFocused();
  await expect(
    dialog.getByRole("tab", { name: "Tier history", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Home");
  await expect(tiers).toBeFocused();
  await page.keyboard.press("Escape");
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("button", { name: "How it works", exact: true })
    .click();
  const guide = page.getByRole("dialog", { name: "How GlobalTiers works" });
  await guide.getByRole("tab", { name: "Get tested", exact: true }).focus();
  await page.keyboard.press("End");
  await expect(
    guide.getByRole("tab", { name: "Fair play", exact: true }),
  ).toBeFocused();
  await expect(
    guide.getByRole("tab", { name: "Fair play", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
});

test("review: previous page responds once after live feed shrink", async ({
  page,
}) => {
  await setup(page);
  let visible = players;
  await page.route("**/public/rankings", (route) =>
    route.fulfill({ json: feed(visible) }),
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  await page
    .getByRole("button", { name: "Next ranking page", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Next ranking page", exact: true })
    .click();
  await expect(page.locator(".table-footer")).toContainText("41–60");
  visible = players.slice(0, 40);
  await expect(page.locator(".table-footer")).toContainText("21–40", {
    timeout: 7000,
  });
  await page
    .getByRole("button", { name: "Previous ranking page", exact: true })
    .click();
  await expect(page.locator(".table-footer")).toContainText("1–20");
});

test("review: arena pauses offscreen and degrades to poster on context loss", async ({
  page,
}) => {
  await setup(page);
  await page.goto("./");
  await page.locator(".arena-stage").scrollIntoViewIfNeeded();
  const canvas = page.locator(".arena-canvas");
  await expect(canvas).toHaveAttribute("data-state", "ready", {
    timeout: 20000,
  });
  await expect(canvas).toHaveAttribute("data-running", "true");
  await expect(canvas).toHaveAttribute("data-environment", "baked");
  await page
    .getByRole("button", { name: "Pause arena animation", exact: true })
    .click();
  await expect(canvas).toHaveAttribute("data-running", "false");
  await page
    .getByRole("button", { name: "Resume arena animation", exact: true })
    .click();
  await expect(canvas).toHaveAttribute("data-running", "true");
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await expect(canvas).toHaveAttribute("data-running", "false");
  await page.locator(".arena-stage").scrollIntoViewIfNeeded();
  await expect(canvas).toHaveAttribute("data-running", "true");
  await canvas.dispatchEvent("webglcontextlost");
  await expect(canvas).toHaveAttribute("data-state", "fallback");
  await expect(page.locator(".arena-poster img")).toBeVisible();
  await page.getByRole("tab", { name: "Mace", exact: true }).click();
  await expect(page).toHaveURL(/mode=mace/);
});

test("review: failed optional arena import preserves rankings", async ({
  page,
}) => {
  await setup(page);
  await page.route("**/*ArenaCanvas*", (route) => route.abort());
  await page.goto("./");
  await page.locator(".arena-stage").scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);
  await expect(page.locator(".player-row")).toHaveCount(20);
  await expect(page.locator(".arena-poster img")).toBeVisible();
  await expect(page.locator(".arena-controls")).not.toBeVisible();
});

test("review: deep-linked profile distinguishes loading from missing data", async ({
  page,
}) => {
  await setup(page);
  await page.route("**/public/rankings", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1200));
    await route.fulfill({ json: feed() });
  });
  await page.goto("./?player=" + players[0].uuid);
  await expect(
    page.getByRole("heading", { name: "Loading player profile", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "No ranked player found", exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("dialog", { name: players[0].name + " player profile" }),
  ).toBeVisible();
});

test("review: Performance mode never loads optional WebGL modules and changes mode posters", async ({
  page,
}) => {
  await setup(page);
  await page.addInitScript(() =>
    localStorage.setItem("gt.effects", JSON.stringify("off")),
  );
  const optional: string[] = [];
  page.on("request", (request) => {
    if (/ArenaCanvas|skinview3d/.test(request.url()))
      optional.push(request.url());
  });
  await page.goto("./");
  await page.locator(".arena-stage").scrollIntoViewIfNeeded();
  await expect(page.locator(".arena-canvas")).toHaveCount(0);
  await expect(page.locator(".arena-controls")).toHaveCount(0);
  await page.getByRole("tab", { name: "Mace", exact: true }).click();
  await expect(page.locator(".arena-poster img")).toHaveAttribute(
    "src",
    "/globaltiers-website/scene/mace-poster.png",
  );
  await page.locator(".player-identity").first().click();
  await expect(
    page.getByText("3D preview disabled in Performance mode"),
  ).toBeVisible();
  expect(optional).toEqual([]);
});

test("review: unavailable reflection atlas retains a working lit arena and ranking controls", async ({
  page,
}) => {
  await setup(page);
  await page.route("**/scene/studio.pmrem.bin", (route) => route.abort());
  await page.goto("./");
  await page.locator(".arena-stage").scrollIntoViewIfNeeded();
  await expect(page.locator(".arena-canvas")).toHaveAttribute(
    "data-state",
    "ready",
  );
  await page
    .getByRole("button", { name: "Pause arena animation", exact: true })
    .click();
  await expect(page.locator(".arena-canvas")).toHaveAttribute(
    "data-running",
    "false",
  );
  await page.getByRole("tab", { name: "Sword", exact: true }).click();
  await expect(page).toHaveURL(/mode=sword/);
  await expect(page.locator(".player-row")).toHaveCount(20);
});

test("review: long player names do not clip comparison controls at 320px", async ({
  page,
}) => {
  await setup(page);
  await page.setViewportSize({ width: 320, height: 780 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  await page
    .getByRole("button", { name: `Compare ${players[0].name}`, exact: true })
    .click();
  await page
    .getByRole("button", { name: `Compare ${players[1].name}`, exact: true })
    .click();
  await page
    .getByRole("button", { name: "Compare (2/2)", exact: true })
    .click();
  const dialog = page.getByRole("dialog", {
    name: "Compare players",
    exact: true,
  });
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  const remove = dialog.getByRole("button", {
    name: `Remove ${players[1].name} from comparison`,
    exact: true,
  });
  await remove.click();
  await expect(
    dialog.getByRole("button", { name: /Choose a player/ }),
  ).toBeVisible();
});
