import { useEffect, useRef, useState } from "react";
import {
  rankingSnapshot,
  changedPositions,
  type RankMovement,
  type RankPosition,
} from "./rankMovement";
import type { Mode, Player } from "./model";

const EMPTY = new Map<string, RankMovement>();
export function useRankMovement(players: Player[] | undefined, mode: Mode) {
  const previous = useRef<{
    mode: Mode;
    positions: Map<string, RankPosition>;
  } | null>(null);
  const [observed, setObserved] = useState<{
    mode: Mode;
    changes: Map<string, RankMovement>;
  }>({ mode, changes: EMPTY });
  useEffect(() => {
    if (!players) return;
    const next = rankingSnapshot(players, mode),
      before = previous.current;
    previous.current = { mode, positions: next };
    if (!before || before.mode !== mode) {
      setObserved({ mode, changes: EMPTY });
      return;
    }
    const now = Date.now(),
      updates = changedPositions(before.positions, next, now);
    setObserved((current) => {
      const retained = new Map(
        [...current.changes].filter(
          ([id, value]) => next.has(id) && now - value.observedAt < 60000,
        ),
      );
      for (const [id, value] of updates) retained.set(id, value);
      return retained.size || current.changes.size
        ? { mode, changes: retained }
        : current;
    });
  }, [players, mode]);
  // One bounded expiry timer; identical polls do not extend an old movement's lifetime.
  useEffect(() => {
    if (!observed.changes.size) return;
    const expiry = Math.min(
      ...[...observed.changes.values()].map((v) => v.observedAt + 60000),
    );
    const timer = setTimeout(
      () =>
        setObserved((current) => ({
          mode: current.mode,
          changes: new Map(
            [...current.changes].filter(
              ([, v]) => Date.now() - v.observedAt < 60000,
            ),
          ),
        })),
      Math.max(1, expiry - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [observed]);
  return observed.mode === mode ? observed.changes : EMPTY;
}
