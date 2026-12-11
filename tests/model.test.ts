import { test } from "node:test";
import assert from "node:assert/strict";
import {
  points,
  ranked,
  readFilters,
  filterSearch,
  DEFAULT_FILTERS,
  validateFeed,
  relativeTime,
  type Player,
} from "../src/model.ts";
const alice: Player = {
  uuid: "a".repeat(32),
  name: "AlicePvP",
  region: "EU",
  tiers: {
    sword: { tier: "HT3", peak: "HT2", updatedAt: 100 },
    mace: { tier: "LT2", peak: "LT2", updatedAt: 100 },
  },
};
const bob: Player = {
  uuid: "b".repeat(32),
  name: "BobPvP",
  region: "NA",
  tiers: { sword: { tier: "HT2", peak: "HT2", updatedAt: 200 } },
};
test("overall scores sum current tiers, never peaks", () => {
  assert.equal(points(alice), 26);
  assert.equal(points(alice, "sword"), 10);
  assert.equal(points(alice, "uhc"), 0);
});

test("rank search uses the published mode rank and still respects region filters", () => {
  assert.equal(ranked([alice,bob],{...DEFAULT_FILTERS,query:'#2'})[0]?.name,'AlicePvP');
  assert.equal(ranked([alice,bob],{...DEFAULT_FILTERS,query:' #2 ',region:'NA'}).length,0);
  assert.equal(ranked([alice,bob],{...DEFAULT_FILTERS,query:'#999'}).length,0);
});
test("rank filters preserve global position and combine region, search and watchlist", () => {
  const result = ranked(
    [alice, bob],
    { ...DEFAULT_FILTERS, region: "EU", query: "alice", watchlist: true },
    [alice.uuid],
  );
  assert.equal(result.length, 1);
  assert.equal(result[0].rank, 2);
  assert.equal(
    ranked([alice, bob], { ...DEFAULT_FILTERS, mode: "uhc" }).length,
    0,
  );
});
test("ties resolve deterministically by name and UUID", () => {
  const other = { ...alice, name: "ZedPvP", uuid: "c".repeat(32) };
  assert.equal(ranked([other, alice], DEFAULT_FILTERS)[0].name, alice.name);
});
test("filters and player deep links round trip safely", () => {
  const filters = {
    ...DEFAULT_FILTERS,
    mode: "mace" as const,
    region: "EU" as const,
    query: "Alice",
    watchlist: true,
  };
  assert.deepEqual(readFilters(filterSearch(filters, alice.uuid)), filters);
  assert.deepEqual(readFilters("?mode=admin&region=moon"), DEFAULT_FILTERS);
});
test("malformed public data is rejected and empty data is valid", () => {
  const feed = {
    players: [],
    events: [],
    updatedAt: 1,
    sync: { checkedAt: 1 },
    queues: [],
  };
  assert.ok(validateFeed(feed));
  assert.equal(
    validateFeed({ ...feed, players: [{ ...alice, name: "<script>" }] }),
    false,
  );
  assert.equal(
    validateFeed({
      ...feed,
      players: [
        {
          ...alice,
          tiers: { sword: { tier: "OWNER", peak: "HT1", updatedAt: 1 } },
        },
      ],
    }),
    false,
  );
});
test("time labels do not claim future updates or show negative durations", () => {
  assert.equal(relativeTime(10000, 1), "Just now");
  assert.equal(relativeTime(0, 120000), "2m ago");
});
