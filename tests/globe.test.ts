import { test } from "node:test";
import assert from "node:assert/strict";
import { projectPoint } from "../src/globeGeometry.ts";

test("orthographic globe shows the facing hemisphere and rotates geography", () => {
  const front = projectPoint(0, 0, 0, 0);
  assert.ok(Math.abs(front.x) < 1e-8 && Math.abs(front.y) < 1e-8);
  assert.ok(front.z > 0.99);
  assert.ok(projectPoint(180, 0, 0, 0).z < 0);
  const rotated = projectPoint(90, 0, Math.PI / 2, 0);
  assert.ok(Math.abs(rotated.x) < 1e-8 && rotated.z > 0.99);
  assert.ok(projectPoint(0, 90, 0, 0).y < -0.99);
});

test("projection remains finite at poles, horizons and repeated rotations", () => {
  for (const lat of [-90, -45, 0, 45, 90])
    for (const lon of [-180, -90, 0, 90, 180]) {
      const p = projectPoint(lon, lat, Math.PI * 17, 0.3);
      assert.ok(Object.values(p).every(Number.isFinite));
      assert.ok(Math.abs(p.x * p.x + p.y * p.y + p.z * p.z - 1) < 1e-8);
    }
});
