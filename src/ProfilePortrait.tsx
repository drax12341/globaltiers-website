import { useEffect, useState } from "react";
import { Box, ChevronUp } from "lucide-react";
import { SkinPreview } from "./SkinPreview";
import type { Player } from "./model";
import type { Effects } from "./Scene";

export function ProfilePortrait({
  player,
  effects,
}: {
  player: Player;
  effects: Effects;
}) {
  const [interactive, setInteractive] = useState(false);
  const [failed, setFailed] = useState(0);
  useEffect(() => {
    if (effects === "off") setInteractive(false);
  }, [effects]);
  return (
    <div className="profile-appearance" data-expanded={interactive}>
      {interactive ? (
        <SkinPreview player={player} effects={effects} />
      ) : (
        <div className="profile-still">
          {failed < 2 ? (
            <img
              src={
                failed
                  ? `https://mc-heads.net/avatar/${player.uuid}/160`
                  : `https://mc-heads.net/player/${player.uuid}/180`
              }
              className={failed ? "profile-avatar-fallback" : ""}
              width={90}
              height={180}
              alt={`${player.name} Minecraft skin`}
              onError={() => setFailed((value) => value + 1)}
            />
          ) : (
            <span className="portrait-unavailable">Skin image unavailable</span>
          )}
        </div>
      )}
      <button
        className="skin-view-toggle"
        aria-expanded={interactive}
        disabled={effects === "off"}
        onClick={() => setInteractive((value) => !value)}
      >
        {interactive ? <ChevronUp size={13} /> : <Box size={13} />}
        {interactive ? "Hide interactive skin" : "Show interactive skin"}
      </button>
      {effects === "off" && (
        <p className="skin-disabled-note">
          3D preview disabled in Performance mode
        </p>
      )}
    </div>
  );
}
