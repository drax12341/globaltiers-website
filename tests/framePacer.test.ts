import test from "node:test";
import assert from "node:assert/strict";
import { FramePacer } from "../src/graphics/framePacer.ts";
test("arena cadence stays near its cap across 60, 120, 144 and 165Hz schedules", () => {
  for (const displayHz of [60, 120, 144, 165])
    for (const cap of [30, 60]) {
      const pacer = new FramePacer(cap);
      let count = 0;
      for (let i = 0; i < displayHz * 10; i++)
        if (pacer.step((i * 1000) / displayHz) !== null) count++;
      assert.ok(
        Math.abs(count - cap * 10) <= 1,
        `${displayHz}Hz / cap ${cap}: ${count} frames`,
      );
    }
});
test("resume resets elapsed time and stalled frames cannot integrate hidden-tab time", () => {
  const pacer = new FramePacer(60);
  assert.equal(pacer.step(0), 0);
  assert.equal(pacer.step(5), null);
  assert.equal(pacer.step(5000), 1 / 30);
  pacer.reset();
  assert.equal(pacer.step(100000), 0);
  pacer.setRate(30);
  assert.equal(pacer.step(100010), 0);
  assert.equal(pacer.step(100020), null);
});
