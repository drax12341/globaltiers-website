import { execFileSync } from "node:child_process";
import { readFile, lstat, writeFile, mkdir } from "node:fs/promises";
import { resolve, relative } from "node:path";

const root = process.cwd(),
  git = (args) =>
    execFileSync(
      "git",
      ["-c", "safe.directory=" + root.replaceAll("\\", "/"), ...args],
      { encoding: "utf8" },
    )
      .trim()
      .split(/\r?\n/)
      .filter(Boolean);
const changed = git(["diff", "--name-only", "HEAD"]);
const untracked = git(["ls-files", "--others", "--exclude-standard"]);
const allowedNew = (path) =>
  path.startsWith("docs/assets/") ||
  path.startsWith("verification/video-update/") ||
  [
    "src/CommunityHub.tsx",
    "src/LiveSignal.tsx",
    "src/TierDetails.tsx",
    "src/video-interactions.css",
    "e2e/video-update.spec.ts",
    "scripts/verify-video-update.mjs",
    "scripts/audit-video-release.mjs",
    "VIDEO_UPDATE_REPORT.md",
  ].includes(path);
const files = [
  ...new Set([...changed, ...untracked.filter(allowedNew)]),
].sort();
const entries = [],
  issues = [],
  warnings = [];
for (const path of files) {
  const absolute = resolve(root, path);
  if (relative(root, absolute).startsWith(".."))
    throw Error("Release path escaped the website");
  let stat;
  try {
    stat = await lstat(absolute);
  } catch (error) {
    if (error.code === "ENOENT") {
      entries.push({ path, deleted: true });
      continue;
    }
    throw error;
  }
  if (stat.isSymbolicLink() || !stat.isFile()) {
    issues.push({ path, reason: "Non-regular release file" });
    continue;
  }
  if (/(^|\/)(\.env($|\.)|\.npmrc$|.*\.(pem|p12|pfx|key)$)/i.test(path))
    issues.push({ path, reason: "Sensitive file name" });
  const bytes = await readFile(absolute),
    binary = /\.(png|jpe?g|woff2?|webp)$/i.test(path);
  if (!binary) {
    const text = bytes.toString("utf8");
    if (
      /(?:sk-|gh[pousr]_)[A-Za-z0-9_-]{20,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----/.test(
        text,
      )
    )
      issues.push({ path, reason: "Potential credential content" });
    if (/C:[\\/]Users[\\/]/i.test(text))
      warnings.push({
        path,
        reason: "Local development path; review runtime use",
      });
  }
  entries.push({ path, deleted: false, bytes: bytes.length });
}
await mkdir("artifacts/video-update", { recursive: true });
await writeFile(
  "artifacts/video-update/release-manifest.json",
  JSON.stringify({ entries, issues, warnings }, null, 2) + "\n",
);
console.log(
  JSON.stringify({
    files: entries.length,
    issues,
    warnings,
    excludedUnrelated: untracked.filter((p) => !allowedNew(p)),
  }),
);
if (issues.length) process.exitCode = 1;
