import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const players = [
  {
    uuid: "a".repeat(32),
    name: "ArenaAlpha",
    region: "EU",
    tiers: {
      sword: { tier: "HT1", peak: "HT1", updatedAt: 100 },
      mace: { tier: "LT3", peak: "HT3", updatedAt: 100 },
    },
  },
  {
    uuid: "b".repeat(32),
    name: "ArenaBeta",
    region: "NA",
    tiers: { mace: { tier: "HT2", peak: "HT1", updatedAt: 100 } },
  },
  {
    uuid: "c".repeat(32),
    name: "ArenaGamma",
    region: "AS",
    tiers: { crystal: { tier: "HT3", peak: "HT3", updatedAt: 100 } },
  },
];
const feed = {
  players,
  events: [],
  queues: [{ mode: "sword", region: "EU", testers: 1, waiting: 2 }],
  testers: players.map((p, i) => ({
    ...p,
    modes: i === 0 ? ["sword"] : ["mace"],
    status: ["available", "occupied", "away"][i],
    completedTests: [17, 8, 2][i],
  })),
  testerDirectory: { checkedAt: Date.now(), status: "ready" },
  updatedAt: 100,
  sync: {
    checkedAt: 100,
    intervalSeconds: 3,
    roleCheckSeconds: 5,
    status: "ready",
  },
};
async function setup(page: Page) {
  await page.route("**/public/rankings", (r) => r.fulfill({ json: feed }));
  await page.route("**/mc-heads.net/**", (r) =>
    r.fulfill({
      contentType: "image/svg+xml",
      body: r.request().url().includes("/skin/")
        ? '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><path fill="#ad815c" d="M0 0h64v64H0z"/><path fill="#487b72" d="M16 20h40v28H16z"/></svg>'
        : '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="128"><path fill="#ad815c" d="M16 0h32v32H16z"/><path fill="#487b72" d="M8 32h48v48H8z"/><path fill="#455063" d="M16 80h32v48H16z"/></svg>',
    }),
  );
  await page.goto("./");
  await expect(page.locator(".player-row")).toHaveCount(3);
}
test("arena: actual leaders share one scene; impact and search controls work", async ({
  page,
}) => {
  await setup(page);
  const stage = page.locator(".arena-podium");
  await expect(stage.locator("canvas")).toHaveCount(1);
  await expect(stage.locator("canvas")).toHaveAttribute("data-views", "3");
  await expect(page.locator(".contender-1 .contender-label")).toContainText(
    "ArenaAlpha",
  );
  await page.locator(".contender-1 .podium-character").click();
  await expect(stage.locator("canvas")).toHaveAttribute("data-impacts", "1");
  await page
    .getByRole("textbox", { name: "Find your Minecraft profile" })
    .fill("ArenaBeta");
  await page
    .getByRole("button", { name: "Find your rank", exact: true })
    .click();
  await expect(page.locator(".player-row")).toHaveCount(1);
  await expect(page.locator(".player-row")).toContainText("ArenaBeta");
});
test("arena: rapid ranking hover transfers only one animated portrait and preserves tier details", async ({
  page,
}) => {
  await setup(page);
  const rows = page.locator(".player-row"),
    canvas = page.locator(".ranking-rows>canvas");
  await rows.first().hover();
  await expect(canvas).toHaveAttribute("data-views", "1");
  for (let i = 0; i < 9; i++) await rows.nth(i % 3).hover();
  await expect(canvas).toHaveAttribute("data-views", "1");
  await expect(rows.nth(2)).toHaveAttribute("data-emoting", "true");
  await expect(canvas).toHaveAttribute("data-active", players[2].uuid);
  await rows.first().locator(".mode-placement").first().hover();
  await expect(page.getByRole("tooltip")).toContainText("Crystal");
  await page.mouse.move(1, 1);
  await expect(canvas).toHaveAttribute("data-running", "false");
  await expect(page.locator("canvas")).toHaveCount(2);
});
test("arena: device motion softens automatic clips while Performance pauses renderers", async ({
  page,
}) => {
  await setup(page);
  await expect(page.locator(".arena-podium>canvas")).toHaveCount(1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("canvas")).toHaveCount(2);
  await expect(page.locator(".arena-podium>canvas")).toHaveAttribute(
    "data-fps",
    "30",
  );
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(page.locator("canvas")).toHaveCount(2);
  await page.getByRole("button", { name: "Performance", exact: true }).click();
  await expect(page.locator("canvas")).toHaveCount(0);
  await expect(page.locator(".podium-character>img").first()).toBeVisible();
});
test("arena: failed WebGL leaves static skins and never accumulates orphan canvases", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      type: string,
      ...args: unknown[]
    ) {
      if (type.startsWith("webgl") || type === "experimental-webgl")
        return null;
      return original.apply(this, [type, ...args] as never);
    } as typeof original;
  });
  await setup(page);
  await expect(page.locator(".arena-podium")).toHaveAttribute(
    "data-characters",
    "fallback",
  );
  for (let i = 0; i < 4; i++) {
    await page
      .getByRole("button", { name: "Performance", exact: true })
      .click();
  }
  await expect(page.locator("canvas")).toHaveCount(0);
  await page.locator(".player-identity").first().click();
  await expect(page.locator(".featured-placement")).toContainText("HT1");
  await expect(page.locator("canvas")).toHaveCount(0);
});
test("arena: profile emphasizes strongest current placement and keeps peaks and actions", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await setup(page);
  await page.locator(".player-identity").first().click();
  const featured = page.locator(".featured-placement");
  await expect(featured).toContainText("Sword");
  await expect(featured).toContainText("HT1");
  const big = await featured.boundingBox(),
    small = await page
      .locator(".profile-tier-cell:not(.featured-placement)")
      .first()
      .boundingBox();
  expect(big!.width).toBeGreaterThan(small!.width * 1.5);
  await expect(page.locator(".profile-tier-grid")).toContainText("Peak HT3");
  await featured.hover();
  const details = await page.getByRole("tooltip").boundingBox();
  const skinControl = await page
    .getByRole("button", { name: "Show interactive skin", exact: true })
    .boundingBox();
  expect(details!.y).toBeGreaterThan(skinControl!.y + skinControl!.height);
  await page.getByRole("button", { name: "Change emote" }).click();
  await page.getByRole("button", { name: "Add player to comparison" }).click();
  await expect(page.locator(".comparison-tray")).toContainText("ArenaAlpha");
  expect(errors).toEqual([]);
});
test("arena: tester gallery uses genuine statuses and stats with one shared renderer", async ({
  page,
}) => {
  await setup(page);
  await page.getByRole("button", { name: "Testers", exact: true }).click();
  await expect(page.locator(".tester-dossier")).toHaveCount(3);
  await expect(page.locator(".tester-dossier").first()).toContainText("17");
  await expect(page.locator(".tester-gallery>canvas")).toHaveAttribute(
    "data-views",
    "3",
  );
  await expect(page.locator(".arena-podium>canvas")).toHaveAttribute(
    "data-running",
    "false",
  );
  await page.getByRole("button", { name: "Away 1", exact: true }).click();
  await expect(page.locator(".tester-dossier")).toHaveCount(1);
  await expect(page.locator(".tester-dossier")).toContainText("ArenaGamma");
  await page.getByRole("button", { name: "Everyone 3", exact: true }).click();
  await page
    .getByRole("combobox", { name: "Tester region" })
    .selectOption("NA");
  await expect(page.locator(".tester-dossier")).toContainText("ArenaBeta");
  await page.keyboard.press("Escape");
  await expect(page.locator("canvas")).toHaveCount(2);
});
test("arena: responsive layouts have no overflow and keep rankings one action away", async ({
  page,
}) => {
  await setup(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [320, 390, 768, 1440, 2560]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("./");
    await expect(page.locator(".player-row")).toHaveCount(3);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.getByRole("link", { name: "Explore rankings" }).click();
    await expect(page.locator(".player-row").first()).toBeInViewport();
    await page.locator(".player-identity").first().click();
    expect(
      await page
        .locator(".profile-modal")
        .evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
    await page.keyboard.press("Escape");
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./");
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze()
    ).violations,
  ).toEqual([]);
});
test("arena: stale directory never claims live availability and shrinking pages stay valid", async ({
  page,
}) => {
  await setup(page);
  let testers = Array.from({ length: 25 }, (_, i) => ({
    ...feed.testers[0],
    uuid: i.toString(16).padStart(32, "0"),
    name: "Roster" + i,
  }));
  let stale = false;
  await page.route("**/public/rankings", (r) =>
    r.fulfill({
      json: {
        ...feed,
        testers,
        testerDirectory: { checkedAt: 1, status: stale ? "stale" : "ready" },
      },
    }),
  );
  await page
    .getByRole("button", { name: "Refresh rankings", exact: true })
    .click();
  await page.getByRole("button", { name: "Testers", exact: true }).click();
  await expect(page.locator(".tester-dossier")).toHaveCount(12);
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.locator(".tester-pages")).toContainText("Page 3 / 3");
  testers = testers.slice(0, 13);
  stale = true;
  await expect(page.locator(".tester-pages")).toContainText("Page 2 / 2", {
    timeout: 10000,
  });
  await expect(page.locator(".hub-heading p")).toContainText(
    "last known available",
  );
  await expect(page.locator(".tester-state")).toContainText(
    "Last known status",
  );
  await expect(page.locator(".tester-state .live-signal")).toHaveAttribute(
    "data-live",
    "false",
  );
  await page.getByRole("button", { name: "Previous", exact: true }).click();
  await expect(page.locator(".tester-pages")).toContainText("Page 1 / 2");
});
test("arena: interface audio starts only after opt-in and mute persists", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const Native = window.AudioContext;
    Object.assign(window, { audioStarts: 0 });
    if (!Native) return;
    window.AudioContext = class extends Native {
      constructor(...args: ConstructorParameters<typeof AudioContext>) {
        super(...args);
        (window as unknown as { audioStarts: number }).audioStarts++;
      }
    };
  });
  await setup(page);
  if (!(await page.evaluate(() => typeof AudioContext === "function"))) {
    await expect(
      page.getByRole("button", { name: "Sound unavailable", exact: true }),
    ).toBeDisabled();
    return;
  }
  await page.locator(".podium-character").first().click();
  expect(
    await page.evaluate(
      () => (window as unknown as { audioStarts: number }).audioStarts,
    ),
  ).toBe(0);
  await page
    .getByRole("button", {
      name: "Sound off — enable interface sounds",
      exact: true,
    })
    .click();
  expect(
    await page.evaluate(
      () => (window as unknown as { audioStarts: number }).audioStarts,
    ),
  ).toBe(1);
  await page
    .getByRole("button", {
      name: "Sound on — mute interface sounds",
      exact: true,
    })
    .click();
  await page.reload();
  await expect(
    page.getByRole("button", {
      name: "Sound off — enable interface sounds",
      exact: true,
    }),
  ).toHaveAttribute("aria-pressed", "false");
  expect(
    await page.evaluate(
      () => (window as unknown as { audioStarts: number }).audioStarts,
    ),
  ).toBe(0);
});

