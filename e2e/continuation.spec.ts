import { openAdvancedTools } from "./actions";
import { test, expect } from "@playwright/test";
import { readFile, mkdir, copyFile } from "node:fs/promises";

const alpha = {
  uuid: "a".repeat(32),
  name: "AlphaSession",
  region: "EU",
  tiers: { sword: { tier: "LT3", peak: "HT1", updatedAt: 100 } },
};
const bravo = {
  uuid: "b".repeat(32),
  name: "BravoSession",
  region: "NA",
  tiers: { sword: { tier: "HT3", peak: "HT3", updatedAt: 100 } },
};
const sample = (players: unknown[]) => ({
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
});
test.beforeEach(async ({ page }) => {
  await page.route("**/mc-heads.net/**", (route) =>
    route.fulfill({
      contentType: "image/svg+xml",
      headers: { "Access-Control-Allow-Origin": "*" },
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><path fill="#d5b68f" d="M0 0h64v64H0z"/><path fill="#263a32" d="M12 16h12v10H12zm28 0h12v10H40z"/></svg>',
    }),
  );
  await page.route("**/public/rankings", (route) =>
    route.fulfill({ json: sample([alpha, bravo]) }),
  );
});

test("session movements use real complete snapshots and ignore presentation filters", async ({
  page,
}) => {
  let published = [alpha, bravo];
  await page.route("**/public/rankings", (route) =>
    route.fulfill({ json: sample(published) }),
  );
  await page.goto("./?mode=sword");
  await expect(page.locator(".player-row")).toHaveCount(2);
  await expect(page.locator(".rank-movement")).toHaveCount(0);
  await page.getByRole("button", { name: "EU", exact: true }).click();
  await expect(page.locator(".rank-number")).toHaveText("2");
  await openAdvancedTools(page);
  await page
    .getByRole("combobox", { name: "Sort rankings" })
    .selectOption("name");
  await expect(page.locator(".rank-movement")).toHaveCount(0);
  published = [
    {
      ...alpha,
      tiers: { sword: { tier: "HT2", peak: "HT1", updatedAt: 200 } },
    },
    bravo,
  ];
  await page
    .getByRole("button", { name: "Refresh rankings", exact: true })
    .click();
  await expect(page.locator(".rank-movement")).toHaveText("1");
  await expect(page.locator(".point-movement")).toHaveText("+22 pts");
  await page.getByRole("button", { name: "All regions", exact: true }).click();
  await expect(page.locator(".rank-movement.movement-up")).toHaveCount(1);
  await expect(page.locator(".rank-movement.movement-down")).toHaveCount(1);
  await page.getByRole("tab", { name: "Overall", exact: true }).click();
  await expect(page.locator(".rank-movement")).toHaveCount(0);
});

test("identical polls do not extend a movement beyond its one-minute scope", async ({
  page,
}) => {
  await page.clock.install();
  let published = [alpha, bravo];
  await page.route("**/public/rankings", (route) =>
    route.fulfill({ json: sample(published) }),
  );
  await page.goto("./?mode=sword");
  await expect(page.locator(".player-row")).toHaveCount(2);
  published = [
    {
      ...alpha,
      tiers: { sword: { tier: "HT2", peak: "HT1", updatedAt: 200 } },
    },
    bravo,
  ];
  await page
    .getByRole("button", { name: "Refresh rankings", exact: true })
    .click();
  await expect(page.locator(".rank-movement")).toHaveCount(2);
  await page.clock.fastForward(61000);
  await expect(page.locator(".rank-movement")).toHaveCount(0);
});

test("tier details are keyboard accessible, dismissible and stay within the phone viewport", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./?player=" + alpha.uuid);
  const tier = page.locator(".profile-tier-trigger").first();
  await tier.focus();
  const tooltip = page.getByRole("tooltip");
  await expect(tooltip).toContainText("6 points");
  await expect(tier).toHaveAttribute("aria-describedby", /\S+/);
  const describedBy = await tier.getAttribute("aria-describedby");
  expect(describedBy).toBeTruthy();
  const bounds = await tooltip.boundingBox();
  expect(bounds!.x).toBeGreaterThanOrEqual(0);
  expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(390);
  const tierBounds = await tier.boundingBox();
  const center = tierBounds!.x + tierBounds!.width / 2;
  expect(bounds!.x).toBeLessThanOrEqual(center);
  expect(bounds!.x + bounds!.width).toBeGreaterThanOrEqual(center);
  // A transformed/scrolling dialog must not detach the fixed tooltip. Large
  // profile cards may overlap the tier area on phones to preserve readable
  // details without covering the profile's controls above it.
  await expect
    .poll(async () => {
      const a = await tier.boundingBox(),
        b = await tooltip.boundingBox();
      return Math.max(a!.y - (b!.y + b!.height), b!.y - (a!.y + a!.height), 0);
    })
    .toBeLessThan(20);
  const control = await page
    .getByRole("button", { name: "Show interactive skin", exact: true })
    .boundingBox();
  const visibleDetails = await tooltip.boundingBox();
  expect(visibleDetails!.y).toBeGreaterThan(control!.y + control!.height);
  expect(visibleDetails!.y + visibleDetails!.height).toBeLessThanOrEqual(844);
  await page.keyboard.press("Escape");
  await expect(tooltip).toHaveCount(0);
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("profile card downloads a real PNG with current public data and usable image fallbacks", async ({
  page,
}) => {
  await page.route("**/mc-heads.net/**", (route) => route.abort());
  await page.goto("./?player=" + alpha.uuid);
  await expect(
    page.getByRole("heading", { name: alpha.name, exact: true }),
  ).toBeVisible();
  const download = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Download player profile card", exact: true })
    .click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("globaltiers-AlphaSession.png");
  const path = await file.path();
  expect(path).toBeTruthy();
  const bytes = await readFile(path!);
  expect(bytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
  expect(bytes.readUInt32BE(16)).toBe(1200);
  expect(bytes.readUInt32BE(20)).toBe(720);
  await mkdir("artifacts/continuation", { recursive: true });
  await copyFile(path!, "artifacts/continuation/profile-card-fixture.png");
  await expect(
    page.getByRole("status").filter({ hasText: "Profile card saved" }),
  ).toBeVisible();
});
