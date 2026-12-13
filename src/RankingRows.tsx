import { useLayoutEffect, useRef } from "react";
import { Trophy, Star, GitCompareArrows } from "lucide-react";
import { Avatar, TierBadge } from "./Dialogs";
import { ModeIcon } from "./ModeIcon";
import { MODES, combatTitle, points, type Player, type Mode } from "./model";

type RankedPlayer = Player & { rank: number; points: number };
export function RankingRows({
  players,
  mode,
  saved,
  compare,
  effects,
  onPlayer,
  onMode,
  onSave,
  onCompare,
}: {
  players: RankedPlayer[];
  mode: Mode;
  saved: string[];
  compare: string[];
  effects: string;
  onPlayer: (p: Player) => void;
  onMode: (m: Mode) => void;
  onSave: (p: Player) => void;
  onCompare: (p: Player) => void;
}) {
  const root = useRef<HTMLDivElement>(null),
    positions = useRef(new Map<string, number>());
  useLayoutEffect(() => {
    const node = root.current;
    if (!node) return;
    const rows = [...node.querySelectorAll<HTMLElement>(".player-row")];
    const next = new Map(rows.map((el) => [el.dataset.uuid!, el.offsetTop]));
    const old = positions.current;
    positions.current = next;
    if (
      effects !== "full" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    // FLIP translation from stable row IDs. CSS owns hover, GSAP owns layout continuity.
    let disposed = false;
    let cleanup: (() => void) | undefined;
    void import("gsap")
      .then(({ gsap }) => {
        if (disposed) return;
        const context = gsap.context(() => {
          for (const row of rows) {
            const id = row.dataset.uuid!,
              before = old.get(id),
              after = next.get(id)!;
            if (before !== undefined && before !== after)
              gsap.fromTo(
                row,
                { y: Math.max(-180, Math.min(180, before - after)) },
                {
                  y: 0,
                  duration: 0.32,
                  ease: "power3.out",
                  clearProps: "transform",
                  overwrite: true,
                },
              );
          }
        }, node);
        cleanup = () => context.revert();
      })
      .catch(() => {
        /* Rows stay in their final layout when optional motion cannot load. */
      });
    return () => {
      disposed = true;
      cleanup?.();
    };
  }, [players, effects]);
  return (
    <div className="ranking-rows" ref={root}>
      {players.map((p) => (
        <div
          className={`player-row ${p.rank <= 3 ? "podium-row podium-" + p.rank : ""}`}
          key={p.uuid}
          data-uuid={p.uuid}
        >
          <span className="rank-number">
            {p.rank <= 3 ? <Trophy size={15} /> : null}
            {p.rank}
          </span>
          <button className="player-identity" onClick={() => onPlayer(p)}>
            <Avatar player={p} />
            <span>
              <b>{p.name}</b>
              <small>{combatTitle(points(p))}</small>
            </span>
          </button>
          <span className={`region region-${p.region}`}>{p.region}</span>
          <div className="row-tiers">
            {mode === "overall" ? (
              MODES.slice(1).map((m) => {
                const placement = p.tiers[m.id as Exclude<Mode, "overall">];
                return placement ? (
                  <button
                    key={m.id}
                    onClick={() => onMode(m.id)}
                    title={m.name + ": " + placement.tier}
                    aria-label={`${m.name}: ${placement.tier}. View rankings`}
                  >
                    <ModeIcon mode={m.id} />
                    <TierBadge tier={placement.tier} />
                  </button>
                ) : null;
              })
            ) : (
              <TierBadge tier={p.tiers[mode]!.tier} />
            )}
          </div>
          <span className="row-points">
            {p.points}
            <small>pts</small>
          </span>
          <div className="row-actions">
            <button
              aria-label={`${saved.includes(p.uuid) ? "Unwatch" : "Watch"} ${p.name}`}
              aria-pressed={saved.includes(p.uuid)}
              onClick={() => onSave(p)}
            >
              <Star
                size={16}
                fill={saved.includes(p.uuid) ? "currentColor" : "none"}
              />
            </button>
            <button
              aria-label={`Compare ${p.name}`}
              aria-pressed={compare.includes(p.uuid)}
              onClick={() => onCompare(p)}
            >
              <GitCompareArrows size={16} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
