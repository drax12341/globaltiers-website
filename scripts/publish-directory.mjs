import {
  cp,
  mkdir,
  writeFile,
  access,
  rename,
  realpath,
  lstat,
} from "node:fs/promises";
import { resolve, sep } from "node:path";
const root = await realpath(process.cwd()),
  destination = resolve(root, "docs"),
  archive = resolve(root, "artifacts", `pages-build-${Date.now()}`);
if (!destination.startsWith(root + sep) || !archive.startsWith(root + sep))
  throw Error("Build directories must stay inside the website workspace");
let previous = null;
try {
  previous = await lstat(destination);
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
if (previous) {
  if (previous.isSymbolicLink())
    throw Error("Refusing to replace a linked Pages directory");
  try {
    await access(resolve(destination, ".nojekyll"));
  } catch {
    throw Error(
      "Existing docs directory is not a recognized generated Pages build",
    );
  }
  await mkdir(resolve(root, "artifacts"), { recursive: true });
  await rename(destination, archive);
}
await mkdir(destination, { recursive: true });
await cp(resolve(root, "dist"), destination, { recursive: true });
await writeFile(resolve(destination, ".nojekyll"), "");
console.log("GitHub Pages build ready in docs/.");
