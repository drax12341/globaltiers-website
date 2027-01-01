import { useEffect, useState, useRef, useMemo } from "react";
import { Box, ChevronUp } from "lucide-react";
import { SkinPreview } from "./SkinPreview";
import type { Player } from "./model";
import type { Effects } from "./Scene";
import { CharacterLayer } from "./CharacterLayer";
import { emoteFor } from "./characterMotion";
import { playSound } from "./sounds";

export function ProfilePortrait({
  player,
  effects,
}: {
  player: Player;
  effects: Effects;
}) {
  const [interactive, setInteractive] = useState(false);
  const [failed, setFailed] = useState(0);
  const [graphicsFailed, setGraphicsFailed] = useState(false);
  useEffect(() => setGraphicsFailed(false), [effects]);
  const [reduced, setReduced] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const q = matchMedia("(prefers-reduced-motion: reduce)");
    const changed = () => setReduced(q.matches);
    q.addEventListener("change", changed);
    return () => q.removeEventListener("change", changed);
  }, []);
  const root = useRef<HTMLDivElement>(null),
    [cycle, setCycle] = useState(0);
  const entries = useMemo(
    () => [
      {
        id: player.uuid,
        uuid: player.uuid,
        emote: emoteFor(player.uuid, cycle),
      },
    ],
    [player.uuid, cycle],
  );
  useEffect(() => {
    if (effects === "off") setInteractive(false);
  }, [effects]);
  return (
    <div className="profile-appearance" data-expanded={interactive} ref={root}>
      {interactive ? (
        <SkinPreview player={player} effects={effects} />
      ) : (
        <button
          className="profile-still character-slot"
          data-character-slot={player.uuid}
          data-hit-character={player.uuid}
          disabled={effects !== "full" || reduced || graphicsFailed}
          aria-label={`Interact with ${player.name}'s Minecraft character${failed > 1 ? " — Skin image unavailable" : ""}`}
          onClick={() => playSound("hit")}
        >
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
              alt=""
              onError={() => setFailed((value) => value + 1)}
            />
          ) : (
            <span className="portrait-unavailable">Skin image unavailable</span>
          )}
        </button>
      )}
      {!interactive && (
        <CharacterLayer
          host={root}
          entries={entries}
          effects={effects}
          variant="tester"
          onUnavailable={() => setGraphicsFailed(true)}
        />
      )}
      {!interactive && effects !== "off" && !reduced && !graphicsFailed && (
        <button
          className="profile-emote-button button secondary"
          onClick={() => setCycle((v) => v + 1)}
        >
          Change emote
        </button>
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
