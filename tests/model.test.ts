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

test("Asian players and queues are accepted and shareable filters retain AS", () => {
  const feed = publicFeed();
  const asia = { ...alice, region: "AS" as const };
  assert.equal(
    validateFeed({
      ...feed,
      players: [asia],
      queues: [{ mode: "sword", region: "AS", testers: 1, waiting: 2 }],
    }),
    true,
  );
  assert.equal(readFilters("?region=AS").region, "AS");
  assert.match(filterSearch({ ...DEFAULT_FILTERS, region: "AS" }), /region=AS/);
  assert.equal(
    ranked([alice, asia], { ...DEFAULT_FILTERS, region: "AS" }).length,
    1,
  );
});

test("optional test provenance and tester activity validate without requiring invented history", () => {
  const feed = publicFeed(),
    tester = { uuid: "d".repeat(32), name: "RealTester" };
  const placement = {
    tier: "HT3",
    peak: "HT2",
    updatedAt: 100,
    lastTest: { at: 90, tier: "HT3", tester },
  };
  const active = {
    ...tester,
    region: "AS",
    modes: ["sword"],
    status: "available",
    completedTests: 2,
  };
  const value = {
    ...feed,
    players: [{ ...alice, tiers: { sword: placement } }],
    testers: [active],
  };
  assert.equal(validateFeed(value), true);
  assert.equal(
    validateFeed({ ...value, testers: [{ ...active, status: "online" }] }),
    false,
  );
  assert.equal(
    validateFeed({ ...value, testers: [{ ...active, completedTests: -1 }] }),
    false,
  );
  assert.equal(
    validateFeed({ ...value, testers: [{ ...active, modes: ["admin"] }] }),
    false,
  );
  assert.equal(
    validateFeed({
      ...value,
      players: [
        {
          ...alice,
          tiers: {
            sword: {
              ...placement,
              lastTest: {
                at: 90,
                tier: "HT3",
                tester: { uuid: "discord-id", name: "Fake" },
              },
            },
          },
        },
      ],
    }),
    false,
  );
  assert.equal(validateFeed(feed), true);
});
test("overall scores sum current tiers, never peaks", () => {
  assert.equal(points(alice), 26);
  assert.equal(points(alice, "sword"), 10);
  assert.equal(points(alice, "uhc"), 0);
});