test("arena: characters start automatically and Performance controls the complete character experience", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await setup(page);
  await expect(page.locator("canvas")).toHaveCount(2);
  await expect(
    page.getByRole("button", { name: "Play animations", exact: true }),
  ).toHaveCount(0);
  const podium = page.locator(".arena-podium>canvas");
  await expect(podium).toHaveAttribute("data-views", "3");
  await expect(podium).toBeVisible();
  await expect(page.locator(".podium-character").first()).toBeEnabled();
  const firstFrame = await page.locator(".podium-characters").screenshot();
  const frames = Number(await podium.getAttribute("data-frames"));
  await expect
    .poll(async () => Number(await podium.getAttribute("data-frames")))
    .toBeGreaterThan(frames + 20);
  const secondFrame = await page.locator(".podium-characters").screenshot();
  expect(firstFrame.equals(secondFrame)).toBe(false);
  await page.locator(".podium-character").first().click();
  await expect(podium).toHaveAttribute("data-impacts", "1");
  await page.getByRole("link", { name: "Explore rankings" }).click();
  await page.locator(".player-row").first().hover();
  await expect(page.locator(".ranking-rows>canvas")).toHaveAttribute(
    "data-active",
    players[0].uuid,
  );
  await page.locator(".player-row").nth(1).hover();
  await expect(page.locator(".ranking-rows>canvas")).toHaveAttribute(
    "data-active",
    players[1].uuid,
  );
  await page.locator(".player-identity").first().click();
  await expect(page.locator(".profile-appearance>canvas")).toHaveAttribute(
    "data-views",
    "1",
  );
  await page.getByRole("button", { name: "Change emote", exact: true }).click();
  await page
    .getByRole("button", { name: "Show interactive skin", exact: true })
    .click();
  await expect(page.locator(".skin-stage canvas")).toHaveAttribute(
    "data-ready",
    "true",
  );
  await page.getByRole("button", { name: "Walk", exact: true }).click();
  await expect(page.locator(".skin-stage canvas")).toHaveAttribute(
    "data-running",
    "true",
  );
  await page.getByRole("button", { name: "Close dialog", exact: true }).click();
  await page.getByRole("button", { name: "Testers", exact: true }).click();
  await expect(page.locator(".tester-gallery>canvas")).toHaveAttribute(
    "data-views",
    "3",
  );
  await page.getByRole("button", { name: "Close dialog", exact: true }).click();
  await page.getByRole("button", { name: "Performance", exact: true }).click();
  await expect(page.locator("canvas")).toHaveCount(0);
  await page.reload();
  await expect(page.locator(".podium-hint")).toContainText(
    "Performance mode is on",
  );
  await expect(page.locator("canvas")).toHaveCount(0);
  await page.getByRole("button", { name: "Performance", exact: true }).click();
  await expect(podium).toHaveAttribute("data-views", "3");
  await page.reload();
  await expect(podium).toHaveAttribute("data-views", "3");
  await expect(
    page.getByRole("button", { name: "Pause animations", exact: true }),
  ).toHaveCount(0);
});

