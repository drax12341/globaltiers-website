import { test } from "node:test";
import assert from "node:assert/strict";
import { rankingCsv } from "../src/exports.ts";
test("CSV preserves ranks and escapes cells that spreadsheet apps could execute", () => {
  const csv = rankingCsv([
    {
      uuid: "a".repeat(32),
      name: "=SUM(1,2)",
      region: "EU",
      tiers: { sword: { tier: "HT3", peak: "HT2", updatedAt: 1 } },
      rank: 7,
      points: 10,
    },
  ]);
  assert.ok(csv.includes('"7","\'=SUM(1,2)","EU","10"'));
  assert.ok(csv.includes('"HT3"'));
  assert.ok(!csv.includes("HT2"));
  assert.equal(csv.split("\r\n").length, 2);
});
