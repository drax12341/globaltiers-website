import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ranked,
  DEFAULT_FILTERS,
  readFilters,
  filterSearch,
  type Player,
} from "../src/model.ts";
const players: Player[] = [
  {
    uuid: "a".repeat(32),
    name: "Zed",
    region: "EU",
    tiers: { sword: { tier: "HT2", peak: "HT1", updatedAt: 10 } },
  },
  {
    uuid: "b".repeat(32),
    name: "Ace",
    region: "NA",
    tiers: { sword: { tier: "HT3", peak: "HT2", updatedAt: 20 } },
  },
];
test("tier filtering uses current placements and preserves global ranks", () => {
  assert.deepEqual(
    ranked(players, { ...DEFAULT_FILTERS, tier: "HT3" }).map((p) => p.rank),
    [2],
  );
  assert.equal(ranked(players, { ...DEFAULT_FILTERS, tier: "HT1" }).length, 0);
  assert.equal(
    ranked(players, { ...DEFAULT_FILTERS, mode: "mace", tier: "HT2" }).length,
    0,
  );
});
test("alternate sorts preserve rank and do not mutate source data", () => {
  for (const sort of ["name", "recent"] as const)
    assert.deepEqual(
      ranked(players, { ...DEFAULT_FILTERS, sort }).map((p) => p.rank),
      [2, 1],
    );
  assert.equal(players[0].name, "Zed");
});
test("advanced filters round trip and reject unsupported values", () => {
  const filters = {
    ...DEFAULT_FILTERS,
    tier: "LT2" as const,
    sort: "recent" as const,
  };
  assert.deepEqual(readFilters(filterSearch(filters)), filters);
  assert.deepEqual(readFilters("?tier=HT0&sort=script"), DEFAULT_FILTERS);
});