test("arena: saved Performance mode offers one-action recovery without orphan renderers", async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("playback-test-init")) {
      localStorage.setItem("gt.effects", JSON.stringify("off"));
      sessionStorage.setItem("playback-test-init", "true");
    }
  });
  await setup(page);
  await expect(page.locator("canvas")).toHaveCount(0);
  await expect(page.locator(".podium-hint")).toContainText(
    "Performance mode is on",
  );
  await page.getByRole("button", { name: "Performance", exact: true }).click();
  await expect(page.locator(".arena-podium>canvas")).toHaveAttribute(
    "data-views",
    "3",
  );
  for (let i = 0; i < 4; i++) {
    await page
      .getByRole("button", { name: "Performance", exact: true })
      .click();
    await page
      .getByRole("button", { name: "Performance", exact: true })
      .click();
  }
  await expect(page.locator("canvas")).toHaveCount(2);
  await expect(page.locator(".arena-podium>canvas")).toHaveAttribute(
    "data-views",
    "3",
  );
});

test("arena: choosing Ultra explicitly enables characters and Retry recovers a transient graphics failure", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    Object.assign(window, { blockTestWebGL: true });
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      type: string,
      ...args: unknown[]
    ) {
      if (
        (type.startsWith("webgl") || type === "experimental-webgl") &&
        (window as unknown as { blockTestWebGL: boolean }).blockTestWebGL
      )
        return null;
      return original.apply(this, [type, ...args] as never);
    } as typeof original;
  });
  await setup(page);
  await page
    .getByRole("banner")
    .getByRole("button", { name: "Visual settings", exact: true })
    .click();
  await page.getByRole("button", { name: /Ultra \/ Full experience/ }).click();
  await page.getByRole("button", { name: "Close dialog", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Retry animations", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".podium-hint")).toContainText("3D is unavailable");
  await expect(page.locator("canvas")).toHaveCount(0);
  await page.evaluate(() => Object.assign(window, { blockTestWebGL: false }));
  await page
    .getByRole("button", { name: "Retry animations", exact: true })
    .click();
  await expect(page.locator(".arena-podium>canvas")).toHaveAttribute(
    "data-views",
    "3",
  );
  await expect(page.locator(".podium-character").first()).toBeEnabled();
  await page.locator(".podium-character").first().click();
  await expect(page.locator(".arena-podium>canvas")).toHaveAttribute(
    "data-impacts",
    "1",
  );
  await page.getByRole("link", { name: "Explore rankings" }).click();
  await page.locator(".player-row").first().hover();
  await expect(page.locator(".ranking-rows>canvas")).toHaveAttribute(
    "data-views",
    "1",
  );
});

test("arena: compact tier notes replace each other immediately and mace players use no custom prop", async ({
  page,
}) => {
  await setup(page);
  const tiers = page.locator(".player-row").first().locator(".mode-placement");
  for (let i = 0; i < 8; i++) {
    await tiers.nth(i).hover();
    await expect(page.getByRole("tooltip")).toHaveCount(1);
    const box = await page.getByRole("tooltip").boundingBox();
    expect(box!.width).toBeLessThanOrEqual(220);
    expect(box!.height).toBeLessThan(230);
  }
  await page.getByRole("tab", { name: "Mace", exact: true }).click();
  await page.locator(".arena-podium").scrollIntoViewIfNeeded();
  await expect(page.locator(".arena-podium>canvas")).toHaveAttribute(
    "data-views",
    "2",
  );
  await expect(page.locator(".arena-podium [data-held-item=none]")).toHaveCount(
    2,
  );
  await expect(page.locator(".arena-contender")).toHaveCount(2);
});
