import { DEFAULT_FILTERS, ranked, type Mode, type Player } from "./model.ts";

export type RankPosition = { rank: number; points: number };
export type RankMovement = {
  places: number;
  points: number;
  observedAt: number;
};
export function rankingSnapshot(
  players: Player[],
  mode: Mode,
): Map<string, RankPosition> {
  return new Map(
    ranked(players, { ...DEFAULT_FILTERS, mode }).map((p) => [
      p.uuid,
      { rank: p.rank, points: p.points },
    ]),
  );
}
// Compare complete successful snapshots, before any presentation filters or pagination.
// Absent/new players have no observed prior position, so no movement is invented for them.
export function changedPositions(
  previous: ReadonlyMap<string, RankPosition>,
  next: ReadonlyMap<string, RankPosition>,
  observedAt: number,
): Map<string, RankMovement> {
  const changes = new Map<string, RankMovement>();
  for (const [uuid, current] of next) {
    const before = previous.get(uuid);
    if (!before) continue;
    const places = before.rank - current.rank,
      points = current.points - before.points;
    if (places || points) changes.set(uuid, { places, points, observedAt });
  }
  return changes;
}
