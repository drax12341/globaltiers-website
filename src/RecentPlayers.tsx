import { History, X } from "lucide-react";
import { Avatar } from "./Dialogs";
import { points, type Player } from "./model";

export function RecentPlayers({
  players,
  onOpen,
  onClear,
}: {
  players: Player[];
  onOpen: (player: Player) => void;
  onClear: () => void;
}) {
  if (!players.length) return null;
  return (
    <section className="recent-players" aria-label="Recently viewed players">
      <div className="rail-heading">
        <h3>
          <History size={17} />
          Recently viewed
        </h3>
        <button
          className="icon-button"
          aria-label="Clear recent profiles"
          onClick={onClear}
        >
          <X size={14} />
        </button>
      </div>
      <div className="recent-player-list">
        {players.map((p) => (
          <button
            key={p.uuid}
            onClick={() => onOpen(p)}
            aria-label={`Reopen ${p.name} ${p.region} · ${Object.keys(p.tiers).length} ranked ${Object.keys(p.tiers).length === 1 ? "mode" : "modes"} ${points(p)} pts profile`}
          >
            <Avatar player={p} size={32} />
            <span>
              <b>{p.name}</b>{" "}
              <small>
                {p.region} · {Object.keys(p.tiers).length} ranked{" "}
                {Object.keys(p.tiers).length === 1 ? "mode" : "modes"}
              </small>
            </span>{" "}
            <strong>
              {points(p)} <small>pts</small>
            </strong>
          </button>
        ))}
      </div>
      <small className="device-note">Saved on this device</small>
    </section>
  );
}
