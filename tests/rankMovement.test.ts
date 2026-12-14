import test from "node:test";
import assert from "node:assert/strict";
import { rankingSnapshot, changedPositions } from "../src/rankMovement.ts";
import type { Player } from "../src/model.ts";
const a: Player = {
  uuid: "a".repeat(32),
  name: "AlphaTest",
  region: "EU",
  tiers: { sword: { tier: "LT3", peak: "HT1", updatedAt: 1 } },
};
const b: Player = {
  uuid: "b".repeat(32),
  name: "BravoTest",
  region: "NA",
  tiers: { sword: { tier: "HT3", peak: "HT3", updatedAt: 1 } },
};
test("observed movement follows complete selected-mode ranks before filters", () => {
  const before = rankingSnapshot([a, b], "sword");
  const after = rankingSnapshot(
    [{ ...a, tiers: { sword: { tier: "HT2", peak: "HT1", updatedAt: 2 } } }, b],
    "sword",
  );
  assert.deepEqual(changedPositions(before, after, 42).get(a.uuid), {
    places: 1,
    points: 22,
    observedAt: 42,
  });
  assert.deepEqual(changedPositions(before, after, 42).get(b.uuid), {
    places: -1,
    points: 0,
    observedAt: 42,
  });
  assert.equal(after.get(b.uuid)?.rank, 2);
});
test("initial, unchanged, absent and newly arriving players do not invent movement", () => {
  const snapshot = rankingSnapshot([a, b], "overall");
  assert.equal(changedPositions(new Map(), snapshot, 42).size, 0);
  assert.equal(changedPositions(snapshot, snapshot, 42).size, 0);
  assert.equal(changedPositions(snapshot, new Map(), 42).size, 0);
  const newcomer = { ...b, uuid: "c".repeat(32), name: "CharlieTest" };
  assert.equal(
    changedPositions(
      snapshot,
      rankingSnapshot([a, b, newcomer], "overall"),
      42,
    ).has(newcomer.uuid),
    false,
  );
});
