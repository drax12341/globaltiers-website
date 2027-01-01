import { test } from "node:test";
import assert from "node:assert/strict";
import { Vector3 } from "three";
import { minecraftGripMatrix, itemGeometry } from "../src/graphics/itemGrip.ts";

test("sword handle sits inside the fist rather than centring the blade on it", () => {
  const grip = minecraftGripMatrix("sword");
  // The texture's lower-left handle occupies model pixels around (-5,-5).
  const handle = new Vector3(-5, -5, 0).applyMatrix4(grip);
  assert.ok(handle.distanceTo(new Vector3(-1, -9, 0)) < 1);
  const tip = new Vector3(5, 5, 0).applyMatrix4(grip);
  assert.ok(tip.z > handle.z + 10);
  const normal = new Vector3(0, 0, 1).transformDirection(grip);
  assert.ok(normal.distanceTo(new Vector3(1, 0, 0)) < 1e-8);
});

test("ordinary items rest across the palm; slim-arm grip follows its narrower fist", () => {
  for (const kind of ["sword", "pearl"] as const) {
    const classic = new Vector3().applyMatrix4(minecraftGripMatrix(kind));
    const slim = new Vector3().applyMatrix4(minecraftGripMatrix(kind, true));
    assert.ok(slim.sub(classic).distanceTo(new Vector3(0.5, 0, 0)) < 1e-8);
  }
  const normal = new Vector3(0, 0, 1).transformDirection(
    minecraftGripMatrix("pearl"),
  );
  assert.ok(normal.distanceTo(new Vector3(0, 1, 0)) < 1e-8);
});

test("pixel items have front, back and exposed edges without internal walls", () => {
  const single = itemGeometry([255, 255, 255, 255], 1, 1);
  assert.equal(single.getAttribute("position").count, 24);
  assert.equal(single.index?.count, 36);
  single.computeBoundingBox();
  assert.deepEqual(single.boundingBox?.min.toArray(), [-8, -8, -0.5]);
  assert.deepEqual(single.boundingBox?.max.toArray(), [8, 8, 0.5]);
  const adjacent = itemGeometry([255, 255, 255, 255, 255, 255, 255, 255], 2, 1);
  assert.equal(adjacent.getAttribute("position").count, 40);
  assert.equal(adjacent.index?.count, 60);
  const clear = itemGeometry([0, 0, 0, 0], 1, 1);
  assert.equal(clear.getAttribute("position").count, 0);
  for (const geometry of [single, adjacent, clear]) geometry.dispose();
});
