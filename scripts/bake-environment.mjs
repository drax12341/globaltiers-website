import { chromium } from "@playwright/test";
import { writeFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";
const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
});
const page = await browser.newPage();
await page.route("**/public/rankings", (route) => route.abort());
await page.goto("http://127.0.0.1:5173/globaltiers-website/");
const data = await page.evaluate(async () => {
  const T =
    await import("/globaltiers-website/node_modules/three/build/three.module.js");
  const { RoomEnvironment } =
    await import("/globaltiers-website/node_modules/three/examples/jsm/environments/RoomEnvironment.js");
  const renderer = new T.WebGLRenderer();
  const pmrem = new T.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const cube = new T.WebGLCubeRenderTarget(64, { type: T.HalfFloatType });
  const camera = new T.CubeCamera(0.1, 100, cube);
  camera.update(renderer, room);
  const target = pmrem.fromCubemap(cube.texture);
  const pixels = new Uint16Array(target.width * target.height * 4);
  renderer.readRenderTargetPixels(
    target,
    0,
    0,
    target.width,
    target.height,
    pixels,
  );
  const result = {
    width: target.width,
    height: target.height,
    pixels: Array.from(pixels),
  };
  target.dispose();
  cube.dispose();
  room.dispose();
  pmrem.dispose();
  renderer.dispose();
  return result;
});
if (!data.pixels.some((v) => v > 0)) throw Error("Empty reflection bake");
const header = new Uint32Array([data.width, data.height, 156]);
const bytes = Buffer.concat([
  Buffer.from(header.buffer),
  Buffer.from(new Uint16Array(data.pixels).buffer),
]);
const compressed = gzipSync(bytes, { level: 9 });
await writeFile("public/scene/studio.pmrem.bin", compressed);
console.log(
  JSON.stringify({
    width: data.width,
    height: data.height,
    rawBytes: bytes.length,
    compressedBytes: compressed.length,
  }),
);
await browser.close();
