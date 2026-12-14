import test from "node:test";
import assert from "node:assert/strict";
import { profileCardData } from "../src/profileCard.ts";
import type { Player } from "../src/model.ts";
test("share cards use current points, preserve missing modes and create a real profile link", () => {
  const player: Player = {
    uuid: "a".repeat(32),
    name: "ShareTest",
    region: "EU",
    tiers: {
      sword: { tier: "LT3", peak: "HT1", updatedAt: 1 },
      mace: { tier: "HT4", peak: "HT2", updatedAt: 1 },
    },
  };
  const data = profileCardData(player);
  assert.equal(data.score, 10);
  assert.equal(data.title, "Challenger");
  assert.equal(data.modes.length, 8);
  assert.deepEqual(
    data.modes.find((m) => m.name === "Sword"),
    { name: "Sword", color: "#9bdedf", tier: "LT3", points: 6 },
  );
  assert.equal(data.modes.find((m) => m.name === "Crystal")?.tier, null);
  assert.equal(new URL(data.url).searchParams.get("player"), player.uuid);
  assert.deepEqual(player.tiers.sword, {
    tier: "LT3",
    peak: "HT1",
    updatedAt: 1,
  });
});
