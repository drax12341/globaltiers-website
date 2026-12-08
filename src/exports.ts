import { MODES, type Player } from "./model.ts";
export function rankingCsv(
  players: (Player & { rank: number; points: number })[],
): string {
  const cell = (value: unknown) => {
    let text = String(value);
    if (/^[=+\-@\t\r]/.test(text)) text = "'" + text;
    return '"' + text.replaceAll('"', '""') + '"';
  };
  const modes = MODES.filter((m) => m.id !== "overall");
  return [
    ["Rank", "Player", "Region", "Points", ...modes.map((m) => m.name)],
    ...players.map((p) => [
      p.rank,
      p.name,
      p.region,
      p.points,
      ...modes.map(
        (m) => p.tiers[m.id as Exclude<typeof m.id, "overall">]?.tier || "",
      ),
    ]),
  ]
    .map((row) => row.map(cell).join(","))
    .join("\r\n");
}
