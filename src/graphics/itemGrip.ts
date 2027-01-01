import * as T from "three";

export type HeldItem = "sword" | "pearl";
// Vanilla 1.21.11 models/item/{handheld,generated}.json, in model pixels.
export const ITEM_DISPLAY = {
  sword: { rotation: [0, -90, 55], translation: [0, 4, 0.5], scale: 0.85 },
  pearl: { rotation: [0, 0, 0], translation: [0, 3, 1], scale: 0.55 },
} as const;
export const ITEM_ARM_PITCH = -Math.PI / 10;

export function minecraftGripMatrix(kind: HeldItem, slim = false) {
  const display = ITEM_DISPLAY[kind],
    radians = Math.PI / 180;
  // Entity model Y-down/Z-back -> skinview3d Y-up/Z-forward, then the
  // vanilla hand-layer rotations and (1,2,-10) pixel hand attachment.
  const matrix = new T.Matrix4()
    .makeRotationX(Math.PI)
    .multiply(new T.Matrix4().makeRotationX(-Math.PI / 2))
    .multiply(new T.Matrix4().makeRotationY(Math.PI))
    .multiply(new T.Matrix4().makeTranslation(1, 2, -10))
    .multiply(
      new T.Matrix4().makeTranslation(
        display.translation[0],
        display.translation[1],
        display.translation[2],
      ),
    )
    .multiply(
      new T.Matrix4().makeRotationFromEuler(
        new T.Euler(
          ...(display.rotation.map((v) => v * radians) as [
            number,
            number,
            number,
          ]),
          "XYZ",
        ),
      ),
    )
    .multiply(
      new T.Matrix4().makeScale(display.scale, display.scale, display.scale),
    );
  if (slim) matrix.premultiply(new T.Matrix4().makeTranslation(0.5, 0, 0));
  return matrix;
}
export function applyMinecraftGrip(
  item: T.Object3D,
  kind: HeldItem,
  slim = false,
) {
  minecraftGripMatrix(kind, slim).decompose(
    item.position,
    item.quaternion,
    item.scale,
  );
}

/** Pixel silhouette extruded by one model pixel, like generated item models.
 * One geometry/material/draw call, not a separate mesh per texture pixel. */
export function itemGeometry(
  rgba: ArrayLike<number>,
  width: number,
  height: number,
) {
  const positions: number[] = [],
    uv: number[] = [],
    colors: number[] = [],
    indices: number[] = [];
  const opaque = (x: number, y: number) =>
    x >= 0 &&
    y >= 0 &&
    x < width &&
    y < height &&
    rgba[(y * width + x) * 4 + 3] > 127;
  const quad = (corners: number[][], x: number, y: number, shade: number) => {
    const offset = positions.length / 3;
    for (const corner of corners) {
      positions.push(...corner);
      uv.push((x + 0.5) / width, 1 - (y + 0.5) / height);
      colors.push(shade, shade, shade);
    }
    indices.push(
      offset,
      offset + 1,
      offset + 2,
      offset,
      offset + 2,
      offset + 3,
    );
  };
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      if (opaque(x, y)) {
        const l = (x / width) * 16 - 8,
          r = ((x + 1) / width) * 16 - 8,
          t = 8 - (y / height) * 16,
          b = 8 - ((y + 1) / height) * 16;
        quad(
          [
            [l, b, 0.5],
            [r, b, 0.5],
            [r, t, 0.5],
            [l, t, 0.5],
          ],
          x,
          y,
          1,
        );
        quad(
          [
            [r, b, -0.5],
            [l, b, -0.5],
            [l, t, -0.5],
            [r, t, -0.5],
          ],
          x,
          y,
          1,
        );
        if (!opaque(x - 1, y))
          quad(
            [
              [l, b, -0.5],
              [l, b, 0.5],
              [l, t, 0.5],
              [l, t, -0.5],
            ],
            x,
            y,
            0.65,
          );
        if (!opaque(x + 1, y))
          quad(
            [
              [r, b, 0.5],
              [r, b, -0.5],
              [r, t, -0.5],
              [r, t, 0.5],
            ],
            x,
            y,
            0.65,
          );
        if (!opaque(x, y - 1))
          quad(
            [
              [l, t, 0.5],
              [r, t, 0.5],
              [r, t, -0.5],
              [l, t, -0.5],
            ],
            x,
            y,
            0.85,
          );
        if (!opaque(x, y + 1))
          quad(
            [
              [l, b, -0.5],
              [r, b, -0.5],
              [r, b, 0.5],
              [l, b, 0.5],
            ],
            x,
            y,
            0.55,
          );
      }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}
