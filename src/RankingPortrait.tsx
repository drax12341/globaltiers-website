import { useState } from "react";
import { Avatar } from "./Dialogs";
import type { Player } from "./model";

/** A cached public image, not one WebGL renderer per ranking row. */
export function RankingPortrait({
  player,
  priority,
}: {
  player: Player;
  priority: boolean;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <span
      className={`ranking-portrait ${failed ? "portrait-fallback" : ""}`}
      aria-hidden="true"
      data-character-slot={player.uuid}
    >
      {failed ? (
        <Avatar player={player} size={48} />
      ) : (
        <img
          src={`https://mc-heads.net/player/${player.uuid}/120`}
          width={70}
          height={124}
          alt=""
          decoding="async"
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          onError={() => setFailed(true)}
        />
      )}
    </span>
  );
}
