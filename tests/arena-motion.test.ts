import { test } from "node:test";
import assert from "node:assert/strict";
import {
  characterPose,
  EMOTES,
  emoteFor,
  blendFactor,
} from "../src/characterMotion.ts";
import { validateFeed } from "../src/model.ts";
test("original emotes remain finite and bounded across long sessions", () => {
  for (const emote of EMOTES) {
    for (let t = 0; t < 1000; t += 0.37) {
      const p = characterPose(t, emote);
      const values = [
        p.x,
        p.y,
        p.turn,
        p.lean,
        p.head,
        ...p.arms,
        ...p.legs,
        p.item,
      ];
      assert.ok(values.every(Number.isFinite));
      assert.ok(values.every((v) => Math.abs(v) < 4));
    }
    assert.equal(characterPose(10, emote, 0).x, 0);
  }
});
test("emote selection is deterministic and cycles through all six routines", () => {
  const uuid = "abcdef1234567890abcdef1234567890";
  assert.equal(emoteFor(uuid), emoteFor(uuid));
  assert.equal(new Set(EMOTES.map((_, i) => emoteFor(uuid, i))).size, 6);
});
test("pose damping converges consistently at 30, 60 and 144Hz and clamps resume gaps", () => {
  const values = [30, 60, 144].map((fps) => {
    let v = 0;
    for (let i = 0; i < fps; i++) v += (1 - v) * blendFactor(1 / fps);
    return v;
  });
  assert.ok(Math.max(...values) - Math.min(...values) < 0.00001);
  assert.equal(blendFactor(10), blendFactor(0.05));
  assert.equal(blendFactor(-1), 0);
});
test("tester directory accepts genuine away/assigned fields and rejects malformed extensions", () => {
  const tester = {
    uuid: "a".repeat(32),
    name: "RealTester",
    region: "EU",
    modes: ["sword"],
    assignedModes: ["sword"],
    queueModes: [],
    status: "away",
    completedTests: 4,
  };
  const feed = {
    players: [],
    events: [],
    queues: [],
    testers: [tester],
    testerDirectory: { checkedAt: 1, status: "ready" },
    updatedAt: 1,
    sync: {
      checkedAt: 1,
      intervalSeconds: 3,
      roleCheckSeconds: 5,
      status: "ready",
    },
  };
  assert.ok(validateFeed(feed));
  for (const patch of [
    { status: "soon" },
    { assignedModes: ["invalid"] },
    { queueModes: ["overall"] },
    { completedTests: -1 },
  ])
    assert.equal(
      validateFeed({ ...feed, testers: [{ ...tester, ...patch }] }),
      false,
    );
  assert.equal(
    validateFeed({
      ...feed,
      testerDirectory: { checkedAt: NaN, status: "ready" },
    }),
    false,
  );
});