test("rank search uses the published mode rank and still respects region filters", () => {
  assert.equal(
    ranked([alice, bob], { ...DEFAULT_FILTERS, query: "#2" })[0]?.name,
    "AlicePvP",
  );
  assert.equal(
    ranked([alice, bob], { ...DEFAULT_FILTERS, query: " #2 ", region: "NA" })
      .length,
    0,
  );
  assert.equal(
    ranked([alice, bob], { ...DEFAULT_FILTERS, query: "#999" }).length,
    0,
  );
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
    sync: {
      checkedAt: 1,
      intervalSeconds: 3,
      roleCheckSeconds: 5,
      status: "ready",
    },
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
test("complete backend feeds accept placements, removals, sync states and empty queues", () => {
  const feed = publicFeed();
  assert.equal(validateFeed(feed), true);
  assert.equal(
    validateFeed({ ...feed, events: [{ ...feed.events[0], tier: null }] }),
    true,
  );
  assert.equal(
    validateFeed({ ...feed, sync: { ...feed.sync, status: "syncing" } }),
    true,
  );
  assert.equal(
    validateFeed({
      ...feed,
      players: [],
      events: [],
      queues: [],
      updatedAt: 0,
    }),
    true,
  );
});

function publicFeed() {
  return {
    players: [alice],
    events: [
      {
        id: "1",
        uuid: alice.uuid,
        name: alice.name,
        region: "EU",
        mode: "sword",
        tier: "HT3",
        at: 100,
      },
    ],
    updatedAt: 100,
    sync: {
      checkedAt: 0,
      intervalSeconds: 3,
      roleCheckSeconds: 5,
      status: "ready",
    },
    queues: [{ mode: "sword", region: "EU", testers: 0, waiting: 2 }],
  };
}

test("malformed nested feed records are rejected without throwing", () => {
  const feed = publicFeed();
  const malformed: unknown[] = [null, undefined, [], "feed", 1];
  for (const field of ["players", "events", "queues", "sync"] as const)
    for (const value of [null, undefined, {}, "invalid", 1])
      malformed.push({ ...feed, [field]: value });
  for (const field of ["players", "events", "queues"] as const)
    for (const value of [null, undefined, [], "invalid", 1])
      malformed.push({ ...feed, [field]: [value] });
  for (const tiers of [
    null,
    [],
    "invalid",
    { overall: { tier: "HT3", peak: "HT3", updatedAt: 1 } },
    { sword: null },
  ])
    malformed.push({ ...feed, players: [{ ...alice, tiers }] });
  for (const value of malformed) {
    assert.doesNotThrow(() => validateFeed(value));
    assert.equal(validateFeed(value), false);
  }
});

test("queue counts must be finite nonnegative safe integers for a supported mode and region", () => {
  const feed = publicFeed(),
    queue = feed.queues[0];
  for (const field of ["testers", "waiting"] as const)
    for (const value of [
      -1,
      0.5,
      NaN,
      Infinity,
      Number.MAX_SAFE_INTEGER + 1,
      "2",
      null,
      undefined,
    ])
      assert.equal(
        validateFeed({ ...feed, queues: [{ ...queue, [field]: value }] }),
        false,
        `${field}: ${String(value)}`,
      );
  for (const mode of ["overall", "admin", null, undefined])
    assert.equal(
      validateFeed({ ...feed, queues: [{ ...queue, mode }] }),
      false,
    );
  for (const region of ["all", "AU", null, undefined])
    assert.equal(
      validateFeed({ ...feed, queues: [{ ...queue, region }] }),
      false,
    );
});

test("event identity, mode, region, tier and timestamps are validated", () => {
  const feed = publicFeed(),
    event = feed.events[0];
  const invalid = {
    id: [undefined, null, "", 1],
    uuid: [null, 1, "not-a-uuid"],
    name: [null, 1, "<script>"],
    region: [undefined, "all", "AU"],
    mode: [undefined, "overall", "admin"],
    tier: [undefined, "OWNER", 3],
    at: [undefined, null, -1, NaN, Infinity, "100"],
  };
  for (const [field, values] of Object.entries(invalid))
    for (const value of values)
      assert.equal(
        validateFeed({ ...feed, events: [{ ...event, [field]: value }] }),
        false,
        `${field}: ${String(value)}`,
      );
});

test("sync metadata and placement timestamps reject incomplete or nonfinite values", () => {
  const feed = publicFeed();
  for (const field of ["intervalSeconds", "roleCheckSeconds"] as const)
    for (const value of [undefined, null, 0, -1, NaN, Infinity, "3"])
      assert.equal(
        validateFeed({ ...feed, sync: { ...feed.sync, [field]: value } }),
        false,
        `${field}: ${String(value)}`,
      );
  for (const status of [undefined, null, "offline", 1])
    assert.equal(
      validateFeed({ ...feed, sync: { ...feed.sync, status } }),
      false,
    );
  for (const value of [undefined, null, -1, NaN, Infinity, "100"]) {
    assert.equal(validateFeed({ ...feed, updatedAt: value }), false);
    assert.equal(
      validateFeed({ ...feed, sync: { ...feed.sync, checkedAt: value } }),
      false,
    );
    assert.equal(
      validateFeed({
        ...feed,
        players: [
          {
            ...alice,
            tiers: { sword: { tier: "HT3", peak: "HT2", updatedAt: value } },
          },
        ],
      }),
      false,
    );
  }
});
test("time labels do not claim future updates or show negative durations", () => {
  assert.equal(relativeTime(10000, 1), "Just now");
  assert.equal(relativeTime(0, 120000), "2m ago");
});
