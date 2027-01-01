import { useLayoutEffect, useRef, useState, useMemo } from "react";
import {
  Trophy,
  Gem,
  Star,
  GitCompareArrows,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import { TierBadge } from "./Dialogs";
import { ModeIcon } from "./ModeIcon";
import { MODES, combatTitle, points, type Player, type Mode } from "./model";
import { RankingPortrait } from "./RankingPortrait";
import { TierDetails } from "./TierDetails";
import type { RankMovement } from "./rankMovement";
import { CharacterLayer } from "./CharacterLayer";
import { emoteFor } from "./characterMotion";
import type { Effects } from "./Scene";

type RankedPlayer = Player & { rank: number; points: number };
export function RankingRows({
  players,
  mode,
  saved,
  compare,
  effects,
  movements,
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
  movements: ReadonlyMap<string, RankMovement>;
  onPlayer: (p: Player) => void;
  onMode: (m: Mode) => void;
  onSave: (p: Player) => void;
  onCompare: (p: Player) => void;
}) {
  const root = useRef<HTMLDivElement>(null),
    positions = useRef(new Map<string, number>());
  const [active, setActive] = useState<string | null>(null);
  const entries = useMemo(
    () =>
      players.map((p) => ({
        id: p.uuid,
        uuid: p.uuid,
        active: active === p.uuid,
        emote: emoteFor(p.uuid),
      })),
    [players, active],
  );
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
    const movedRows = rows.filter((row) => {
      const before = old.get(row.dataset.uuid!);
      return before !== undefined && before !== next.get(row.dataset.uuid!);
    });
    if (!movedRows.length) return;
    // FLIP translation from stable row IDs. CSS owns hover, GSAP owns layout continuity.
    let disposed = false;
    let cleanup: (() => void) | undefined;
    void import("gsap")
      .then(({ gsap }) => {
        if (disposed) return;
        const context = gsap.context(() => {
          for (const row of movedRows) {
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
      <CharacterLayer
        host={root}
        entries={entries}
        effects={effects as Effects}
        variant="row"
      />
      {players.map((p) => {
        const movement = movements.get(p.uuid);
        return (
          <div
            className={`player-row ${p.rank <= 3 ? "podium-row podium-" + p.rank : ""}`}
            key={p.uuid}
            data-uuid={p.uuid}
            data-emoting={active === p.uuid}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") setActive(p.uuid);
            }}
            onPointerLeave={() => setActive(null)}
            onFocusCapture={() => setActive(p.uuid)}
            onBlurCapture={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node))
                setActive(null);
            }}
          >
            <span className="rank-number">
              {p.rank <= 3 ? <Trophy size={15} /> : null}
              {p.rank}
              {movement && movement.places !== 0 && (
                <span
                  className={`rank-movement ${movement.places > 0 ? "movement-up" : "movement-down"}`}
                  data-help={`${Math.abs(movement.places)} ${Math.abs(movement.places) === 1 ? "place" : "places"} ${movement.places > 0 ? "up" : "down"} since the previous observed ${MODES.find((m) => m.id === mode)!.name} update. This session only.`}
                  role="img"
                  tabIndex={0}
                  aria-label={`${Math.abs(movement.places)} places ${movement.places > 0 ? "up" : "down"} since previous observed update`}
                >
                  {movement.places > 0 ? (
                    <ArrowUp size={9} />
                  ) : (
                    <ArrowDown size={9} />
                  )}{" "}
                  {Math.abs(movement.places)}
                </span>
              )}
            </span>
            <div className="player-summary">
              <button className="player-identity" onClick={() => onPlayer(p)}>
                <RankingPortrait
                  key={p.uuid}
                  player={p}
                  priority={p.rank <= 3}
                />
                <span>
                  <b>{p.name}</b>
                  <small>{combatTitle(points(p))}</small>
                </span>
              </button>
              <div className="player-meta">
                <span className={`region region-${p.region}`}>{p.region}</span>
                <span className="row-points">
                  <Gem size={12} />
                  {p.points}
                  <small>pts</small>
                  {movement && movement.points !== 0 && (
                    <span
                      className={`point-movement ${movement.points > 0 ? "movement-up" : "movement-down"}`}
                      tabIndex={0}
                      data-help="Point change since the previous observed update. This session only."
                    >
                      {movement.points > 0 ? "+" : ""}
                      {movement.points} pts
                    </span>
                  )}
                </span>
              </div>
            </div>
            <div
              className={`row-tiers ${mode !== "overall" ? "single-placement" : ""}`}
            >
              {mode === "overall" ? (
                MODES.slice(1).map((m) => {
                  const placement = p.tiers[m.id as Exclude<Mode, "overall">];
                  return (
                    <TierDetails
                      player={p}
                      mode={m.id as Exclude<Mode, "overall">}
                      className={`mode-placement ${placement ? "placement-" + placement.tier.slice(-1) : "untested"}`}
                      key={m.id}
                      onClick={() => onMode(m.id)}
                    >
                      <span className="placement-icon">
                        <ModeIcon mode={m.id} />
                      </span>
                      {placement ? (
                        <TierBadge tier={placement.tier} help={false} />
                      ) : (
                        <span className="untested-label" aria-hidden="true">
                          {"\u2014"}
                        </span>
                      )}
                    </TierDetails>
                  );
                })
              ) : (
                <TierDetails
                  player={p}
                  mode={mode}
                  className={`mode-placement placement-${p.tiers[mode]!.tier.slice(-1)}`}
                >
                  <span className="placement-icon">
                    <ModeIcon mode={mode} />
                  </span>
                  <TierBadge tier={p.tiers[mode]!.tier} help={false} />
                </TierDetails>
              )}
            </div>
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
        );
      })}
    </div>
  );
}
